/* ═══════════════════════════════════════════════════════════
   Empire Forge — UI layer (render, interactions, modals, toasts)
   Depends on data.js, sound.js, game.js. Loaded last.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var T = function () { return I18N[Game.getState().settings.lang] || I18N.en; };
  var lang = function () { return Game.getState().settings.lang; };

  var buyMode = 1; // 1 | 10 | 'max'
  var TICK_MS = 100;
  var settingsBuilt = false;

  /* ── Localization helpers ───────────────────────────── */
  function buildingName(b) { return I18N[lang()].B[b.id] || b.id; }
  function buildingDesc(b) { return I18N[lang()].B[b.id + 'D'] || ''; }
  function upgradeName(u) {
    var l = lang();
    if (u.kind === 'building') {
      var bn = I18N[l].B[u.building];
      return u.tier === 1 ? I18N[l].upgTpl.tools.replace('{name}', bn) : I18N[l].upgTpl.mastery.replace('{name}', bn);
    }
    return I18N[l].U[u.id] || u.id;
  }
  function upgradeDesc(u) {
    var l = lang();
    if (u.kind === 'building') {
      var bn = I18N[l].B[u.building];
      return u.tier === 1 ? I18N[l].upgTpl.toolsD.replace('{name}', bn) : I18N[l].upgTpl.masteryD.replace('{name}', bn);
    }
    return I18N[l].U[u.id + 'D'] || '';
  }
  function achievementName(a) { return I18N[lang()].A[a.id] || a.id; }
  function achievementDesc(a) { return I18N[lang()].A[a.id + 'D'] || ''; }
  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  /* ── Static list builders ───────────────────────────── */
  function buildBuildings() {
    var list = $('buildings-list');
    list.innerHTML = '';
    BUILDINGS.forEach(function (b) {
      var row = document.createElement('div');
      row.className = 'shop-row';
      row.id = 'brow-' + b.id;
      row.innerHTML =
        '<div class="shop-icon">' + b.icon + '</div>' +
        '<div class="shop-main">' +
          '<div class="shop-name">' + esc(buildingName(b)) + '</div>' +
          '<div class="shop-dyn"></div>' +
          '<div class="shop-sub">' + esc(buildingDesc(b)) + '</div>' +
        '</div>' +
        '<div class="shop-owned"><div class="n">0</div><div class="l">' + esc(T().owned) + '</div></div>' +
        '<button class="shop-btn" data-id="' + b.id + '"><span class="cost">0</span><span class="act">' + esc(T().buy1) + '</span></button>';
      list.appendChild(row);
    });
    updateBuyModeButtons();
  }

  function buildUpgrades() {
    var list = $('upgrades-list');
    list.innerHTML = '';
    var t = T();
    addUpgSection(list, t.upgClick);
    CLICK_UPGRADES.forEach(function (u) { addUpgCard(list, getUpgradeRow(u.id)); });
    addUpgSection(list, t.upgBuilding);
    BUILDING_UPGRADES.forEach(function (u) { addUpgCard(list, getUpgradeRow(u.id)); });
    addUpgSection(list, t.upgGlobal);
    GLOBAL_UPGRADES.forEach(function (u) { addUpgCard(list, getUpgradeRow(u.id)); });
  }
  function getUpgradeRow(id) {
    for (var i = 0; i < ALL_UPGRADES.length; i++) if (ALL_UPGRADES[i].id === id) return ALL_UPGRADES[i];
    return null;
  }
  function addUpgSection(list, title) {
    var h = document.createElement('div');
    h.className = 'upg-section-title';
    h.textContent = title;
    list.appendChild(h);
  }
  function addUpgCard(list, u) {
    var card = document.createElement('div');
    card.className = 'upg-card';
    card.id = 'u-' + u.id;
    card.innerHTML =
      '<div class="upg-icon">' + u.icon + '</div>' +
      '<div class="upg-main">' +
        '<div class="upg-name">' + esc(upgradeName(u)) + '</div>' +
        '<div class="upg-desc">' + esc(upgradeDesc(u)) + '</div>' +
        '<div class="upg-req hidden"></div>' +
      '</div>' +
      '<button class="upg-btn" data-id="' + u.id + '"><span class="cost">0</span><span class="act"></span></button>';
    list.appendChild(card);
  }

  function buildAchievements() {
    var list = $('achievements-list');
    list.innerHTML = '';
    ACHIEVEMENTS.forEach(function (a) {
      var card = document.createElement('div');
      card.className = 'ach-card';
      card.id = 'a-' + a.id;
      card.innerHTML =
        '<div class="ach-head">' +
          '<span class="ach-icon">🏆</span>' +
          '<span class="ach-name">' + esc(achievementName(a)) + '</span>' +
        '</div>' +
        '<div class="ach-desc">' + esc(achievementDesc(a)) + '</div>' +
        '<div class="ach-progress"></div>';
      list.appendChild(card);
    });
  }

  function buildSettings() {
    var t = T();
    var panel = $('settings-panel');
    panel.innerHTML = '';

    /* Language */
    var gLang = document.createElement('div');
    gLang.className = 'setting-group';
    gLang.innerHTML = '<h3>' + esc(t.settingsLanguage) + '</h3>' +
      '<div class="setting-row"><label></label><div class="seg" id="seg-lang">' +
        '<button data-lang="en">English</button>' +
        '<button data-lang="gr">Ελληνικά</button>' +
      '</div></div>';
    panel.appendChild(gLang);

    /* Sound */
    var gSound = document.createElement('div');
    gSound.className = 'setting-group';
    gSound.innerHTML = '<h3>' + esc(t.settingsSound) + '</h3>' +
      '<div class="setting-row"><label>' + esc(t.settingsSound) + '</label>' +
      '<button class="btn primary" id="sound-toggle" style="min-width:110px"></button></div>';
    panel.appendChild(gSound);

    /* Save & data */
    var gSave = document.createElement('div');
    gSave.className = 'setting-group';
    gSave.innerHTML = '<h3>' + esc(t.settingsSave) + '</h3>' +
      '<div class="setting-row"><label id="autosave-note">' + esc(t.settingsAutosave) + '</label>' +
      '<button class="btn" id="save-now">' + t.saveNow + '</button></div>' +
      '<div class="setting-row" style="align-items:flex-start"><label style="min-width:90px">' + esc(t.exportTitle) + '</label>' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:6px;align-items:flex-end">' +
        '<textarea id="export-area" class="savelog" readonly placeholder="' + esc(t.exportHint) + '"></textarea>' +
        '<div style="display:flex;gap:6px"><button class="btn" id="copy-btn">' + t.copy + '</button>' +
        '<button class="btn" id="download-btn">' + t.download + '</button></div>' +
      '</div></div>' +
      '<div class="setting-row" style="align-items:flex-start"><label style="min-width:90px">' + esc(t.importTitle) + '</label>' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:6px;align-items:flex-end">' +
        '<textarea id="import-area" class="savelog" placeholder="' + esc(t.importHint) + '"></textarea>' +
        '<button class="btn primary" id="import-btn">' + t.importBtn + '</button>' +
      '</div></div>';
    panel.appendChild(gSave);

    /* Danger zone */
    var gReset = document.createElement('div');
    gReset.className = 'setting-group';
    gReset.innerHTML = '<h3>' + esc(t.resetTitle) + '</h3>' +
      '<div class="setting-row"><label>' + esc(t.resetHint) + '</label>' +
      '<button class="btn danger" id="reset-btn">' + t.resetBtn + '</button></div>';
    panel.appendChild(gReset);

    /* About */
    var gAbout = document.createElement('div');
    gAbout.className = 'setting-group';
    gAbout.innerHTML = '<h3>' + esc(t.aboutTitle) + '</h3>' +
      '<div class="about-note">' + esc(t.aboutNote) + '</div>';
    panel.appendChild(gAbout);

    /* Wire settings events */
    var segLang = $('seg-lang');
    segLang.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(btn.getAttribute('data-lang'));
      });
    });
    var soundBtn = $('sound-toggle');
    soundBtn.addEventListener('click', function () {
      Game.getState().settings.sound = !Game.getState().settings.sound;
      refreshSettings();
      Game.save();
      if (Game.getState().settings.sound) Sound.init();
    });
    $('save-now').addEventListener('click', function () {
      Game.save();
      toast(T().saveSaved, '✅');
    });
    $('copy-btn').addEventListener('click', function () {
      var ta = $('export-area');
      ta.select();
      try { navigator.clipboard.writeText(ta.value); } catch (e) { document.execCommand('copy'); }
      toast(T().copied, '✅');
    });
    $('download-btn').addEventListener('click', function () {
      var blob = new Blob([Game.exportSave()], { type: 'text/plain' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'empire-forge-save.txt';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 200);
    });
    $('import-btn').addEventListener('click', function () {
      var ok = Game.importSave($('import-area').value);
      if (ok) {
        toast(T().importDone, '✅');
        rebuildAll();
        $('import-area').value = '';
      } else {
        toast(T().importFail, '❌');
        Sound.error();
      }
    });
    $('reset-btn').addEventListener('click', function () {
      showModal(T().confirmResetTitle, T().confirmResetBody, [
        { label: T().confirmResetOk, cls: 'danger', onClick: doHardReset },
        { label: lang() === 'gr' ? 'Άκυρο' : 'Cancel', cls: '', onClick: closeModal },
      ]);
    });

    refreshSettings();
  }

  function refreshSettings() {
    var st = Game.getState();
    var t = T();
    /* lang seg active */
    var segLang = $('seg-lang');
    if (segLang) segLang.querySelectorAll('button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === st.settings.lang);
    });
    /* sound toggle label */
    var sb = $('sound-toggle');
    if (sb) sb.textContent = st.settings.sound ? (lang() === 'gr' ? '🔊 Ενεργά' : '🔊 On') : (lang() === 'gr' ? '🔇 Κλειστά' : '🔇 Off');
    /* export area refresh */
    var ea = $('export-area');
    if (ea) ea.value = Game.exportSave();
    $('autosave-note').textContent = t.settingsAutosave;
  }

  /* ── Apply language & rebuild static content ────────── */
  function applyLang() {
    var t = T();
    document.documentElement.lang = lang();
    $('brand-name').textContent = t.appName;
    $('clicker-title').textContent = t.clickerTitle;
    $('clicker-subtitle').textContent = t.clickerSubtitle;
    $('buildings-hint').textContent = t.buildingsHint;
    $('upgrades-hint').textContent = t.upgradesHint;
    $('settings-hint').textContent = t.settingsHint;

    var tabLabels = [t.tabBuildings, t.tabUpgrades, t.tabAchievements, t.tabSettings];
    document.querySelectorAll('#tabs .tab').forEach(function (tab, i) {
      var lbl = tab.querySelector('.tab-label');
      if (lbl) lbl.textContent = tabLabels[i];
    });

    document.querySelectorAll('.cinfo span:last-child').forEach(function (sp, i) {
      sp.textContent = i === 0 ? t.clickPowerLabel : t.perSec;
    });

    $('buy-1').textContent = '×1';
    $('buy-10').textContent = '×10';
    $('buy-max').textContent = 'MAX';
    $('buy-1').setAttribute('title', t.buy1);
    $('buy-10').setAttribute('title', t.buy10);
    $('buy-max').setAttribute('title', t.buyMax);

    buildBuildings();
    buildUpgrades();
    buildAchievements();
    if (settingsBuilt) buildSettings();
    updateAchievementHint();
  }

  function setLang(l) {
    if (l === lang()) return;
    Game.getState().settings.lang = l;
    Game.save();
    applyLang();
    refreshSettings();
  }

  function rebuildAll() {
    applyLang();
    refreshSettings();
    updateDynamic();
  }

  /* ── Dynamic per-frame updates ──────────────────────── */
  function updateDynamic() {
    var st = Game.getState();
    var t = T();
    var c = Game.cps();
    var cp = Game.clickPower();
    var ascPts = Game.ascensionPointsNow();

    $('stat-gold').textContent = Game.fmt(st.gold);
    $('stat-cps').textContent = Game.fmt(c);
    $('stat-click').textContent = '+' + Game.fmt(cp);
    $('stat-asc').textContent = Game.fmt(st.ascPoints);

    $('cinfo-click').textContent = '+' + Game.fmt(cp);
    $('cinfo-cps').textContent = Game.fmt(c);

    /* ascension bar */
    var bar = $('asc-bar');
    var next = Game.nextAscensionAt();
    var frac = ascPts > 0
      ? Math.min(1, (st.totalEarned / Game.ASCENSION_BASE - ascPts * ascPts) / ((ascPts + 1) * (ascPts + 1) - ascPts * ascPts))
      : Math.min(1, st.totalEarned / Game.ASCENSION_BASE);
    if (!isFinite(frac) || frac < 0) frac = 0;
    bar.style.setProperty('--progress', (frac * 100) + '%');
    bar.classList.toggle('pulse', ascPts > 0);
    $('asc-bar-label').textContent = ascPts > 0
      ? t.ascNow.replace('{n}', ascPts)
      : t.ascNext.replace('{gold}', Game.fmt(next));

    /* ascend button */
    var ab = $('ascend-btn');
    if (ascPts > 0) {
      ab.classList.remove('hidden');
      $('ascend-label').textContent = t.ascButton.replace('{n}', ascPts);
    } else {
      ab.classList.add('hidden');
    }

    /* buildings */
    BUILDINGS.forEach(function (b) {
      var row = $('brow-' + b.id);
      if (!row) return;
      var owned = st.buildings[b.id];
      var prod = Game.buildingProd(b.id);
      row.querySelector('.shop-owned .n').textContent = Game.fmt(owned);
      row.querySelector('.shop-dyn').textContent =
        'Each: ' + Game.fmt(b.baseProd * buildingUpgradeMult(b.id)) + '/s · Total: ' + Game.fmt(prod) + '/s';

      var btn = row.querySelector('.shop-btn');
      var maxN = Game.maxBuyable(b.id);
      var count = buyMode === 'max' ? maxN : Math.min(buyMode, maxN || 0);
      var affordable = count > 0;
      btn.disabled = !affordable;
      if (affordable) {
        btn.querySelector('.cost').textContent = Game.fmt(count === 1 ? Game.buildingCost(b.id) : Game.bulkCost(b.id, count));
        btn.querySelector('.act').textContent = buyMode === 'max' ? t.buyMax : (count === buyMode ? (buyMode === 1 ? t.buy1 : t.buy10) : t.buyMax);
      } else {
        btn.querySelector('.cost').textContent = Game.fmt(Game.buildingCost(b.id));
        btn.querySelector('.act').textContent = buyMode === 1 ? t.buy1 : (buyMode === 10 ? t.buy10 : t.buyMax);
      }
    });

    /* upgrades */
    ALL_UPGRADES.forEach(function (u) {
      var card = $('u-' + u.id);
      if (!card) return;
      var owned = !!st.upgrades[u.id];
      var avail = Game.upgradeAvailable(u);
      var btn = card.querySelector('.upg-btn');
      var reqEl = card.querySelector('.upg-req');
      card.classList.toggle('owned', owned);
      card.classList.toggle('locked', !avail && !owned);
      if (!avail && !owned) {
        var bn = I18N[lang()].B[u.building];
        reqEl.textContent = t.upgReq.replace('{n}', u.req).replace('{name}', bn);
        reqEl.classList.remove('hidden');
      } else {
        reqEl.classList.add('hidden');
      }
      if (owned) {
        btn.className = 'upg-btn owned-state';
        btn.innerHTML = '<span class="act">' + esc(t.upgOwned) + '</span>';
        btn.disabled = true;
      } else if (!avail) {
        btn.disabled = true;
        btn.className = 'upg-btn';
        btn.innerHTML = '<span class="act">🔒 ' + esc(t.achLocked) + '</span>';
      } else {
        btn.disabled = st.gold < u.cost;
        btn.className = 'upg-btn';
        btn.innerHTML = '<span class="cost">' + Game.fmt(u.cost) + '</span><span class="act">' + esc(t.buy1) + '</span>';
      }
    });

    /* achievements */
    var unlocked = 0;
    ACHIEVEMENTS.forEach(function (a) {
      var card = $('a-' + a.id);
      if (!card) return;
      var done = !!st.achievements[a.id];
      if (done) unlocked++;
      card.classList.toggle('unlocked', done);
      var prog = card.querySelector('.ach-progress');
      prog.classList.toggle('done', done);
      if (a.type === 'oneEach') {
        prog.style.setProperty('--ap', done ? '100%' : '0%');
      } else {
        var v = Math.min(1, Game.achProgress(a) / a.target);
        prog.style.setProperty('--ap', (v * 100) + '%');
      }
    });
    var badge = $('ach-badge');
    badge.textContent = unlocked + '/' + ACHIEVEMENTS.length;
    badge.classList.toggle('hidden', unlocked === 0);
  }

  function updateAchievementHint() {
    var unlocked = 0;
    var st = Game.getState();
    ACHIEVEMENTS.forEach(function (a) { if (st.achievements[a.id]) unlocked++; });
    $('achievements-hint').textContent =
      T().achTotal.replace('{n}', unlocked).replace('{t}', ACHIEVEMENTS.length) + ' · ' + T().achievementsHint;
  }

  function buildingUpgradeMult(id) {
    var st = Game.getState();
    var m = 1;
    if (st.upgrades[id + '_tools']) m *= 2;
    if (st.upgrades[id + '_mastery']) m *= 3;
    return m;
  }

  /* ── Buy mode ───────────────────────────────────────── */
  function setBuyMode(m) {
    buyMode = m;
    updateBuyModeButtons();
  }
  function updateBuyModeButtons() {
    var active = buyMode === 'max' ? 'buy-max' : 'buy-' + buyMode;
    ['buy-1', 'buy-10', 'buy-max'].forEach(function (id) {
      $(id).classList.toggle('active', id === active);
    });
  }

  /* ── Clicker ────────────────────────────────────────── */
  function onForgePress(e) {
    e.preventDefault();
    Sound.init();
    var gained = Game.click();
    Sound.click();
    spawnFloat('+' + Game.fmt(gained));
    var zone = $('clicker-zone');
    zone.classList.remove('clicked');
    void zone.offsetWidth; /* restart glint animation */
    zone.classList.add('clicked');
    window.setTimeout(function () { zone.classList.remove('clicked'); }, 60);
  }

  function spawnFloat(text) {
    var zone = $('clicker-zone');
    var el = document.createElement('div');
    el.className = 'float-num';
    el.textContent = text;
    el.style.left = (50 + (Math.random() * 36 - 18)) + '%';
    el.style.top = (40 + (Math.random() * 24 - 12)) + '%';
    el.style.fontSize = (0.95 + Math.random() * 0.45) + 'rem';
    zone.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
  }

  /* ── Toasts ─────────────────────────────────────────── */
  function toast(msg, icon) {
    var cont = $('toast-container');
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = (icon ? icon + ' ' : '') + msg;
    cont.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3100);
  }

  /* ── Modal ──────────────────────────────────────────── */
  function showModal(title, bodyHTML, actions) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = bodyHTML;
    var acts = $('modal-actions');
    acts.innerHTML = '';
    actions.forEach(function (a) {
      var btn = document.createElement('button');
      btn.className = 'btn' + (a.cls ? ' ' + a.cls : '');
      btn.textContent = a.label;
      btn.addEventListener('click', function () { a.onClick(); });
      acts.appendChild(btn);
    });
    $('modal-overlay').classList.remove('hidden');
  }
  function closeModal() {
    $('modal-overlay').classList.add('hidden');
    $('modal-actions').innerHTML = '';
  }

  /* ── Actions ────────────────────────────────────────── */
  function onBuyBuilding(id) {
    var n = Game.buyBuildings(id, buyMode);
    if (n > 0) {
      Sound.buy();
      Sound.init();
    } else {
      Sound.error();
    }
  }
  function onBuyUpgrade(id) {
    if (Game.buyUpgrade(id)) {
      Sound.buy();
      Sound.init();
    } else {
      Sound.error();
    }
  }
  function onAscend() {
    var pts = Game.ascensionPointsNow();
    if (pts <= 0) return;
    var t = T();
    showModal(t.ascConfirmTitle, t.ascConfirmBody.replace('{n}', pts), [
      { label: t.ascConfirmOk, cls: 'primary', onClick: doAscend },
      { label: lang() === 'gr' ? 'Άκυρο' : 'Cancel', cls: '', onClick: closeModal },
    ]);
  }
  function doAscend() {
    var pts = Game.ascend();
    closeModal();
    if (pts > 0) {
      Sound.ascend();
      Sound.init();
      toast(T().ascButton.replace('{n}', pts), '✨');
      applyLang(); /* rebuild lists (buildings/upgrades reset) */
      Game.save();
    }
  }
  function doHardReset() {
    Game.hardReset();
    closeModal();
    applyLang();
    toast(T().welcome, '⚒️');
    Game.save();
  }

  /* ── Save/load lifecycle ────────────────────────────── */
  function onLoad() {
    var existed = Game.load();
    if (!existed) {
      Game.getState().settings.lang = navigator.language && navigator.language.toLowerCase().indexOf('el') === 0 ? 'gr' : 'en';
      Game.save();
    }

    applyLang();
    if (!settingsBuilt) {
      buildSettings();
      settingsBuilt = true;
    }
    refreshSettings();
    updateAchievementHint();

    /* offline progress */
    var off = Game.offlineGain();
    if (off.gained > 0) {
      var t = T();
      window.setTimeout(function () {
        showModal(t.offlineTitle, t.offlineBody.replace('{gold}', '<b>' + Game.fmt(off.gained) + '</b>'), [
          { label: lang() === 'gr' ? 'Ωραία!' : 'Nice!', cls: 'primary', onClick: closeModal },
        ]);
      }, 400);
    } else if (!existed) {
      window.setTimeout(function () { toast(T().welcome, '⚒️'); }, 500);
    }

    /* achievements that may have been earned while away */
    var newly = Game.checkAchievements();
    newly.forEach(function (a) { toast(T().achievementFound.replace('{name}', achievementName(a)), '🏆'); });

    /* main loop */
    window.setInterval(function () {
      Game.tick(TICK_MS / 1000);
      var newly2 = Game.checkAchievements();
      newly2.forEach(function (a) {
        Sound.achieve();
        Sound.init();
        toast(T().achievementFound.replace('{name}', achievementName(a)), '🏆');
      });
      updateDynamic();
      if (newly2.length) { updateAchievementHint(); }
    }, TICK_MS);

    /* autosave */
    window.setInterval(function () { Game.save(); }, 15000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') Game.save();
    });
    window.addEventListener('beforeunload', function () { Game.save(); });
  }

  /* ── Event wiring ───────────────────────────────────── */
  function bindEvents() {
    var forge = $('forge-btn');
    forge.addEventListener('pointerdown', onForgePress);
    $('clicker-zone').addEventListener('contextmenu', function (e) { e.preventDefault(); });

    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onForgePress(e);
      }
    });

    /* tabs */
    document.querySelectorAll('#tabs .tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#tabs .tab').forEach(function (x) { x.classList.remove('active'); });
        tab.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(function (x) { x.classList.remove('active'); });
        $('tab-' + tab.getAttribute('data-tab')).classList.add('active');
      });
    });

    /* buy mode */
    document.querySelectorAll('.buy-mode-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-mode');
        setBuyMode(m === 'max' ? 'max' : parseInt(m, 10));
      });
    });

    /* shop delegation */
    $('buildings-list').addEventListener('click', function (e) {
      var btn = e.target.closest('.shop-btn');
      if (btn) onBuyBuilding(btn.getAttribute('data-id'));
    });
    $('upgrades-list').addEventListener('click', function (e) {
      var btn = e.target.closest('.upg-btn');
      if (btn) onBuyUpgrade(btn.getAttribute('data-id'));
    });

    $('ascend-btn').addEventListener('click', onAscend);
    $('modal-overlay').addEventListener('click', function (e) {
      if (e.target === $('modal-overlay')) closeModal();
    });
    $('footer-year').textContent = new Date().getFullYear();
  }

  /* ── Init ───────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    bindEvents();
    onLoad();
    updateDynamic();
  });
})();
