/* ═══════════════════════════════════════════════════════════
   Empire Forge — game engine (state, economy, save/load)
   Pure logic: no DOM access. Depends on js/data.js.
   ═══════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const COST_GROWTH = 1.15;            // cost multiplier per owned unit
  const ASCENSION_BASE = 1e6;          // gold earned per ascension point
  const ASC_POINT_BONUS = 0.10;        // +10% production per point
  const ACH_BONUS = 0.02;              // +2% production per achievement
  const OFFLINE_CAP = 8 * 3600;        // offline credit capped at 8h (seconds)
  const SAVE_KEY = 'empireForgeSave.v1';
  /* Sanity caps applied on save-import so crafted values can never
     overflow to Infinity at runtime. Far above any legit play. */
  const CAP_BUILDING = 1e6;            // per building type
  const CAP_ASC = 1e6;                 // ascension points
  const CAP_GOLD = 1e300;              // gold / totalEarned

  /* ── State ──────────────────────────────────────────── */
  function freshState() {
    var buildings = {};
    BUILDINGS.forEach(function (b) { buildings[b.id] = 0; });
    return {
      gold: 0,
      totalEarned: 0,          // this run (drives ascension)
      clicks: 0,
      playtime: 0,             // seconds
      buildings: buildings,
      upgrades: {},            // id -> true
      achievements: {},        // id -> true
      ascPoints: 0,            // total permanent ascension points
      ascensions: 0,
      settings: { lang: 'en', sound: true },
      lastSavedAt: Date.now(),
    };
  }

  var state = freshState();

  /* ── Multipliers ────────────────────────────────────── */
  function unlockedAchCount() {
    var n = 0;
    for (var k in state.achievements) { if (state.achievements[k]) n++; }
    return n;
  }
  function achMult()   { return 1 + ACH_BONUS * unlockedAchCount(); }
  function ascMult()   { return 1 + ASC_POINT_BONUS * state.ascPoints; }
  function globalProdMult() {
    var m = 1;
    GLOBAL_UPGRADES.forEach(function (u) { if (state.upgrades[u.id]) m *= u.mult; });
    return m * achMult() * ascMult();
  }
  function clickPower() {
    var m = 1;
    CLICK_UPGRADES.forEach(function (u) { if (state.upgrades[u.id]) m *= u.mult; });
    return m * achMult() * ascMult();
  }
  function buildingProd(id) {
    var b = getBuilding(id);
    var owned = state.buildings[id];
    if (owned <= 0) return 0;
    var m = 1;
    if (state.upgrades[id + '_tools'])   m *= 2;
    if (state.upgrades[id + '_mastery']) m *= 3;
    return b.baseProd * owned * m * globalProdMult();
  }
  function cps() {
    var sum = 0;
    BUILDINGS.forEach(function (b) { sum += buildingProd(b.id); });
    return sum;
  }

  /* ── Lookups ────────────────────────────────────────── */
  function getBuilding(id) {
    for (var i = 0; i < BUILDINGS.length; i++) if (BUILDINGS[i].id === id) return BUILDINGS[i];
    return null;
  }
  function getUpgrade(id) {
    for (var i = 0; i < ALL_UPGRADES.length; i++) if (ALL_UPGRADES[i].id === id) return ALL_UPGRADES[i];
    return null;
  }
  function ownedUpgradeCount() {
    var n = 0;
    for (var k in state.upgrades) { if (state.upgrades[k]) n++; }
    return n;
  }
  function totalBuildings() {
    var n = 0;
    for (var k in state.buildings) n += state.buildings[k];
    return n;
  }

  /* ── Economy ────────────────────────────────────────── */
  function buildingCost(id, owned) {
    var b = getBuilding(id);
    return Math.floor(b.baseCost * Math.pow(COST_GROWTH, owned || state.buildings[id]));
  }
  /* Total cost of buying n units = sum of per-unit floored prices,
     identical to buying one by one. Bounded: never iterate unboundedly. */
  function bulkCost(id, n) {
    if (!isFinite(n) || n <= 0) return 0;
    if (n > 100000) return Infinity; // safety cap — never a hang point
    var b = getBuilding(id);
    var owned = state.buildings[id];
    var c = b.baseCost * Math.pow(COST_GROWTH, owned);
    var total = 0;
    for (var i = 0; i < n; i++) {
      total += Math.floor(c);
      c *= COST_GROWTH;
    }
    return total;
  }
  /* Largest affordable n (exact, under per-unit floored pricing). */
  function maxBuyable(id) {
    if (!isFinite(state.gold) || state.gold <= 0) return 0;
    var b = getBuilding(id);
    var owned = state.buildings[id];
    var c0 = b.baseCost * Math.pow(COST_GROWTH, owned);
    /* closed-form continuous upper bound + small slack */
    var hi = Math.max(0, Math.floor(Math.log(state.gold * (COST_GROWTH - 1) / c0 + 1) / Math.log(COST_GROWTH))) + 2;
    if (!isFinite(hi) || hi < 0) return 0;
    var lo = 0;
    while (lo < hi) {
      var mid = Math.ceil((lo + hi) / 2);
      if (bulkCost(id, mid) <= state.gold) lo = mid; else hi = mid - 1;
    }
    return lo;
  }
  function buyBuildings(id, n) {
    var maxN = maxBuyable(id);
    if (n === 'max') n = maxN;
    n = Math.min(n, maxN);
    if (n <= 0) return 0;
    var total = bulkCost(id, n);
    if (total > state.gold) return 0; // safety; maxBuyable is exact
    state.gold -= total;
    state.buildings[id] += n;
    return n;
  }
  function buyUpgrade(id) {
    var u = getUpgrade(id);
    if (!u || state.upgrades[id] || !upgradeAvailable(u)) return false;
    if (state.gold < u.cost) return false;
    state.gold -= u.cost;
    state.upgrades[id] = true;
    return true;
  }
  function upgradeAvailable(u) {
    if (u.kind === 'building') {
      return state.buildings[u.building] >= u.req;
    }
    return true;
  }

  /* ── Clicking ───────────────────────────────────────── */
  function click() {
    var p = clickPower();
    state.gold += p;
    state.totalEarned += p;
    state.clicks++;
    return p;
  }

  /* ── Ascension ──────────────────────────────────────── */
  function ascensionPointsNow() {
    return Math.floor(Math.sqrt(state.totalEarned / ASCENSION_BASE));
  }
  function nextAscensionAt() {
    var p = ascensionPointsNow() + 1;
    return p * p * ASCENSION_BASE;
  }
  function ascend() {
    var pts = ascensionPointsNow();
    if (pts <= 0) return 0;
    var keepAch = state.achievements;
    var keepSettings = state.settings;
    var keepAscPoints = state.ascPoints + pts;
    var keepAscCount = state.ascensions + 1;
    state = freshState();
    state.achievements = keepAch;
    state.settings = keepSettings;
    state.ascPoints = keepAscPoints;
    state.ascensions = keepAscCount;
    return pts;
  }

  /* ── Achievements ───────────────────────────────────── */
  function achProgress(a) {
    var v = 0;
    switch (a.type) {
      case 'earned':        v = state.totalEarned; break;
      case 'clicks':        v = state.clicks; break;
      case 'buildings':     v = totalBuildings(); break;
      case 'buildingCount': v = state.buildings[a.building]; break;
      case 'cps':           v = cps(); break;
      case 'ascensions':    v = state.ascensions; break;
      case 'upgrades':      v = ownedUpgradeCount(); break;
      case 'oneEach':
        var all = true;
        BUILDINGS.forEach(function (b) { if (state.buildings[b.id] < 1) all = false; });
        return all ? a.target : 0;
    }
    return v;
  }
  function achCondition(a) {
    if (a.type === 'oneEach') {
      var all = true;
      BUILDINGS.forEach(function (b) { if (state.buildings[b.id] < 1) all = false; });
      return all;
    }
    return achProgress(a) >= a.target;
  }
  /* Returns array of newly unlocked achievements. */
  function checkAchievements() {
    var newly = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (state.achievements[a.id]) return;
      if (achCondition(a)) {
        state.achievements[a.id] = true;
        newly.push(a);
      }
    });
    return newly;
  }

  /* ── Tick / offline ─────────────────────────────────── */
  function tick(dt) {
    var c = cps();
    if (isFinite(c) && c > 0) {
      var gain = c * dt;
      if (isFinite(gain)) {
        state.gold += gain;
        state.totalEarned += gain;
      }
    }
    state.playtime += dt;
    return c;
  }
  function offlineGain() {
    var elapsed = (Date.now() - (state.lastSavedAt || Date.now())) / 1000;
    if (elapsed < 60) return { elapsed: 0, gained: 0 };
    var capped = Math.min(elapsed, OFFLINE_CAP);
    var c = cps();
    var gained = (isFinite(c) && c > 0) ? c * capped : 0;
    if (isFinite(gained) && gained > 0) {
      state.gold += gained;
      state.totalEarned += gained;
    }
    return { elapsed: Math.floor(elapsed), gained: gained };
  }

  /* ── Save / load ────────────────────────────────────── */
  function save() {
    state.lastSavedAt = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }
  function finiteNonNeg(v) {
    v = Number(v);
    return (typeof v === 'number' && isFinite(v) && v >= 0) ? v : 0;
  }
  function normalize(s) {
    // Merge a parsed save over a fresh state so missing/new keys are safe,
    // and sanitize every field a hostile/corrupt save could poison.
    var fresh = freshState();
    var merged = Object.assign(fresh, s);
    merged.gold = finiteNonNeg(merged.gold);
    merged.totalEarned = finiteNonNeg(merged.totalEarned);
    merged.clicks = Math.floor(finiteNonNeg(merged.clicks));
    merged.playtime = finiteNonNeg(merged.playtime);
    merged.ascPoints = finiteNonNeg(merged.ascPoints);
    merged.ascensions = Math.floor(finiteNonNeg(merged.ascensions));
    if (typeof merged.lastSavedAt !== 'number' || !isFinite(merged.lastSavedAt)) merged.lastSavedAt = Date.now();
    if (!merged.buildings || typeof merged.buildings !== 'object') merged.buildings = {};
    BUILDINGS.forEach(function (b) {
      if (typeof merged.buildings[b.id] !== 'number' || !isFinite(merged.buildings[b.id]) || merged.buildings[b.id] < 0) {
        merged.buildings[b.id] = 0;
      }
    });
    if (!merged.upgrades || typeof merged.upgrades !== 'object') merged.upgrades = {};
    if (!merged.achievements || typeof merged.achievements !== 'object') merged.achievements = {};
    if (!merged.settings || typeof merged.settings !== 'object') merged.settings = {};
    if (merged.settings.lang !== 'en' && merged.settings.lang !== 'gr') merged.settings.lang = 'en';
    if (typeof merged.settings.sound !== 'boolean') merged.settings.sound = true;
    /* Cap fields so no combination of crafted values can overflow to
       Infinity at runtime (keeps every derived product finite). */
    BUILDINGS.forEach(function (b) {
      if (merged.buildings[b.id] > CAP_BUILDING) merged.buildings[b.id] = CAP_BUILDING;
    });
    if (merged.ascPoints > CAP_ASC) merged.ascPoints = CAP_ASC;
    if (merged.totalEarned > CAP_GOLD) merged.totalEarned = CAP_GOLD;
    if (merged.gold > CAP_GOLD) merged.gold = CAP_GOLD;
    return merged;
  }
  function load() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      state = normalize(JSON.parse(raw));
      return state;
    } catch (e) { return null; }
  }
  function hardReset() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    state = freshState();
  }

  /* ── Export / import (base64) ───────────────────────── */
  function exportSave() {
    try {
      return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    } catch (e) { return ''; }
  }
  function importSave(code) {
    try {
      var json = decodeURIComponent(escape(atob(String(code).trim())));
      var parsed = JSON.parse(json);
      if (typeof parsed !== 'object' || !parsed || typeof parsed.buildings !== 'object') return false;
      state = normalize(parsed);
      save();
      return true;
    } catch (e) { return false; }
  }

  /* ── Number formatting ──────────────────────────────── */
  var SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  function fmt(n) {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + fmt(-n);
    if (n < 1000) {
      if (n < 10 && n % 1 !== 0) return n.toFixed(1);
      return String(Math.floor(n));
    }
    var tier = Math.min(Math.floor(Math.log10(n) / 3), SUFFIXES.length - 1);
    var scaled = n / Math.pow(10, tier * 3);
    var s = scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2);
    return s + SUFFIXES[tier];
  }
  function fmtTime(sec) {
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return h + 'h ' + m + 'm';
    if (m > 0) return m + 'm ' + s + 's';
    return s + 's';
  }

  /* ── Public API ─────────────────────────────────────── */
  global.Game = {
    getState: function () { return state; },
    freshState: freshState,
    COST_GROWTH: COST_GROWTH,
    ASCENSION_BASE: ASCENSION_BASE,
    ASC_POINT_BONUS: ASC_POINT_BONUS,
    ACH_BONUS: ACH_BONUS,
    OFFLINE_CAP: OFFLINE_CAP,
    SAVE_KEY: SAVE_KEY,
    clickPower: clickPower,
    globalProdMult: globalProdMult,
    achMult: achMult,
    ascMult: ascMult,
    buildingProd: buildingProd,
    cps: cps,
    getBuilding: getBuilding,
    getUpgrade: getUpgrade,
    buildingCost: buildingCost,
    maxBuyable: maxBuyable,
    bulkCost: bulkCost,
    buyBuildings: buyBuildings,
    buyUpgrade: buyUpgrade,
    upgradeAvailable: upgradeAvailable,
    click: click,
    ascensionPointsNow: ascensionPointsNow,
    nextAscensionAt: nextAscensionAt,
    ascend: ascend,
    achProgress: achProgress,
    achCondition: achCondition,
    checkAchievements: checkAchievements,
    ownedUpgradeCount: ownedUpgradeCount,
    totalBuildings: totalBuildings,
    tick: tick,
    offlineGain: offlineGain,
    save: save,
    load: load,
    hardReset: hardReset,
    exportSave: exportSave,
    importSave: importSave,
    fmt: fmt,
    fmtTime: fmtTime,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.Game; // for Node smoke tests
  }
})(typeof window !== 'undefined' ? window : globalThis);
