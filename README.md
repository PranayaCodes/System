# The System

A game-style habit and productivity app. Your real habits become quests. Clearing them earns XP and Gold, builds seven life stats, keeps a streak alive and ranks you up from **Wanderer** to **Legend**.

As you level up, you travel. A spinning globe holds 38 stops, from Stonehenge and the pyramids to Everest and Atlantis, and each one has its own quests to finish. The app also works against the habit it lives next to: it helps you put the phone down and go do something real.

Everything is drawn in code as dark pixel art.

## What's inside

- **Quests**: daily habits with a difficulty tier, a time of day and an anchor ("After breakfast"). Every quest has a 2-minute version for hard days, which keeps your streak alive.
- **XP, levels and ranks**: six ranks, E to S. From D upward, each rank is unlocked by a 7-day exam (S needs 12 of 14 days).
- **Seven stats**: Strength, Vitality, Intellect, Focus, Spirit, Social and Discipline, shown on a radar chart.
- **Streaks with mercy**: one missed day wounds the streak; two in a row break it. You earn a Streak Shield every 7 days (up to 3). After 3 or more missed days you get a comeback bonus instead of a penalty.
- **Penalty quest**: missed quests cost a little Gold and lock the shop until you do 15 focused minutes.
- **Dungeon**: a focus timer. The place you are visiting starts dark and fills with light as you focus; leaving early earns nothing.
- **Shop**: spend Gold on real-life rewards you set yourself, with optional weekly limits.
- **Evening review**: three short questions each night, with past answers saved.
- **World**: 38 stops on a globe you can spin and zoom. Each opens at a level and has three quests. Finish them to stamp your passport. Stops are marked as wonders of the world, places lost to time, or ancient stories, so legends are never presented as history.
- **Weekly treks**: a real route each week, such as the Nile or the Silk Road. All the XP you earn moves you along it. Missing the end costs nothing.
- **Unplug**
  - **I want to scroll**: a 10-second pause, then one question (what do you really need?) and ideas from your own real-life menu. Choosing real life earns XP. Scrolling anyway costs nothing.
  - **Offline expeditions**: 15 to 120 minutes away from the phone, with an honest check-in at the end.
  - **Real-life bounties** and a daily chest for three real-life actions.
  - **Screen time**: log yesterday's number and see 14 days against your goal. A web page can't read it for you, so you copy it from your phone's settings.
  - **Challenges**: 14 or 30 days without one app, without short videos, or another rule you pick. A few slips are allowed.
- **Done for today**: when the day is cleared, the app tells you to close it.
- **Loot rarity**: quest drops come in four tiers, from common coin pouches to a rare legendary hoard.

The design choices are based on habit and motivation research, collected in [`docs/knowledge-base.md`](docs/knowledge-base.md), [`docs/psychology-and-design.md`](docs/psychology-and-design.md) and [`docs/real-life-research.md`](docs/real-life-research.md) (scrolling less and real-life connection).

## Accounts and saving
- **Website:** the first screen is **Continue with Google** (Firebase Authentication), and progress saves to Firestore, private to each player. Setup steps: [docs/firebase-setup.md](docs/firebase-setup.md). Until `js/firebase-config.js` has a config, the app runs without accounts.
- **Inside claude.ai:** the artifact uses your Claude account and the claude.ai artifact database instead.
- **Always:** a copy is kept in the browser's localStorage, so the app works offline.

## Run it

It's plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. It installs as an app (PWA) and works offline.

Your progress is saved in the browser (localStorage). When the app runs as a claude.ai artifact, it also syncs to your account so you can open it on any device. **Settings → Copy backup** gives you a text backup you can restore anywhere.

## Files

| Path | What it does |
| --- | --- |
| `index.html` | Page shell |
| `css/app.css` | All styles |
| `css/frames.css` | Pixel panel and button frames, made by `tools/frames.py` |
| `js/engine.js` | Game rules: XP, levels, streaks, penalties, exams, dungeons, shop, unplug, world journey |
| `js/data.js` | Ranks, stats, quest packs, places, treks, bounties, titles and other content |
| `js/views.js` | Main screens, as HTML |
| `js/world.js`, `js/unplug.js`, `js/ui.js` | World and Unplug screens, shared helpers |
| `js/globe.js`, `js/land.js` | The pixel globe and its land map (made by `tools/build-land.mjs`) |
| `js/places.js`, `js/paint.js` | The 38 places and 7 trek panoramas, and the painter they use |
| `js/cloud.js` | Google sign-in and Firestore saves for the website |
| `js/firebase-config.js` | Your Firebase web config (empty until set up) |
| `js/vendor/firebase.js` | Firebase SDK, bundled by `tools/build-firebase.sh` |
| `firestore.rules`, `firebase.json` | Database rules and hosting setup for Firebase |
| `js/art.js` | Items, icons and rank crests: pixel sprites drawn as SVG |
| `js/fx.js` | Toasts, celebrations, particles |
| `js/sound.js` | Small synthesized sounds (Web Audio) |
| `js/store.js` | Saving, migration and optional cloud sync |
| `js/app.js` | Routing, events and startup |
| `sw.js`, `manifest.webmanifest` | Offline support and install |
| `icons/*.png` | App icons, made by `tools/build-icons.mjs` |

## Credits

- Fonts: [Jersey 10](https://fonts.google.com/specimen/Jersey+10) and [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible), both under the SIL Open Font License, self-hosted in `fonts/`.
- All art is original and drawn in code.
