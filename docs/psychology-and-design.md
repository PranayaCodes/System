# The System: Psychology and Design Research

This is part 2 of the research. [knowledge-base.md](knowledge-base.md) covered *what to build* from 59 books. This file covers *how to build it*: the psychology and brain science behind the reward system, colors, sounds, screens, words, timing and the whole player journey over months.

It uses the same labels as the knowledge base:

| Label | Meaning |
|---|---|
| **[Research]** | Backed by published studies or meta-analyses |
| **[Mixed]** | Some evidence, but small, debated or inconsistent |
| **[Practice]** | Industry design standard or convention, not a lab finding |

Findings checked with web searches this session have sources in section 15. Classic findings I know well (Hick's law, peak-end rule and so on) are marked *(from my knowledge)* where they first appear.

---

## Contents

1. [The motivation engine: 7 models the app is built on](#1-the-motivation-engine-7-models-the-app-is-built-on)
2. [Reward system: the science](#2-reward-system-the-science)
3. [Reward system: the blueprint (numbers)](#3-reward-system-the-blueprint-numbers)
4. [Habit layer: cues beat reminders](#4-habit-layer-cues-beat-reminders)
5. [Colors](#5-colors)
6. [Type, layout and motion](#6-type-layout-and-motion)
7. [Sound and haptics](#7-sound-and-haptics)
8. [UX laws applied to every screen](#8-ux-laws-applied-to-every-screen)
9. [Time: daily rhythm, weeks, seasons](#9-time-daily-rhythm-weeks-seasons)
10. [The player journey over time (day 0 to year 1)](#10-the-player-journey-over-time-day-0-to-year-1)
11. [Notifications](#11-notifications)
12. [The System's voice (words)](#12-the-systems-voice-words)
13. [Onboarding blueprint](#13-onboarding-blueprint)
14. [Ethics, wellbeing and accessibility](#14-ethics-wellbeing-and-accessibility)
15. [New System Laws (20–35)](#15-new-system-laws-2035)
16. [Sources](#16-sources)

---

## 1. The motivation engine: 7 models the app is built on

These seven models explain *why* people act. Every feature should support at least one.

### 1.1 Self-Determination Theory (Ryan & Deci) [Research]
Lasting motivation needs three things:
- **Autonomy:** "I chose this." → You create and edit your own quests. Nothing is forced, and every default can be changed.
- **Competence:** "I'm getting better." → Stats, levels and skill growth, plus difficulty that matches your ability.
- **Relatedness:** "I'm connected." → Allies and a Moai later, and a System that feels like a companion.

### 1.2 The procrastination equation: Temporal Motivation Theory (Steel, 2007) [Research]
Built from a meta-analysis of 691 correlations:

> **Motivation = (Expectancy × Value) ÷ (1 + Impulsiveness × Delay)**

| Lever | What it means | How the app pulls it |
|---|---|---|
| ↑ **Expectancy** | "I believe I can do it" | Tiny minimum versions, a visible success history and the Cookie Jar |
| ↑ **Value** | "It's worth it, and fun" | Your why (ikigai), game fun, temptation bundles, rewards |
| ↓ **Impulsiveness** | Getting pulled by distractions | Dungeon mode, friction tips and Bad Guys to "fight" |
| ↓ **Delay** | The reward feels far away | **Instant** XP, level bars close to filling and small milestones |

This single formula explains most of the app: **make success likely, make it feel worth it, make the reward immediate, and block distractions.**

### 1.3 B = MAP (BJ Fogg)
A behavior happens when **Motivation**, **Ability** and a **Prompt** meet. On low-motivation days, raise ability by shrinking the task to its minimum version. Don't try to pump up motivation.

### 1.4 Self-efficacy (Bandura) *(from my knowledge)* [Research]
Belief in your own ability comes from four sources:
1. **Mastery experiences** (strongest): small wins. That's why the first quest is very easy.
2. **Vicarious experience:** seeing people like you succeed. Allies later.
3. **Verbal persuasion:** encouragement. The System's messages.
4. **Physical and emotional state:** energy check-ins. On tired days the app suggests minimum versions.

### 1.5 Goal-setting theory (Locke & Latham) *(from my knowledge)* [Research]
**Specific, challenging goals with feedback** beat "do your best." For new or complex skills, **learning goals** ("practice 3 problem types") beat outcome goals ("get an A").
→ Quests must be specific ("Run 3 km," not "exercise"). Main quests for new skills use learning goals.

### 1.6 Mental contrasting / WOOP (Oettingen) [Research]
- Only dreaming about success **lowers** effort and achievement.
- Instead, contrast the dream with the **obstacle**, then plan: **W**ish → **O**utcome → **O**bstacle → **P**lan ("If [obstacle], then I will…").
- Meta-analysis on health behavior: small-to-medium effect, **g ≈ 0.28** at 4 weeks and **≈ 0.38** at 3 months.
→ **Every Main Quest is created with WOOP.** The app asks: "What's your wish? What's the best outcome? What will get in your way? What's your if-then plan?"

### 1.7 Habit science (Wood; Lally; Stawarz) [Research]
Habits are **cue → action** links, built by repeating in a stable context. Rewards help during formation, but **the cue is what makes a habit automatic.** See section 4.

---

## 2. Reward system: the science

### 2.1 How the brain handles rewards
- **Reward prediction error (Schultz):** dopamine neurons fire for **better-than-expected** rewards. A **fully predicted reward gets no response**, and the response moves to the cue that predicts it. [Research]
  → Fixed XP alone loses its punch over time. Mix in **surprise**: hidden quests, loot drops, special celebrations. Keep earned XP fixed and fair, though, so you can trust the system.
- **Timing beats size (Woolley & Fishbach, 2018):** across 5 experiments, an **immediate** bonus raised interest and persistence more than a delayed one. In one study it lifted continued reading by 35%, versus 19% for a *bigger* reward. [Research]
  → XP and feedback appear **the instant** you finish, never as an end-of-day batch.
- **Hedonic adaptation** *(from my knowledge)*: the same reward feels weaker each time. [Research]
  → Rotate shop items, make celebrations escalate (bigger effects at bigger milestones), and add new features over time (section 10).

### 2.2 Does gamification actually work?
- **Meta-analysis (Sailer & Homner, 2020):** small positive effects on learning (cognitive g = 0.49), motivation (g = 0.36) and behavior. For behavior, **game fiction (a story) and social interaction** made it work better. [Research]
  → The System's story and theme aren't decoration; they're part of what makes it work. Allies matter for behavior change.
- **The novelty effect (Rodrigues et al., 2022; Koivisto & Hamari, 2014):** gamification's boost **fades over the first weeks** and partly **recovers around weeks 6–10** as people settle in. [Research]
  → Expect a dip around weeks 2–4. Unlock new features on a schedule to bridge it (section 10).
- **Counterproductive effects (Diefenbach & Müssig, 2019):** in Habitica, **every** participant experienced some backfire. The most common was being punished on busy, productive days. A reward system that felt **unfair** predicted falling motivation. [Research, small]
- **Leaderboards hurt people at the bottom.** Public, absolute rankings discourage lower-ranked users. Relative or small-group boards are gentler. [Mixed]
  → No global leaderboard. Show personal bests, plus cooperative goals with friends.

### 2.3 Rewards vs the joy of the activity
- **Overjustification:** *expected* tangible rewards can reduce enjoyment of activities you **already love.** Praise and informational feedback can increase it. For boring tasks, rewards hurt little or even help. [Research]
- **But immediate rewards can *increase* intrinsic motivation** (Woolley & Fishbach). [Research]
  → Frame XP as **information about growth** ("INT +3: your study skill is rising") rather than payment. Gold and the shop are mainly for **boring must-dos.** For loved hobbies, use XP and stats only, without Gold.

### 2.4 Loss vs gain
- **Loss aversion** *(from my knowledge)*: losses feel about twice as strong as equal gains. [Research]
- **Patel et al. (2016), randomized trial:** money given upfront and **taken away** for each missed step-goal day raised goal-met days to **45%**, versus 30% for the control group. Paying the *same amount* as a gain did **not** beat control. But **the effect vanished** when the incentive stopped. [Research]
  → Loss is powerful in the short term but doesn't build lasting habits. Use it only in **opt-in Hard Mode** (Gold stakes), never for XP or levels. Lasting change has to come from cues and identity.

### 2.5 Tracking itself works
- **Harkin et al. (2016), 138 studies:** prompting people to monitor their progress improved goal attainment (**d = 0.40**). It worked **better when results were recorded physically or shared publicly.** Monitoring the *behavior* changed behavior. Monitoring the *outcome* changed the outcome. [Research]
  → Logging is a core feature, not an extra. Track **both** behaviors (did I study?) and outcomes (my grade). Optional sharing with allies.

### 2.6 Celebration alone isn't enough
- **Stawarz et al. (2015):** in a 4-week study, positive messages after completing a habit **did not** increase automaticity. Event-based cues did. [Research, small]
  → Celebrations make the app *feel* good and support repetition, but the **cue** builds the habit. Both are needed.

---

## 3. Reward system: the blueprint (numbers)

Starting values, to be tuned during testing. A "normal good day" is assumed to earn about **200 XP**.

### 3.1 Three currencies, three jobs
| Currency | Job | Can it be lost? |
|---|---|---|
| **XP** | Progress: levels and ranks | **Never.** Losing XP feels like losing your identity, so XP is never taken away. |
| **Stats** (STR, INT…) | Identity: "who I'm becoming" | **Never** in Normal mode. Hard Mode may show a "rust" warning, but stats still don't drop. |
| **Gold** | Spending: real-life rewards | **Yes, lightly:** small penalties, or stakes in Hard Mode |

### 3.2 XP per quest (by difficulty)
| Tier | Example | Full XP | Minimum-version XP |
|---|---|---|---|
| Tiny | Drink water, make bed | 5 | 5 |
| Easy | 15-minute walk, 10 pages of reading | 10 | 3 |
| Normal | 45-minute study session, workout | 20 | 6 |
| Hard | 2-hour deep work, long run | 40 | 12 |
| Epic | Exam, project milestone, Weekly Boss | 80+ | – |

- **Dungeon (focus timer):** 1 XP per focused minute, plus 20% for finishing without leaving. Counts up to 240 minutes a day (about 4 hours, the Deep Work limit).
- The **minimum version** gives about 30% of full XP but **keeps the streak alive.**
- Each quest's XP is split into its linked stats. For example, a workout gives STR +2 and VIT +1.

### 3.3 Multipliers (capped)
| Bonus | Multiplier |
|---|---|
| Streak 3 days / 7 / 30 / 100 | ×1.1 / ×1.25 / ×1.5 / ×2.0 |
| ONE Thing quest of the day | ×1.5 |
| Keystone habit | ×1.2 |
| Done at the planned time and place (stable context) | ×1.1 |
| **Total cap** | **×2.5 at most** (prevents runaway numbers) |

### 3.4 Daily soft cap (anti-burnout)
After **300 XP** in a day, extra XP is halved, and the System says: *"Strong day. Recovery is part of training."* This follows Four Thousand Weeks, Slow Productivity and the Habitica lesson.

### 3.5 Level curve
**XP to go from level L to L+1 = min(30 × L^1.3 + 20, 1600)**

Modeled at about 200 XP a day:

| Milestone | Roughly when |
|---|---|
| Level 2 | During setup, in the first session |
| Level 5 | Day 2 |
| Level 10 | Day 12 |
| Level 20 | About 2 months |
| Level 30 | About 4.5 months |
| Level 50 | About 10 months |
| Level 60 | About 1 year |

Early levels come fast (quick wins and mastery experiences). Later levels take about a week each, and milestones, bosses and loot fill the gaps.

### 3.6 Ranks
| Rank | Levels | Roughly when | To rank up |
|---|---|---|---|
| E | 1–9 | Start | – |
| D | 10–19 | ~2 weeks | **Rank Exam:** a 7-day challenge |
| C | 20–29 | ~2 months | Rank Exam |
| B | 30–44 | ~5 months | Rank Exam |
| A | 45–59 | ~9 months | Rank Exam |
| S | 60+ | ~1 year | The final exam: your chosen **Misogi** |

Rank exams are what make a rank feel earned. They test consistency, not one heroic day, for example "complete 85% of dailies for 7 days."

### 3.7 Gold economy
- **Earning:** Gold = XP ÷ 2, so about **100 Gold on a normal day.**
- **Pricing guide for your shop:**

| Reward size | Price | ≈ Days of work |
|---|---|---|
| Small treat (a snack, 1 episode) | 30–80 | Less than 1 day |
| Medium (a movie night, gaming session) | 150–400 | 2–4 days |
| Big (something you've wanted to buy, a day trip) | 1,000–3,000 | 2–4 weeks |

- **Gold sinks** (stop Gold from piling up and losing meaning): streak repairs (50), cosmetic themes, Hard Mode stakes.
- **Rules:** no item undoes the habit it rewards (moral licensing). "Dopamine trap" items, like hours of scrolling, cost double and have a weekly limit (Dopamine Nation).

### 3.8 Reward schedule (the mix)
| Type | How often | Why |
|---|---|---|
| **Fixed** (XP and Gold) | Every quest | Trust and fairness |
| **Progress** (bars, levels) | Always visible | Goal-gradient effect |
| **Surprise** (loot drop: bonus Gold or a cosmetic) | About 10% of completions | Prediction error keeps it exciting |
| **Hidden quests** | 1–3 a week | Curiosity |
| **Milestones** | Streak days 3, 7, 14, 21, 30, 45, 66, 100, 180, 365 | Escalating peaks; Duolingo-style |
| **Comeback bonus** | After a break, on a fresh-start day | Fresh start effect; fights the what-the-hell effect |

Surprise rewards are **extras.** They're never needed to progress (Hooked ethics, Octalysis white hat).

### 3.9 Penalties
| Situation | Normal mode | Hard Mode (opt-in) |
|---|---|---|
| One missed daily | Streak "wounded." A **Penalty Quest** (10–20 minutes) appears tomorrow. −10% of that quest's Gold. | Streak breaks. A bigger penalty quest. |
| Two misses in a row | Streak breaks, but your best streak and total days are kept forever | Same, plus loses the staked Gold |
| A week below 85% | No win for the week. No other loss. | Loses that week's Gold stake |
| Rest Day or Busy Day (planned) | **Nothing happens** | 1 per week allowed |
| XP or levels | **Never lost** | **Never lost** |

---

## 4. Habit layer: cues beat reminders

### 4.1 Key finding
**Stawarz, Cox & Blandford (2015):** apps that rely on **reminders** helped people *repeat* the behavior but **hindered** it becoming automatic. **Event-based cues** ("after I brush my teeth…") **increased** automaticity. Of 115 habit apps they reviewed, most focused only on tracking and reminders. [Research, 4-week study]

### 4.2 How the app uses this
1. **Every daily quest has an event anchor:** "After I [existing routine], I will [quest]." Times are secondary.
2. **Reminders are training wheels that fade.** They're on in the first weeks, then the app suggests turning them off around days 21, 45 and 66 as the habit strengthens.
3. **Mastered habits graduate.** After 66+ days at 90% or more, a habit can be marked **Mastered.** It moves to a weekly check-in instead of daily tracking, earns passive XP, and gets a title. This prevents tracking fatigue and celebrates real automaticity.
4. **Context stability bonus:** a small bonus for doing a quest at its usual time and place (Wood, Lally).

---

## 5. Colors

### 5.1 What the science actually says
- **Color psychology claims are mostly weak.** "Red lowers test performance" didn't survive a meta-analysis that corrected for publication bias (Gnambs, 2020: no evidential value). Early studies showed bigger effects than later ones. [Research]
- **Color-in-context theory (Elliot & Maier):** what a color *means* depends on context and learned associations. The theory itself says it's at an early stage. "Blue makes you calm and productive" has **no solid evidence.** [Mixed]
- **What does work:** color as a **consistent signal**, where people *learn* what each color means inside the app, plus **contrast and readability.** [Practice and Research]

→ **Rule: color is a language, not magic.** Each color has **one meaning** across the whole app.

### 5.2 Dark or light?
- For **reading text**, light mode (dark text on light background) gives better performance, especially for **small text** in bright rooms. [Research]
- Results on **eye strain are mixed.** Dark mode may help in **dim light,** but pure white on pure black can cause "halation," a glow or smear, for some people. [Mixed]
- → **Dark mode is the default.** It fits the System look and evening use. It uses **off-black backgrounds and off-white text, never pure #000 or #FFF,** and slightly larger text. A **light mode** is available for daytime and long reading.

### 5.3 The palette (dark mode)
Contrast ratios were calculated against WCAG. Normal text needs at least **4.5:1**, and large text and UI elements need at least **3:1**.

| Role | Color | Meaning (one job only) | Contrast on background |
|---|---|---|---|
| Background | `#0A0F1C` deep navy, near black | – | – |
| Surface (windows) | `#121A2E` with a thin glowing border | – | – |
| Main text | `#E6EDF7` off-white | – | **16.2:1** |
| Secondary text | `#9AABC4` | Labels, hints | **8.2:1** |
| **System Blue** | `#3BA4FF` | The System itself: windows, main buttons, focus | **7.2:1** |
| **XP Cyan** | `#5CE1FF` | XP, progress bars, level glow | **12.5:1** |
| **Success Green** | `#3DDC97` | Quest complete, streak alive | **10.8:1** |
| **Gold** | `#F5C451` | Gold currency, shop, rewards | **11.8:1** |
| **Amber** | `#FFB547` | Warnings, urgent quests, "wounded" streak | **10.9:1** |
| **Red** | `#FF5C6C` | **Only** penalties and delete actions (used rarely) | **6.4:1** |
| **Purple** | `#A78BFA` | Hidden quests, rare and epic items | **7.0:1** |
| **Orange** | `#FF9F43` | Legendary items, S-rank, Misogi | **9.4:1** |
| Gray | `#8B95A7` | Common items, inactive states | **6.3:1** |

**Item rarity ladder** (a common gaming convention players already know [Practice]):
Common (gray) → Uncommon (green) → Rare (blue) → Epic (purple) → Legendary (orange)

**Light mode** (darker versions, checked on `#F6F8FC`): text `#0F172A` (16.8:1), secondary `#475569` (7.1:1), blue `#1A66CC` (5.2:1), green `#0F7A50` (5.0:1), gold `#8A5D00` (5.4:1), red `#C8323F` (5.0:1), purple `#6D4ED8` (5.3:1).

### 5.4 Color-blind safety
About **8% of men** (and about 0.5% of women) have red-green color blindness *(from my knowledge)*. WCAG 1.4.1 says color must never be the **only** signal. [Research and Practice]
→ Every color signal also gets an **icon and a label**: ✓ complete, ⚠ wounded, ✕ penalty. Stats always show their name and icon, never just a colored bar.

---

## 6. Type, layout and motion

### Typography [Practice]
- **Body text:** a clean, highly legible sans-serif, at least **16px** on mobile.
- **Headings and System windows:** a slightly techy display font for the game feel, used only for short labels.
- **Numbers** (XP, stats, timers): **tabular (fixed-width) figures**, so counters don't jump around as they change.

### Layout
- **Today screen first:** you see only today's quests on opening. Everything else is one tap away.
- **Group quests by time of day** (Morning / Day / Evening). Grouping makes a list easier to take in at a glance.
- **Thumb zone:** main actions (check off, start Dungeon) sit in the bottom half of the phone screen.

### Motion
- **UI transitions:** fast, about 150–300 ms, so the app feels instant.
- **Big moments** (level-up, rank-up): about 1.5–3 seconds of celebration, **always skippable with a tap.**
- **Respect "reduce motion"** (`prefers-reduced-motion`): replace big animations with simple fades.
- **Never flash more than 3 times a second** (WCAG 2.3.1, a seizure risk). *(From my knowledge)* [Practice]
- **"Juice"** [Practice]: small reactions make actions feel satisfying, like a check that pops, an XP number that floats up, or a bar that fills smoothly. That's the "make it satisfying" law in action.

---

## 7. Sound and haptics

### Sound *(from my knowledge)* [Practice]
- Sounds become **conditioned reinforcers.** After a few weeks, the "quest complete" chime itself feels rewarding, the way a Pavlov bell works.
- **Distinct sounds per event:** quest complete (short and bright), level up (bigger and rising), loot (a sparkle), penalty (a soft low tone, never harsh), Dungeon start and end.
- **Short:** under a second for common events. **Rising pitch or major chords** for success.
- **Low default volume, an easy mute, and silence when the phone is on silent.** No sound during Dungeon focus except the end bell.

### Haptics
- **Android:** a short vibration on check-off through the Vibration API.
- **iPhone:** web apps **can't vibrate.** Safari doesn't support the Vibration API, so the app relies on visuals and sound there. [Practice]

---

## 8. UX laws applied to every screen

*(Classic UX research, from my knowledge unless a source is noted.)*

| Law | What it says | How the app uses it |
|---|---|---|
| **Hick's law** | More choices mean slower decisions | Today screen shows only today. Start with at most 5 dailies. |
| **Fitts's law** | Big, close targets are faster to hit | Big check buttons (at least 44×44px) in the thumb zone. WCAG 2.2's minimum is 24px. |
| **Doherty threshold** | Responses under about 400 ms keep people in flow | Every tap reacts instantly. Data is saved on the device, with no loading spinners. |
| **Response time limits (Nielsen)** | 0.1 s feels instant; 1 s keeps flow; 10 s loses attention | The check-off animation starts within 100 ms. |
| **Working memory (Miller, Cowan)** | People hold about 4–7 things in mind at once | Group quests into small groups. Max 3 Main Quests. |
| **Progressive disclosure** | Show advanced features only when needed | Features unlock as you level, which also fights the novelty dip. |
| **Aesthetic-usability effect** | Beautiful designs *feel* easier to use | Polish matters: glow, spacing, smooth animation. |
| **Peak-end rule (Kahneman)** | We remember experiences by their best moment and their end | Make level-ups real peaks. **End every day on a positive note** with the evening summary. A penalty is never the last thing you see. |
| **Von Restorff effect** | The one item that stands out gets remembered | The ONE Thing quest looks different, with a glowing border. |
| **Serial position effect** | First and last items are remembered best | The most important quest goes at the top. |
| **Goal-gradient effect** | Effort speeds up near the finish | "Only 40 XP to Level 12!" |
| **Endowed progress** | Starting with progress makes finishing more likely (34% vs 19%) | Setup quests fill your first bar. |
| **IKEA effect (Norton et al.)** | We value what we build ourselves | You create your quests, name your character and choose your stats. |
| **Default effect** | Most people keep defaults | Starter quest packs use good, research-based defaults. |
| **Ovsiankina effect** | People tend to go back to interrupted tasks | Unfinished quests and part-filled bars show a "Resume" button. The famous *Zeigarnik* memory effect mostly failed to replicate in a 2025 meta-analysis, but this urge to resume held up. [Research] |
| **Choice overload** | Too many options can stall decisions | Few options per screen. The famous "jam study" has mixed replications, so this is used as a guideline, not a rule. [Mixed] |
| **Jakob's law** | People expect apps to work like apps they already know | Familiar patterns: checkboxes, bottom tabs, swipe gestures. |

---

## 9. Time: daily rhythm, weeks, seasons

### 9.1 Your body clock
- **The synchrony effect:** people tend to perform best at their **chronotype's peak.** Morning types do better early and evening types later, especially on attention, self-control and memory tasks. The effect is real but not universal. [Research]
  → Setup asks: "Are you more of a morning or night person?" The app suggests **Dungeons (hard focus) at your peak** and **easy admin tasks in your dip.**
- **Sleep comes first:** the bedtime quest is set from your wake time, so you get 7+ hours (AASM).

### 9.2 Breaks
- **Micro-breaks (10 minutes or less):** these **raise energy** (d = .36) and **reduce fatigue** (d = .35). They improve performance only on *easier* tasks. Demanding work may need **breaks longer than 10 minutes.** [Research]
  → Dungeon presets: **25/5** and **50/10** for light work; **60/10** and **90/20** for deep work. After a 90-minute deep block, the app suggests a real recovery break (a walk, food, daylight), not phone scrolling.

### 9.3 The rhythm of the System
| Cycle | What happens |
|---|---|
| **Morning** | "Daily Quests Have Arrived." Pick your ONE Thing and see today's quests. A Victory Hour routine (optional). |
| **During the day** | Dungeons, quest check-offs, power-ups when energy dips |
| **Evening** | 3-question review, then the day summary (the "end" of the peak-end rule), then the bedtime quest |
| **Weekly** (your chosen day) | System Report: XP, 85% score, strongest and weakest stat, Weekly Boss result. Plan next week's boss. |
| **Monthly** | Fresh Start: review your quests, clean up, adjust difficulty |
| **Seasonal** (12 weeks) | Season review, new Season, new Raid Boss or Misogi, cosmetic rewards |

---

## 10. The player journey over time (day 0 to year 1)

The novelty effect says excitement drops in the first weeks and partly recovers around weeks 6–10. The 5 AM Club and Lally both say habits take about 66 days, with a hard middle. So the app **releases features over time** and **prepares you for the dip.**

| When | What the player experiences | Why |
|---|---|---|
| **Day 0 (first 3 minutes)** | Setup, then the **first quest finished during setup**, then the **first level-up** before closing the app | Time to first value; endowed progress; mastery experience |
| **Days 1–3** | Fast levels (Level 5 by day 2). Unlock **Dungeons.** First streak milestone on day 3. | Quick wins build belief |
| **Days 4–7** | Unlock the **Shop.** Day-7 milestone celebration. First hidden quest. | A new reason to come back |
| **Week 2** | Unlock **Main Quests** (WOOP). **First Rank Exam** (E → D) around day 12. | Bridges the start of the novelty dip |
| **Weeks 3–4** | The **messy middle** message: "Days 22–44 are the hardest part. That's normal, and it means it's working." First **Weekly Boss.** | Normalizes the hardest phase (5 AM Club phases) |
| **Weeks 5–9** | Unlock **Titles** and the **Cookie Jar.** Reminders start fading. Allies (later phase). | Familiarization recovery around weeks 6–10 |
| **Day 66** | The **habit graduation** ceremony: your first habits can become *Mastered* | Celebrates real automaticity (Lally) |
| **Week 12** | **Season 1 ends:** a big review, a Season reward, and a fresh start for Season 2 | 12 Week Year; fresh start effect |
| **Months 4–12** | Ranks C → B → A. Harder exams. Hard Mode available. Mentoring friends. | Endgame planning (Octalysis) |
| **~1 year** | **S-Rank:** your **Misogi** final exam, then Prestige and New Game+ | A long-term epic goal |

**If a player disappears:** after 3+ days away, the app doesn't pile up penalties. It welcomes you back: *"Welcome back, Player. Your progress is safe."* It offers a **Comeback Quest** (a tiny version) and a comeback bonus on the next fresh-start day.

---

## 11. Notifications

| Rule | Reason |
|---|---|
| **At most 1–2 a day by default**, all optional | Too many notifications get ignored or annoy people |
| Tie to **your** anchors and peak times, not random times | Timing to when people can act improves response (adaptive-timing studies report up to about 36–40% better receptivity). [Mixed] |
| **Fade reminders** as habits form (days 21, 45, 66) | Reminders hinder automaticity (Stawarz) |
| **Never guilt or fake urgency** ("You're failing!") | Shame leads to quitting (what-the-hell effect) |
| Evening "streak at risk" notice only if you **opted in** | Light loss aversion, user's choice |
| **iPhone:** push only works after **adding the app to the home screen** (iOS 16.4+) | A WebKit limitation [Practice] |

---

## 12. The System's voice (words)

### Principles
- **Short, clear, game-like.** Uses window headers like `[QUEST COMPLETE]`, `[LEVEL UP]`, `[DAILY QUESTS]`.
- **Second person** ("you"), **calm and confident,** never mocking.
- **Self-compassion after failure:** research by Breines & Chen (2012) found self-compassion **increases** the motivation to improve after a setback, compared with self-criticism *(from my knowledge)*. McGonigal and Burns say the same.
- **Counter all-or-nothing thinking** directly.
- **Praise effort and process** (Dweck), not "you're so smart."

### Examples
| Moment | ✅ Use | ❌ Never |
|---|---|---|
| Quest done | `[QUEST COMPLETE] Morning Run · +40 XP · STR +2` | – |
| Level up | `[LEVEL UP] You've reached Level 12. Your consistency is becoming strength.` | – |
| Missed one day | `One missed day doesn't erase 23 days of work. Complete today's quest to heal your streak.` | "You failed." / "Streak lost!" |
| Streak broken | `Streak ended at 23 days, your 2nd best ever. Total days completed: 61. Start again today.` | "Back to 0." |
| Low energy | `Low energy? The minimum version keeps your streak alive. 2 minutes counts.` | "No excuses." |
| Coming back | `Welcome back, Player. Your progress is safe. A Comeback Quest is waiting.` | "You abandoned your quests." |
| Penalty quest | `[PENALTY QUEST] Complete 15 minutes of review to restore balance.` | Threatening language |

---

## 13. Onboarding blueprint

Goal: **the first win in under 3 minutes.** Ask only what's needed now and the rest later.

1. **"The System has chosen you."** A short animated intro (skippable). This is the game fiction that boosts engagement.
2. **Name your Player** (IKEA effect).
3. **Your why:** "What's the main thing you're working toward?" This becomes your ikigai line.
4. **Body clock:** wake time, sleep time, and whether you're a morning or night person.
5. **Pick 3–5 starter quests** from research-based packs (Student, Fitness, Focus, Health), editable. Defaults matter.
6. **Anchor each quest:** "After I ___." The app suggests common anchors.
7. **The first quest happens right now.** "Drink a glass of water," or a 1-minute version of something. That gives **+XP and Level 2** right away (endowed progress plus a mastery experience).
8. **The status window opens.** You see your stats, level and tomorrow's first Daily Quests.

Shop items, Main Quests and other features come later, when they unlock (progressive disclosure).

---

## 14. Ethics, wellbeing and accessibility

### Ethics (the app should improve your life, not trap you)
- **No dark patterns** [Practice]: no fake urgency, no guilt-trip buttons ("No, I don't want to improve"), no endless feeds, **no paid loot boxes,** no pay-to-win.
- **Hooked's Manipulation Matrix:** would you use this yourself, and does it really improve your life? The answer must always be yes to both.
- **Short sessions:** the app is a dashboard for your life, not a place to spend hours.
- **Your data stays yours:** it's stored on your device first, with easy export and backup.

### Wellbeing guardrails
- **Burnout signals:** if you hit the daily cap several days in a row, skip rest days, or your completion keeps falling, the System suggests rest and smaller goals.
- **Vacation and sick mode:** pause everything with no penalties.
- **Struggling mode:** after repeated misses, the tone shifts to support and the app suggests shrinking quests, never punishing.
- The app supports health but **isn't medical advice.** For mental health struggles, it points to real help rather than more quests.

### Accessibility checklist [Practice]
- Text contrast at least **4.5:1** and UI elements at least **3:1** (WCAG 2.2). All palette colors above pass on the dark background.
- **Never color alone:** always an icon or label too (WCAG 1.4.1).
- Tap targets at least **44px** (WCAG minimum 24px).
- Respect **reduced motion**. No flashing more than 3 times a second.
- Screen-reader labels on all buttons. A visible focus outline for keyboard users.
- Sounds are optional, and nothing important relies on sound alone.

---

## 15. New System Laws (20–35)

These add to the 19 laws in the knowledge base.

20. **Make success likely, valuable, immediate and distraction-proof.** That's the procrastination equation.
21. **Every Main Quest uses WOOP:** wish, outcome, obstacle, if-then plan.
22. **XP and stats are never lost.** Only Gold can be lost, and only lightly. Loss-based stakes exist only in opt-in Hard Mode.
23. **Rewards arrive instantly.** Feedback never waits until the end of the day.
24. **Fixed rewards build trust; surprises build excitement.** About 10% loot chance, 1–3 hidden quests a week, never required.
25. **XP is framed as growth information,** not payment. Loved hobbies earn XP and stats, not Gold.
26. **Cues over reminders.** Every daily has an event anchor. Reminders fade by day 66.
27. **Mastered habits graduate** to weekly check-ins, so tracking never becomes a chore.
28. **Each color has one meaning.** Red appears only for penalties and deletes.
29. **Dark by default, with a light mode; always readable.** Off-black and off-white, WCAG contrast, never color alone.
30. **Every day ends on a high note** (peak-end rule). A penalty is never the last screen.
31. **Features unlock over time** to bridge the novelty dip in weeks 2–6.
32. **No global leaderboards.** Personal bests and cooperative goals only.
33. **Respect the body clock.** Hard work at your peak, a bedtime set from your wake time, real breaks after deep blocks.
34. **The System speaks with self-compassion,** never shame, and directly counters all-or-nothing thinking.
35. **Comebacks are celebrated, not punished.**

---

## 16. Sources

**Motivation and goals**
- Steel (2007), procrastination and Temporal Motivation Theory: [University of Calgary](https://prism.ucalgary.ca/handle/1880/47914), [ScienceDaily](https://www.sciencedaily.com/releases/2007/01/070110090851.htm)
- Mental contrasting / MCII meta-analyses: [Cross & Sheffield 2019 (PubMed)](https://pubmed.ncbi.nlm.nih.gov/30879403/), [Wang et al. 2021 (Frontiers)](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.565202/full)
- Harkin et al. (2016), monitoring goal progress: [White Rose repository](https://eprints.whiterose.ac.uk/87431/), [APA press release](https://www.apa.org/news/press/releases/2015/10/progress-goals)

**Rewards and the brain**
- Schultz, reward prediction error: [Schultz 2016 review](https://www.tandfonline.com/doi/full/10.31887/DCNS.2016.18.1/wschultz), [Hollerman & Schultz 1998](https://www.pdn.cam.ac.uk/system/files/documents/1998-hollerman-natneurosci.pdf)
- Woolley & Fishbach (2018), immediate rewards: [Cornell Chronicle](https://news.cornell.edu/node/300311), [replication (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9150741)
- Patel et al. (2016), loss vs gain incentives: [PubMed](https://pubmed.ncbi.nlm.nih.gov/26881417/), [Penn Medicine](https://www.pennmedicine.org/news/news-releases/2016/february/to-encourage-physical-activity)

**Gamification**
- Sailer & Homner (2020) meta-analysis: [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w)
- Novelty effect (Rodrigues et al., 2022): [Springer](https://link.springer.com/article/10.1186/s41239-021-00314-6)
- Leaderboards and social comparison: [HKU](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf), [Jia et al. 2018](https://scholarworks.iupui.edu/bitstream/1805/17645/1/Jia_2018_designing.pdf)

**Habits**
- Stawarz, Cox & Blandford (2015), reminders vs cues: [UCL Discovery](https://discovery.ucl.ac.uk/id/eprint/1468224/), [PDF](https://researchgate.net/profile/Katarzyna-Stawarz/publication/278405715_Beyond_Self-Tracking_and_Reminders_Designing_Smartphone_Apps_That_Support_Habit_Formation/links/55803b6c08ae15c822d24253/Beyond-Self-Tracking-and-Reminders-Designing-Smartphone-Apps-That-Support-Habit-Formation.pdf)
- Zeigarnik and Ovsiankina meta-analysis (2025): [IDEAS/RePEc](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html), [Wikipedia](https://en.wikipedia.org/wiki/Zeigarnik_effect)

**Color, reading and accessibility**
- Gnambs (2020), red color meta-analysis: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7704521/)
- Color-in-context theory: [Elliot 2015 (Frontiers)](https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00368/full), [Elliot & Maier 2014 (PubMed)](https://pubmed.ncbi.nlm.nih.gov/23808916/)
- Dark vs light mode: [Nielsen Norman Group](https://nngroup.com/articles/dark-mode-users-issues), [St. Gallen eye-tracking study](https://www.alexandria.unisg.ch/server/api/core/bitstreams/62e4b3c1-0521-4d3a-bbad-e6e5eb81795e/content), [PMC tablet study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12027292/)
- WCAG contrast: [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [W3C 1.4.11](https://w3.org/WAI/WCAG22/Understanding/non-text-contrast), [WebAIM](https://webaim.org/articles/contrast/)

**Time, breaks and notifications**
- Synchrony effect: [Chronobiology International 2025 review](https://tandfonline.com/doi/full/10.1080/07420528.2025.2490495), [May, Hasher & Healey 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10683050)
- Albulescu et al. (2022), micro-breaks: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9432722/)
- Notification receptivity (JITAI): [Mishra et al. (Dartmouth)](https://cs.dartmouth.edu/dfk/research/mishra-receptivity/mishra-receptivity.pdf), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8680205)
- iOS web push and vibration support: [WebKit blog](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), [iOS PWA compatibility notes](https://firt.dev/notes/pwa-ios/)

**Game progression**
- XP curve design: [Game Developer](https://www.gamedeveloper.com/design/quantitative-design---how-to-define-xp-thresholds-), [Davide Aversa](https://davideaversa.it/blog/gamedesign-math-rpg-level-based-progression/)

**From my own knowledge (not re-checked this session)**
Self-Determination Theory, self-efficacy (Bandura), goal-setting theory (Locke & Latham), loss aversion (Kahneman & Tversky), hedonic adaptation, the peak-end rule, the IKEA effect, the aesthetic-usability effect, Hick's and Fitts's laws, the Doherty threshold, Nielsen's response times, working-memory limits, the von Restorff and serial position effects, choice-overload replications, self-compassion research (Breines & Chen), conditioned reinforcers, color-blindness rates, WCAG flashing and target-size rules. Check these before quoting them anywhere.
