# ⚒️ Empire Forge — Idle Empire Building Game

Ένα πλήρες **idle/clicker browser game** — φτιαγμένο από το μηδέν, χωρίς εξωτερικές εξαρτήσεις (μόνο HTML/CSS/JS). Χτίζεις αυτοκρατορία, σφυρηλατείς χρυσό, αγοράζεις κτίρια, ξεκλειδώνεις αναβαθμίσεις και «ανεβαίνεις» (ascend) για μόνιμα μπόνους.

**Τι περιλαμβάνει:**
- 🖱️ Clicker μηχανική με animations και ήχους (WebAudio, χωρίς αρχεία)
- 🏗️ 8 κτίρια (Χωριό → Ουράνιο Παλάτι) με αυτόματη παραγωγή
- ⬆️ 26 αναβαθμίσεις (click power, ανά κτίριο, παγκόσμιες)
- 🏆 20 επιτεύγματα (+2% παραγωγή το καθένα)
- ✨ Σύστημα Ascension (μόνιμο +10% ανά πόντο)
- 💾 Autosave (localStorage) + offline progress (έως 8 ώρες)
- 📤 Εξαγωγή/Εισαγωγή save (base64) για backup
- 🌐 Δίγλωσσο UI: Ελληνικά / English
- 📱 Πλήρως responsive (παίζει και σε κινητό)

---

## 🚀 Πώς το τρέχεις τοπικά

Δεν χρειάζεται εγκατάσταση τίποτα. Απλά:

1. Διπλό-κλικ στο `index.html` — ή, για καλύτερη εμπειρία, σέρβιρέ το:
   ```bash
   python -m http.server 8000
   # μετά άνοιξε http://localhost:8000
   ```

2. Τεστ κινητήρα (προαιρετικό):
   ```bash
   node tests/smoke.test.js    # 39 έλεγχοι οικονομίας/αποθήκευσης
   ```

## 📁 Δομή αρχείων

```
├── index.html          # η σελίδα του παιχνιδιού
├── css/style.css       # όλο το styling (dark fantasy theme)
├── js/
│   ├── data.js         # κτίρια, αναβαθμίσεις, επιτεύγματα + κείμενα EN/GR
│   ├── game.js         # οικονομία, state, save/load (καθαρή λογική)
│   ├── sound.js        # ηχητικά εφέ με WebAudio
│   └── ui.js           # rendering, tabs, ρυθμίσεις, modals
├── tests/smoke.test.js # αυτόματοι έλεγχοι
└── README.md
```

---

## 🌍 Δωρεάν Deployment (για να παίζει ο κόσμος)

### Επιλογή Α — GitHub Pages (προτείνεται)
1. Κάνε ένα repo στο GitHub (π.χ. `empire-forge`) και ανέβασε τα αρχεία.
2. Πήγαινε **Settings → Pages** → Source: `main` branch / root.
3. Σε 1-2 λεπτά το παιχνίδι είναι live στο `https://<username>.github.io/empire-forge/`.

