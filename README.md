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
  - **Challenges**: 14 or 30 days without one app, under your screen-time goal, or with phone-free mornings or nights. A few slips are allowed.
- **Explore**
  - **Activity log**: walks, runs, rides, hikes, gym, sport, swimming, dance, yoga and quiet time in nature. Type it in, run the clock, or add a GPX recording from Strava, Garmin or another watch.
  - **Weekly goals**: 150 active minutes, 120 minutes in nature and 2 strength days. Hard minutes count double, as in the WHO guideline. Easy minutes count half, which is this app's own rule.
  - **Your map**: a fogged map with your camp in the middle. Every place you add lifts the fog, with land painted to match: forest, lake, hills, old stone, town.
  - **Side quests**: three a week (go somewhere, into nature, with people), one swap, and a small journal of what you saw.
  - Personal bests, an 8-week chart, and your total distance measured against real routes.
- **People**
  - **Your circle**: up to 15 people you want to keep close, each with their own banner around a campfire. Someone you saw lately stands in the firelight; the longer it has been, the further out they drift. Log that you wrote, talked or met, keep a note of what to ask next time, and get a first line for a message you send from your own phone.
  - **Phone-free hangouts**: every phone in the middle of the table, one question to take along, and an honest check-in afterwards. The weekly goal is 120 minutes.
  - **Five-day connection**: one small act a day (thank someone, offer support, ask for help).
  - **Friends** (website, after sign-in): add people with an invite code, send one of four cheers, share a weekly team quest, and plan when to meet. No feed, no follower counts, no rankings, no chat.
- **Done for today**: when the day is cleared, the app tells you to close it.
- **Loot rarity**: quest drops come in four tiers, from common coin pouches to a rare legendary hoard.

The design choices are based on habit and motivation research, collected in [`docs/knowledge-base.md`](docs/knowledge-base.md), [`docs/psychology-and-design.md`](docs/psychology-and-design.md) and [`docs/real-life-research.md`](docs/real-life-research.md) (scrolling less and real-life connection).

## Location and privacy

- Nothing asks for your location unless you tap the button for it, and only the website has that button. Inside claude.ai you pick a direction and a rough distance instead.
- Your camp's coordinates stay in that browser's storage. The save, and your account if you sign in, hold only each place's name, note, direction and distance from camp.
- GPX files are read on your device. The app keeps the distance, time, climb and the shape of the route, without coordinates.
- A web page can't track you in the background, so the activity clock measures time only.

## Friends and privacy

- Friends are off until you turn them on. The app shows you exactly what friends will see first: name, level, rank, title, world stop, and your active minutes this week if you allow it.
- Your circle, notes, map, screen time and location are never shared.
- Nobody can search for you. A friend needs your invite code, and you still have to say yes. You can replace your code at any time.
- Everything between two friends can be read by those two only, and removing a friend deletes it. **Turn off friends** deletes your card, your code and all friendships. The rules are in [`firestore.rules`](firestore.rules).

## Accounts and saving
- **Website:** the first screen is **Continue with Google** (Firebase Authentication), and progress saves to Firestore, private to each player. Setup steps: [docs/firebase-setup.md](docs/firebase-setup.md). Using your own Firebase project? Put its values in `js/firebase-config.js` and `.firebaserc`. With `null` as the config, the app runs without accounts.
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
| `js/engine.js` | Game rules: XP, levels, streaks, penalties, exams, dungeons, shop, unplug, explore, people, world journey |
| `js/data.js` | Ranks, stats, quest packs, places, treks, bounties, activities, side quests, people, titles and other content |
| `js/views.js` | Main screens, as HTML |
| `js/world.js`, `js/unplug.js`, `js/explore.js` | World, Unplug and Explore screens |
| `js/fogmap.js` | Paints your own fog map |
| `js/people.js`, `js/hearth.js` | The People screen, and the campfire scene it shows |
| `js/friends.js`, `js/social.js` | Friends on the website: storage in Firestore, and the buttons that use it |
| `js/route.js` | Distance, direction, location and GPX reading, all on the device |
| `js/ui.js`, `js/chart.js` | Shared helpers and the column chart |
| `js/globe.js`, `js/land.js` | The pixel globe and its land map (made by `tools/build-land.mjs`) |
| `js/places.js`, `js/paint.js` | The 38 places and 7 trek panoramas, and the painter they use |
| `js/cloud.js` | Google sign-in and Firestore saves for the website |
| `js/firebase-config.js`, `.firebaserc` | Which Firebase project the website uses |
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
