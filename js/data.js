/* ═══════════════════════════════════════════════════════════
   Empire Forge — game data (buildings, upgrades, achievements)
   Pure data: no DOM, no state. Loaded first.
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── Buildings ────────────────────────────────────────────
   baseCost : cost of the 1st unit (×1.15 per owned unit)
   baseProd : gold/second produced per owned unit
   ─────────────────────────────────────────────────────── */
const BUILDINGS = [
  { id: 'village', icon: '🏘️', baseCost: 10,        baseProd: 0.5 },
  { id: 'farm',    icon: '🌾', baseCost: 100,       baseProd: 4 },
  { id: 'forge',   icon: '⚒️', baseCost: 1100,      baseProd: 20 },
  { id: 'route',   icon: '🛤️', baseCost: 12000,     baseProd: 110 },
  { id: 'barracks',icon: '🛡️', baseCost: 130000,    baseProd: 600 },
  { id: 'academy', icon: '📜', baseCost: 1400000,   baseProd: 3500 },
  { id: 'castle',  icon: '🏰', baseCost: 20000000,  baseProd: 20000 },
  { id: 'palace',  icon: '👑', baseCost: 330000000, baseProd: 120000 },
];

/* ── Click upgrades (multiplies click power) ──────────── */
const CLICK_UPGRADES = [
  { id: 'pickaxe', icon: '⛏️', mult: 2,  cost: 100 },
  { id: 'hammer',  icon: '🔨', mult: 3,  cost: 5000 },
  { id: 'dwarven', icon: '🔥', mult: 5,  cost: 250000 },
  { id: 'anvil',   icon: '🪨', mult: 10, cost: 10000000 },
  { id: 'grand',   icon: '🌟', mult: 20, cost: 500000000 },
];

/* ── Global production upgrades ───────────────────────── */
const GLOBAL_UPGRADES = [
  { id: 'guild',   icon: '🤝', mult: 1.5, cost: 100000 },
  { id: 'bank',    icon: '🏦', mult: 2,   cost: 2000000 },
  { id: 'alchemy', icon: '⚗️', mult: 2,   cost: 100000000 },
  { id: 'crystal', icon: '💎', mult: 3,   cost: 5000000000 },
  { id: 'dragon',  icon: '🐉', mult: 5,   cost: 250000000000 },
];

/* ── Per-building upgrades (generated) ──────────────────
   tier 1: ×2 production, needs 5 owned, cost 25× baseCost
   tier 2: ×3 production, needs 25 owned, cost 600× baseCost
   ─────────────────────────────────────────────────────── */
const BUILDING_UPGRADES = [];
BUILDINGS.forEach(function (b) {
  BUILDING_UPGRADES.push({
    id: b.id + '_tools',   building: b.id, icon: '🛠️', mult: 2, cost: Math.floor(b.baseCost * 25),  req: 5,  tier: 1,
  });
  BUILDING_UPGRADES.push({
    id: b.id + '_mastery', building: b.id, icon: '📿', mult: 3, cost: Math.floor(b.baseCost * 600), req: 25, tier: 2,
  });
});

const ALL_UPGRADES = [].concat(
  CLICK_UPGRADES.map(function (u) { return { kind: 'click',   id: u.id, icon: u.icon, mult: u.mult, cost: u.cost }; }),
  BUILDING_UPGRADES.map(function (u) { return { kind: 'building', id: u.id, icon: u.icon, mult: u.mult, cost: u.cost, building: u.building, req: u.req }; }),
  GLOBAL_UPGRADES.map(function (u) { return { kind: 'global',  id: u.id, icon: u.icon, mult: u.mult, cost: u.cost }; })
);

const UPGRADE_TOTAL = ALL_UPGRADES.length; // 26

/* ── Achievements ────────────────────────────────────────
   type: earned | clicks | buildings | buildingCount | oneEach
         | cps | ascensions | upgrades
   ─────────────────────────────────────────────────────── */
