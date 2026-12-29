# The System

A game-style habit and productivity app. Your real habits become quests. Clearing them earns XP and Gold, builds seven life stats, keeps a streak alive and ranks you up from **Wanderer** to **Legend**.

The look is a jungle expedition at night, drawn in pixel art: a hooded ranger who gears up as you rank up, a black panther companion, treasure chests for quests and a temple for focus sessions.

## What's inside

- **Quests**: daily habits with a difficulty tier, a time of day and an anchor ("After breakfast"). Every quest has a 2-minute version for hard days, which keeps your streak alive.
- **XP, levels and ranks**: six ranks, E to S. From D upward, each rank is unlocked by a 7-day exam (S needs 12 of 14 days).
- **Seven stats**: Strength, Vitality, Intellect, Focus, Spirit, Social and Discipline, shown on a radar chart.
- **Streaks with mercy**: one missed day wounds the streak; two in a row break it. You earn a Streak Shield every 7 days (up to 3). After 3 or more missed days you get a comeback bonus instead of a penalty.
- **Penalty quest**: missed quests cost a little Gold and lock the shop until you do 15 focused minutes.
- **Dungeon**: a focus timer. A temple's glyphs light up as you focus; leaving early earns nothing.
- **Shop**: spend Gold on real-life rewards you set yourself, with optional weekly limits.
- **Evening review**: three short questions each night, with past answers saved.
- **Titles, loot drops, a 16-week expedition map** and a companion who tells you what to do next.

The design choices are based on habit and motivation research, collected in [`docs/knowledge-base.md`](docs/knowledge-base.md) and [`docs/psychology-and-design.md`](docs/psychology-and-design.md).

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
| `js/engine.js` | Game rules: XP, levels, streaks, penalties, exams, dungeons, shop |
| `js/data.js` | Ranks, stats, quest packs, titles, loot and other content |
| `js/views.js` | Every screen, as HTML |
| `js/art.js` | Every picture: pixel sprites drawn as SVG |
| `js/fx.js` | Toasts, celebrations, particles, fireflies |
| `js/sound.js` | Small synthesized sounds (Web Audio) |
| `js/store.js` | Saving, migration and optional cloud sync |
| `js/app.js` | Routing, events and startup |
| `sw.js`, `manifest.webmanifest` | Offline support and install |

## Credits

- Fonts: [Jersey 10](https://fonts.google.com/specimen/Jersey+10) and [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible), both under the SIL Open Font License, self-hosted in `fonts/`.
- All characters and art are original and drawn in code.