### Επιλογή Β — Netlify Drop (πιο εύκολο)
1. Πήγαινε στο [app.netlify.com/drop](https://app.netlify.com/drop).
2. Σύρε μέσα τον φάκελο του project. Έτοιμο — δωρεάν HTTPS, custom domain αργότερα.

---

## 💰 Πώς βγάζεις χρήματα (το σημαντικό μέρος)

> **Ρεαλιστική προσδοκία:** το ίδιο το παιχνίδι δεν βγάζει λεφτά μόνο του — **το traffic βγάζει λεφτά**. Χρειάζεσαι παίκτες. Τα παρακάτω είναι το τυπικό μονοπάτι που ακολουθούν indie devs.

### 1️⃣ Διαφημίσεις (Google AdSense) — ο κύριος στόχος
- Φτιάξε λογαριασμό στο [Google AdSense](https://adsense.google.com).
- **Προϋποθέσεις έγκρισης:** ιστότοπος με περιεχόμενο + **σελίδα Privacy Policy** (μπορείς να φτιάξεις μία δωρεάν με το [privacy policy generator](https://www.privacypolicygenerator.info/) και να τη συνδέσεις από το footer).
- Μόλις εγκριθείς, φτιάξε ένα **Ad Unit** και κόλλησε τον κώδικά του στο placeholder που υπάρχει ήδη στο `index.html` (ψάξε το σχόλιο `AD SLOT` στο footer).
- RPM (έσοδα ανά 1000 views) για idle games: συνήθως **$1–$8**, δηλαδή με 10.000 page views/μήνα ≈ **$10–$80/μήνα** — αυξάνεται με τον αριθμό επισκέψεων.

### 2️⃣ Δωρεές / υποστήριξη (Buy Me a Coffee / Ko-fi)
- Φτιάξε δωρεάν σελίδα στο [buymeacoffee.com](https://buymeacoffee.com) ή [ko-fi.com](https://ko-fi.com).
- Άλλαξε το link στο κουμπί «☕ Support the game» στο `index.html`:
  ```html
  <a id="support-link" href="https://www.buymeacoffee.com/ΤΟ_USERNAME_ΣΟΥ" ...>
  ```
- Πολλοί παίκτες δίνουν €2-€5 «για καφέ» όταν τους αρέσει το παιχνίδι.

### 3️⃣ (Αργότερα) Premium / Sponsorship
- Όταν το παιχνίδι έχει κοινό: sponsored links, συνεργασίες με άλλα indie games (cross-promotion), ή premium skin/pack με μια πληρωμή (π.χ. μέσω Ko-fi shop).

---

## 📣 Πώς φέρνεις παίκτες (promotion — το 90% της δουλειάς)

| Κανάλι | Τι κάνεις |
|---|---|
| **Reddit** | Ποστάρισέ το σε r/incremental_games, r/WebGames, r/playmygame (με τίτλο σαν «I built a free idle game — Empire Forge, feedback welcome») |
| **Discord** | Κοινότητες idle/incremental games (π.χ. r/incremental_games discord) |
| **TikTok / YouTube Shorts / Reels** | Βίντεο 15-30 δευτερολέπτων με gameplay + «this game is free, link in bio» |
| **itch.io** | Ανέβασέ το δωρεάν (ή pay-what-you-want) — μεγάλη κοινότητα browser games |
| **SEO** | Ο τίτλος και η περιγραφή της σελίδας είναι ήδη βελτιστοποιημένα ("idle game", "clicker game", "browser game") |
| **Γράψε content** | Π.χ. ένα άρθρο «Best free idle games 2025» που να περιλαμβάνει και το δικό σου |

**Κανόνας:** 1-2 ώρες promotion την εβδομάδα > 10 ώρες νέα features, μέχρι να βρεις κοινό.

---

## 🗺️ Ιδέες για το επόμενο βήμα (roadmap)

- [ ] **PWA manifest + service worker** → το παιχνίδι γίνεται «εγκαταστάσιμο» σαν app (ένα αρχείο `manifest.json` + ένα `sw.js`)
- [ ] **Cloud save** με δωρεάν backend (π.χ. Supabase) → οι παίκτες δεν χάνουν την πρόοδό τους
- [ ] **Event system** (εορταστικά events με διπλά κέρδη) → λόγος να γυρίζουν
- [ ] **Leaderboards** (δωρεάν με Supabase)
- [ ] **Μετάφραση σε περισσότερες γλώσσες** — τα κείμενα είναι ήδη σε ξεχωριστό dictionary (`I18N` στο `data.js`)
- [ ] **Android wrapper** με Capacitor → έκδοση στο Play Store (άλλο κανάλι εσόδων: AdMob)

---

## ⚠️ Σημείωση

Το έργο αυτό είναι **νόμιμο, 100% δικό σου** (χωρίς copy-paste κώδικα από αλλού) και έτοιμο για monetization. Τα έσοδα **δεν είναι εγγυημένα** — εξαρτώνται από το traffic που θα φέρεις. Ξεκίνα με το deployment και το promotion· το παιχνίδι είναι ήδη πλήρες και διασκεδαστικό.
