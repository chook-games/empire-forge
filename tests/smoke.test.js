/* ═══════════════════════════════════════════════════════════
   Empire Forge — engine smoke tests (Node)
   Run:  node tests/smoke.test.js
   Verifies economy math: costs, bulk buying, multipliers,
   achievements, ascension, save/export roundtrip, offline.
   ═══════════════════════════════════════════════════════════ */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const root = path.join(__dirname, '..');
const src =
  fs.readFileSync(path.join(root, 'js', 'data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(root, 'js', 'game.js'), 'utf8');
vm.runInThisContext(src, { filename: 'game-bundle.js' });

const Game = globalThis.Game;
let failures = 0;
function assert(cond, msg) {
  if (cond) { console.log('ok:', msg); }
  else { failures++; console.error('FAIL:', msg); }
}

/* 1. Clicking */
let st = Game.getState();
assert(st.gold === 0 && Game.clickPower() === 1, 'start: 0 gold, 1 click power');
for (let i = 0; i < 100; i++) Game.click();
assert(Math.abs(st.gold - 100) < 1e-9 && st.clicks === 100, '100 clicks → 100 gold, 100 clicks');

/* 2. Building costs & bulk buying */
assert(Game.buyBuildings('village', 1) === 1, 'buy 1 village');
assert(Game.buildingCost('village') === 11, 'cost growth: floor(10×1.15)=11');
const goldBefore = st.gold;
const bought = Game.buyBuildings('village', 'max');
assert(bought > 0 && st.gold >= 0, 'buy max: bought ' + bought + ', gold non-negative: ' + st.gold);
let sum = 0;
for (let i = 0; i < st.buildings.village; i++) sum += Math.floor(10 * Math.pow(1.15, i));
assert(sum === goldBefore + 10 - st.gold, 'bulk cost == sum of individual costs (' + sum + ')');

/* 3. MAX == sequential buying (large scale) */
Game.hardReset(); st = Game.getState();
st.gold = 1e9;
Game.buyBuildings('palace', 'max');
const nMax = st.buildings.palace;
Game.hardReset(); st = Game.getState();
st.gold = 1e9;
let seqN = 0;
while (Game.buyBuildings('palace', 1) === 1) seqN++;
assert(nMax === seqN, 'MAX buys exactly what sequential buying would (' + nMax + ' vs ' + seqN + ')');

/* 4. Exact-count purchase & overspend guard */
Game.hardReset(); st = Game.getState();
const bc500 = Game.bulkCost('village', 500);
st.gold = bc500 + 1e25;
Game.buyBuildings('village', 500);
assert(st.buildings.village === 500, 'buy exactly 500 villages: ' + st.buildings.village);
assert(Math.abs(st.gold - 1e25) < 1e18, 'charged exact bulk cost, leftover intact');
assert(Game.buyBuildings('village', 500) === 0, 'cannot overspend with buy 500');

/* 5. Production & tick */
assert(Math.abs(Game.cps() - 0.5 * st.buildings.village) < 1e-9, 'cps = 0.5 × villages');
const cps0 = Game.cps();
const earnedBefore = st.totalEarned;
Game.tick(10);
assert(Math.abs(st.totalEarned - earnedBefore - cps0 * 10) < 1e-6, 'tick adds production to totalEarned');

/* 6. Upgrades */
const cp0 = Game.clickPower();
assert(Game.buyUpgrade('pickaxe') === true, 'buy pickaxe');
assert(Game.clickPower() === cp0 * 2, 'pickaxe doubles click power → ' + Game.clickPower());
assert(Game.buyUpgrade('pickaxe') === false, 'cannot buy pickaxe twice');
assert(Game.upgradeAvailable(Game.getUpgrade('village_tools')) === true, 'village_tools available (500 villages)');
assert(Game.upgradeAvailable(Game.getUpgrade('farm_tools')) === false, 'farm_tools locked (0 farms)');

/* 7. Achievements (set up state that satisfies several) */
st.clicks = 100;
st.totalEarned = 5000;
Game.checkAchievements();
assert(!!st.achievements.click_100, 'click_100 achievement unlocked');
assert(!!st.achievements.first_gold, 'first_gold achievement unlocked');
assert(!!st.achievements.village_10, 'village_10 achievement unlocked');
assert(Game.globalProdMult() >= 1.04, 'achievement bonus applied: ' + Game.globalProdMult());

/* 8. Building upgrade production boost */
Game.hardReset(); st = Game.getState();
st.gold = 1e7;
Game.buyBuildings('forge', 'max');
assert(st.buildings.forge >= 25, 'bought ' + st.buildings.forge + ' forges');
assert(Game.upgradeAvailable(Game.getUpgrade('forge_mastery')) === true, 'forge_mastery available at 25 forges');
assert(Game.buyUpgrade('forge_mastery') === true, 'buy forge_mastery');
assert(Math.abs(Game.buildingProd('forge') - 20 * st.buildings.forge * 3) < 1e-9, 'mastery ×3 production');

/* 9. Ascension */
st.gold = 0; st.totalEarned = 2e6;
st.achievements.click_100 = true; // manually seed an achievement to verify it survives the reset
assert(Game.ascensionPointsNow() === 1, '2M earned → 1 ascension point');
const pts = Game.ascend();
st = Game.getState(); // ascend swaps the state object — re-fetch
assert(pts === 1 && st.gold === 0 && st.buildings.forge === 0 && st.ascPoints === 1 && st.ascensions === 1,
  'ascend resets and grants 1 point');
assert(!!st.achievements.click_100, 'achievements kept after ascend');
assert(Math.abs(Game.ascMult() - 1.1) < 1e-9, 'ascension +10%: ' + Game.ascMult());
assert(Game.ascend() === 0, 'cannot ascend with 0 earned');

/* 10. Export / import roundtrip */
st.gold = 12345.67;
const code = Game.exportSave();
assert(typeof code === 'string' && code.length > 10, 'export produces base64');
assert(Game.importSave(code) === true, 'import valid code');
assert(Math.abs(Game.getState().gold - 12345.67) < 1e-6, 'gold preserved through roundtrip');
assert(Game.importSave('garbage!!!') === false, 'import rejects garbage');
assert(Game.importSave(btoa('{"nope":1}')) === false, 'import rejects malformed save');

/* 11. Number formatting */
assert(Game.fmt(0) === '0' && Game.fmt(999) === '999' && Game.fmt(1500) === '1.50K' && Game.fmt(1234567) === '1.23M', 'fmt K/M');
assert(Game.fmt(1e15) === '1.00Qa', 'fmt 1e15 → ' + Game.fmt(1e15));
assert(Game.fmt(0.4) === '0.4', 'fmt decimals');

/* 12. Offline progress */
Game.save();
st = Game.getState();
st.gold = 1e6;
Game.buyBuildings('village', 'max');
const c = Game.cps();
assert(c > 0, 'cps > 0 for offline test: ' + c);
Game.save();
Game.getState().lastSavedAt = Date.now() - 7200 * 1000;
const off = Game.offlineGain();
assert(off.gained > 0 && Math.abs(off.gained - c * 7200) < 1e-6, 'offline 2h at ' + c + ' cps → ' + Game.fmt(off.gained));
assert(off.elapsed === 7200, 'elapsed reported');

/* 13. Hostile/corrupt save sanitization */
Game.hardReset(); st = Game.getState();
st.gold = 'abc';                    // NaN-ish string → survives JSON
st.buildings.village = Infinity;    // Infinity → serializes as null
st.settings.lang = 'fr';            // unknown language
st.settings.sound = 'yes';          // non-boolean
st.upgrades = 'oops';               // non-object
st.achievements = 42;               // non-object
const hostile = Game.exportSave();
assert(Game.importSave(hostile) === true, 'import hostile save succeeds');
st = Game.getState();
assert(st.gold === 0 && st.buildings.village === 0, 'NaN-string gold & Infinity building sanitized to 0');
assert(st.settings.lang === 'en', 'unknown lang whitelisted to en');
assert(st.settings.sound === true, 'non-boolean sound reset to true');
assert(typeof st.upgrades === 'object' && typeof st.achievements === 'object', 'non-object upgrades/achievements sanitized');
assert(Game.cps() === 0 && Game.maxBuyable('village') === 0, 'engine survives hostile save (no freeze, no crash)');

/* Raw-JSON import of the finite-overflow payload (bypasses JSON.stringify,
   which would null out Infinity — this is the exact reviewer attack). */
const rawOverflow = btoa('{"gold":1e400,"totalEarned":1e400,"buildings":{"village":1e9,"farm":1e9},"ascPoints":1e300,"ascensions":1e9,"upgrades":{"guild":true,"bank":true,"alchemy":true,"crystal":true,"dragon":true},"settings":{"lang":"fr"}}');
assert(Game.importSave(rawOverflow) === true, 'import raw overflow payload succeeds');
st = Game.getState();
assert(isFinite(st.gold) && st.gold === 0, '1e400 gold (Infinity after JSON.parse) sanitized to 0');
assert(isFinite(st.ascPoints) && st.ascPoints === 1e6, 'ascPoints capped at 1e6');
assert(isFinite(st.buildings.village) && st.buildings.village === 1e6, 'building count capped at 1e6');
assert(st.settings.lang === 'en', 'lang whitelisted again');
assert(isFinite(Game.cps()), 'cps stays finite after overflow payload');
const t0 = Date.now();
const m = Game.maxBuyable('village');
assert(isFinite(m) && Date.now() - t0 < 2000, 'maxBuyable returns promptly (no freeze): ' + m);
Game.tick(1);
assert(isFinite(st.gold), 'tick keeps gold finite');
const off2 = Game.offlineGain();
assert(isFinite(off2.gained), 'offlineGain stays finite');

/* Raw-JSON import of non-finite literals — `Infinity` is not valid JSON,
   so this must be rejected outright by JSON.parse. */
const rawInf = btoa('{"gold":Infinity,"buildings":{"village":Infinity}}');
assert(Game.importSave(rawInf) === false, 'Infinity-literal payload rejected as invalid JSON');
assert(Game.maxBuyable('village') === 0, 'maxBuyable returns 0 (per-unit cost overflows to Infinity at 1e6 owned)');

console.log('\n' + (failures === 0 ? 'ALL ENGINE TESTS PASSED ✔' : failures + ' TEST(S) FAILED ✘'));
process.exit(failures === 0 ? 0 : 1);