const ACHIEVEMENTS = [
  { id: 'first_gold', type: 'earned',        target: 100 },
  { id: 'click_100',  type: 'clicks',        target: 100 },
  { id: 'click_1k',   type: 'clicks',        target: 1000 },
  { id: 'click_10k',  type: 'clicks',        target: 10000 },
  { id: 'build_10',   type: 'buildings',     target: 10 },
  { id: 'build_50',   type: 'buildings',     target: 50 },
  { id: 'build_150',  type: 'buildings',     target: 150 },
  { id: 'village_10', type: 'buildingCount', building: 'village', target: 10 },
  { id: 'forge_25',   type: 'buildingCount', building: 'forge',   target: 25 },
  { id: 'one_each',   type: 'oneEach' },
  { id: 'earn_1m',    type: 'earned',        target: 1e6 },
  { id: 'earn_1b',    type: 'earned',        target: 1e9 },
  { id: 'earn_1t',    type: 'earned',        target: 1e12 },
  { id: 'cps_100',    type: 'cps',           target: 100 },
  { id: 'cps_10k',    type: 'cps',           target: 1e4 },
  { id: 'cps_1m',     type: 'cps',           target: 1e6 },
  { id: 'ascend_1',   type: 'ascensions',    target: 1 },
  { id: 'ascend_5',   type: 'ascensions',    target: 5 },
  { id: 'upg_10',     type: 'upgrades',      target: 10 },
  { id: 'upg_all',    type: 'upgrades',      target: UPGRADE_TOTAL },
];

/* ═══════════════════════════════════════════════════════════
   Localization (EN / GR)
   ═══════════════════════════════════════════════════════════ */
const I18N = {
  en: {
    appName: 'Empire Forge',
    tagline: 'Idle empire building game',
    perSec: 'per second',
    clickPowerLabel: 'per click',

    tabBuildings: 'Buildings',
    tabUpgrades: 'Upgrades',
    tabAchievements: 'Achievements',
    tabSettings: 'Settings',

    buy1: 'Buy 1', buy10: 'Buy 10', buyMax: 'Buy Max',
    owned: 'Owned',
    cost: 'Cost',
    maxed: 'MAXED',

    clickerTitle: 'Forge Gold',
    clickerSubtitle: 'Tap the forge to earn gold',

    buildingsHint: 'Your kingdom produces gold every second. Buy buildings to grow it.',
    upgradesHint: 'Upgrades boost your click power and production forever.',
    achievementsHint: 'Each achievement grants +2% to all production.',
    settingsHint: 'Game settings, save management and more.',

    upgClick: 'Click Power',
    upgBuilding: 'Building Upgrades',
    upgGlobal: 'Global Production',
    upgReq: 'Own {n} {name}',
    upgOwned: 'Owned',

    achLocked: 'Locked',

    ascNext: 'Next ✨ at {gold}',
    ascNow: 'You will gain {n} ✨',
    ascButton: '✨ Ascend for {n} pts',
    ascConfirmTitle: 'Ascend?',
    ascConfirmBody: 'Ascending resets your gold, buildings and upgrades, but grants <b>{n} permanent Ascension Points</b>. Each point gives <b>+10% to all production forever</b>. Achievements are kept. You can always ascend again later.',
    ascConfirmOk: 'Ascend!',

    offlineTitle: 'Welcome back!',
    offlineBody: 'While you were away, your kingdom produced <b>{gold}</b>.',

    settingsLanguage: 'Language',
    settingsSound: 'Sound effects',
    settingsSave: 'Save & Data',
    settingsAutosave: 'Autosaves every 15 seconds.',
    saveNow: '💾 Save now',
    saveSaved: 'Game saved',
    exportTitle: 'Export save',
    exportHint: 'Copy this code to back up or move your save:',
    copy: '📋 Copy',
    copied: 'Copied!',
    download: '⬇️ Download',
    importTitle: 'Import save',
    importHint: 'Paste a previously exported save code:',
    importBtn: 'Import',
    importDone: 'Save imported successfully',
    importFail: 'Invalid save code',
    resetTitle: 'Danger zone',
    resetHint: 'This permanently deletes your entire save, including Ascension Points.',
    resetBtn: '🗑️ Delete save & restart',
    confirmResetTitle: 'Are you absolutely sure?',
    confirmResetBody: 'This deletes <b>everything</b>: gold, buildings, upgrades, achievements and Ascension Points. There is no undo.',
    confirmResetOk: 'Yes, delete everything',
    aboutTitle: 'About',
    aboutNote: 'Empire Forge is a free-to-play idle clicker game. Your progress is saved automatically in this browser.',

    achUnlocked: 'Achievement unlocked',
    achTotal: '{n}/{t} achievements',

    welcome: 'Welcome to Empire Forge! Tap the forge to earn your first gold. ⚒️',
    achievementFound: '🏆 {name}',
  },

  gr: {
    appName: 'Empire Forge',
    tagline: 'Idle παιχνίδι χτισίματος αυτοκρατορίας',
    perSec: 'ανά δευτερόλεπτο',
    clickPowerLabel: 'ανά κλικ',

    tabBuildings: 'Κτίρια',
    tabUpgrades: 'Αναβαθμίσεις',
    tabAchievements: 'Επιτεύγματα',
    tabSettings: 'Ρυθμίσεις',

    buy1: 'Αγορά 1', buy10: 'Αγορά 10', buyMax: 'Μέγιστο',
    owned: 'Κατέχεις',
    cost: 'Κόστος',
    maxed: 'MAX',

    clickerTitle: 'Σφυρηλάτησε Χρυσό',
    clickerSubtitle: 'Πάτα το σιδηρουργείο για να κερδίσεις χρυσό',

    buildingsHint: 'Το βασίλειό σου παράγει χρυσό κάθε δευτερόλεπτο. Αγόρασε κτίρια για να μεγαλώσει.',
    upgradesHint: 'Οι αναβαθμίσεις ενισχύουν το κλικ και την παραγωγή σου για πάντα.',
    achievementsHint: 'Κάθε επίτευγμα δίνει +2% σε όλη την παραγωγή.',
    settingsHint: 'Ρυθμίσεις παιχνιδιού, διαχείριση αποθήκευσης κ.ά.',

    upgClick: 'Δύναμη Κλικ',
    upgBuilding: 'Αναβαθμίσεις Κτιρίων',
    upgGlobal: 'Παγκόσμια Παραγωγή',
    upgReq: 'Κατέχεις {n} {name}',
    upgOwned: 'Κατέχεις',

    achLocked: 'Κλειδωμένο',

    ascNext: 'Επόμενο ✨ στα {gold}',
    ascNow: 'Θα κερδίσεις {n} ✨',
    ascButton: '✨ Άνοδος για {n} πόντους',
    ascConfirmTitle: 'Να ανέβεις;',
    ascConfirmBody: 'Η άνοδος μηδενίζει τον χρυσό, τα κτίρια και τις αναβαθμίσεις σου, αλλά σου δίνει <b>{n} μόνιμους Πόντους Ανόδου</b>. Κάθε πόντος δίνει <b>+10% σε όλη την παραγωγή για πάντα</b>. Τα επιτεύγματα διατηρούνται. Μπορείς να ανέβεις ξανά αργότερα.',
    ascConfirmOk: 'Άνοδος!',

    offlineTitle: 'Καλώς επέστρεψες!',
    offlineBody: 'Όσο έλειπες, το βασίλειό σου παρήγαγε <b>{gold}</b>.',

    settingsLanguage: 'Γλώσσα',
    settingsSound: 'Ηχητικά εφέ',
    settingsSave: 'Αποθήκευση & Δεδομένα',
    settingsAutosave: 'Αυτόματη αποθήκευση κάθε 15 δευτερόλεπτα.',
    saveNow: '💾 Αποθήκευση τώρα',
    saveSaved: 'Το παιχνίδι αποθηκεύτηκε',
    exportTitle: 'Εξαγωγή αποθήκευσης',
    exportHint: 'Αντέγραψε αυτόν τον κωδικό για backup ή μεταφορά:',
    copy: '📋 Αντιγραφή',
    copied: 'Αντιγράφηκε!',
    download: '⬇️ Λήψη',
    importTitle: 'Εισαγωγή αποθήκευσης',
    importHint: 'Επικόλλησε έναν κωδικό εξαγωγής:',
    importBtn: 'Εισαγωγή',
    importDone: 'Η αποθήκευση εισήχθη επιτυχώς',
    importFail: 'Μη έγκυρος κωδικός',
    resetTitle: 'Επικίνδυνη ζώνη',
    resetHint: 'Αυτό διαγράφει μόνιμα όλη την αποθήκευση, συμπεριλαμβανομένων των Πόντων Ανόδου.',
    resetBtn: '🗑️ Διαγραφή αποθήκευσης & επανεκκίνηση',
    confirmResetTitle: 'Είσαι σίγουρος/η;',
    confirmResetBody: 'Αυτό διαγράφει <b>τα πάντα</b>: χρυσό, κτίρια, αναβαθμίσεις, επιτεύγματα και Πόντους Ανόδου. Δεν υπάρχει επιστροφή.',
    confirmResetOk: 'Ναι, διαγραφή όλων',
    aboutTitle: 'Σχετικά',
    aboutNote: 'Το Empire Forge είναι ένα δωρεάν idle clicker παιχνίδι. Η πρόοδός σου αποθηκεύεται αυτόματα σε αυτόν τον browser.',

    achUnlocked: 'Επίτευγμα ξεκλειδώθηκε',
    achTotal: '{n}/{t} επιτεύγματα',

    welcome: 'Καλώς ήρθες στο Empire Forge! Πάτα το σιδηρουργείο για τον πρώτο σου χρυσό. ⚒️',
    achievementFound: '🏆 {name}',
  },
};

/* Building / upgrade / achievement display strings.
   Key format: B.<id> / B.<id>d  (name / description)   */
I18N.en.B = {
  village: 'Village', villageD: 'A humble settlement producing a trickle of gold.',
  farm: 'Farm', farmD: 'Steady harvests, steady income.',
  forge: 'Forge', forgeD: 'Hammer out gold at a steady rhythm.',
  route: 'Trade Route', routeD: 'Goods from afar bring wealth.',
  barracks: 'Barracks', barracksD: 'Trained soldiers protect and collect.',
  academy: 'Academy', academyD: 'Knowledge itself produces gold.',
  castle: 'Castle', castleD: 'The seat of your growing power.',
  palace: 'Sky Palace', palaceD: 'The ultimate display of wealth.',
};
I18N.gr.B = {
  village: 'Χωριό', villageD: 'Ένας ταπεινός οικισμός που παράγει λίγο χρυσό.',
  farm: 'Φάρμα', farmD: 'Σταθερές σοδειές, σταθερό εισόδημα.',
  forge: 'Σιδηρουργείο', forgeD: 'Σφυρηλατεί χρυσό με σταθερό ρυθμό.',
  route: 'Εμπορικός Δρόμος', routeD: 'Εμπορεύματα από μακριά φέρνουν πλούτο.',
  barracks: 'Στρατώνας', barracksD: 'Εκπαιδευμένοι στρατιώτες προστατεύουν και εισπράττουν.',
  academy: 'Ακαδημία', academyD: 'Η ίδια η γνώση παράγει χρυσό.',
  castle: 'Κάστρο', castleD: 'Η έδρα της αυξανόμενης δύναμής σου.',
  palace: 'Ουράνιο Παλάτι', palaceD: 'Η απόλυτη επίδειξη πλούτου.',
};

I18N.en.U = {
  pickaxe: 'Sharp Pickaxe', pickaxeD: 'Every click earns 2× gold.',
  hammer: 'Golden Hammer', hammerD: 'Every click earns 3× gold.',
  dwarven: 'Dwarven Forge', dwarvenD: 'Every click earns 5× gold.',
  anvil: 'Divine Anvil', anvilD: 'Every click earns 10× gold.',
  grand: 'Grand Clicker', grandD: 'Every click earns 20× gold.',
  guild: 'Guild Contracts', guildD: 'All production ×1.5.',
  bank: 'Royal Bank', bankD: 'All production ×2.',
  alchemy: "Alchemist's Guild", alchemyD: 'All production ×2.',
  crystal: 'Time Crystal', crystalD: 'All production ×3.',
  dragon: "Dragon's Hoard", dragonD: 'All production ×5.',
};
I18N.gr.U = {
  pickaxe: 'Αιχμηρή Αξίνα', pickaxeD: 'Κάθε κλικ δίνει 2× χρυσό.',
  hammer: 'Χρυσό Σφυρί', hammerD: 'Κάθε κλικ δίνει 3× χρυσό.',
  dwarven: 'Νάνικο Σιδηρουργείο', dwarvenD: 'Κάθε κλικ δίνει 5× χρυσό.',
  anvil: 'Θεϊκό Αμόνι', anvilD: 'Κάθε κλικ δίνει 10× χρυσό.',
  grand: 'Μεγάλος Κλικέρ', grandD: 'Κάθε κλικ δίνει 20× χρυσό.',
  guild: 'Συμβόλαια Συντεχνίας', guildD: 'Όλη η παραγωγή ×1.5.',
  bank: 'Βασιλική Τράπεζα', bankD: 'Όλη η παραγωγή ×2.',
  alchemy: 'Συντεχνία Αλχημιστών', alchemyD: 'Όλη η παραγωγή ×2.',
  crystal: 'Κρύσταλλος Χρόνου', crystalD: 'Όλη η παραγωγή ×3.',
  dragon: 'Θησαυρός του Δράκου', dragonD: 'Όλη η παραγωγή ×5.',
};

/* Building-upgrade names follow the template below. */
I18N.en.upgTpl = { tools: '{name} Tools', toolsD: '{name}s produce 2× gold.', mastery: '{name} Mastery', masteryD: '{name}s produce 3× gold.' };
I18N.gr.upgTpl = { tools: 'Εργαλεία {name}', toolsD: 'Τα {name} παράγουν 2× χρυσό.', mastery: 'Αριστεία {name}', masteryD: 'Τα {name} παράγουν 3× χρυσό.' };

I18N.en.A = {
  first_gold: 'First Steps', first_goldD: 'Earn 100 gold in total.',
  click_100: 'Warming Up', click_100D: 'Click the forge 100 times.',
  click_1k: 'Fingers of Steel', click_1kD: 'Click the forge 1,000 times.',
  click_10k: 'Inhuman Speed', click_10kD: 'Click the forge 10,000 times.',
  build_10: 'Growing Kingdom', build_10D: 'Own 10 buildings.',
  build_50: 'Established Realm', build_50D: 'Own 50 buildings.',
  build_150: 'Mighty Empire', build_150D: 'Own 150 buildings.',
  village_10: 'Rural Charm', village_10D: 'Own 10 Villages.',
  forge_25: 'Master Smith', forge_25D: 'Own 25 Forges.',
  one_each: 'Jack of All Trades', one_eachD: 'Own at least one of every building.',
  earn_1m: 'Millionaire', earn_1mD: 'Earn 1M gold in total.',
  earn_1b: 'Billionaire', earn_1bD: 'Earn 1B gold in total.',
  earn_1t: 'Trillionaire', earn_1tD: 'Earn 1T gold in total.',
  cps_100: 'Steady Stream', cps_100D: 'Reach 100 gold/second.',
  cps_10k: 'Golden River', cps_10kD: 'Reach 10K gold/second.',
  cps_1m: 'Ocean of Gold', cps_1mD: 'Reach 1M gold/second.',
  ascend_1: 'New Era', ascend_1D: 'Ascend once.',
  ascend_5: 'Timeless Ruler', ascend_5D: 'Ascend 5 times.',
  upg_10: 'Scholar', upg_10D: 'Own 10 upgrades.',
  upg_all: 'Perfectionist', upg_allD: 'Own every upgrade.',
};
I18N.gr.A = {
  first_gold: 'Πρώτα Βήματα', first_goldD: 'Κέρδισε 100 χρυσό συνολικά.',
  click_100: 'Ζέσταμα', click_100D: 'Κάνε κλικ στο σιδηρουργείο 100 φορές.',
  click_1k: 'Ατσάλινα Δάχτυλα', click_1kD: 'Κάνε κλικ 1.000 φορές.',
  click_10k: 'Απίστευτη Ταχύτητα', click_10kD: 'Κάνε κλικ 10.000 φορές.',
  build_10: 'Αναπτυσσόμενο Βασίλειο', build_10D: 'Απόκτησε 10 κτίρια.',
  build_50: 'Εδραιωμένο Βασίλειο', build_50D: 'Απόκτησε 50 κτίρια.',
  build_150: 'Ισχυρή Αυτοκρατορία', build_150D: 'Απόκτησε 150 κτίρια.',
  village_10: 'Αγροτική Γοητεία', village_10D: 'Απόκτησε 10 Χωριά.',
  forge_25: 'Άρχοντας Σιδηρουργός', forge_25D: 'Απόκτησε 25 Σιδηρουργεία.',
  one_each: 'Πολυπράγμων', one_eachD: 'Απόκτησε τουλάχιστον ένα από κάθε κτίριο.',
  earn_1m: 'Εκατομμυριούχος', earn_1mD: 'Κέρδισε 1 εκ. χρυσό συνολικά.',
  earn_1b: 'Δισεκατομμυριούχος', earn_1bD: 'Κέρδισε 1 δισ. χρυσό συνολικά.',
  earn_1t: 'Τρισεκατομμυριούχος', earn_1tD: 'Κέρδισε 1 τρισ. χρυσό συνολικά.',
  cps_100: 'Σταθερή Ροή', cps_100D: 'Φτάσε τα 100 χρυσό/δευτερόλεπτο.',
  cps_10k: 'Χρυσό Ποτάμι', cps_10kD: 'Φτάσε τα 10.000 χρυσό/δευτερόλεπτο.',
  cps_1m: 'Ωκεανός Χρυσού', cps_1mD: 'Φτάσε το 1 εκ. χρυσό/δευτερόλεπτο.',
  ascend_1: 'Νέα Εποχή', ascend_1D: 'Ανέβα επίπεδο (ascend) μία φορά.',
  ascend_5: 'Αιώνιος Άρχοντας', ascend_5D: 'Ανέβα επίπεδο 5 φορές.',
  upg_10: 'Λόγιος', upg_10D: 'Απόκτησε 10 αναβαθμίσεις.',
  upg_all: 'Τελειομανής', upg_allD: 'Απόκτησε όλες τις αναβαθμίσεις.',
};
