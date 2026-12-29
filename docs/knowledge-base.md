# The System: Knowledge Base

Research base for a game-style productivity app (working name: **The System**).
Its job is to make sure every feature in the app rests on a proven idea, not a guess.

**How this was made (please read):**
I can't open the full text of these books, because they're copyrighted. This file comes from what I know of each book's main ideas. I checked the research claims with web searches, and the sources are listed at the end. Each idea carries a label:

| Label | Meaning |
|---|---|
| **[Research]** | Backed by published studies |
| **[Mixed]** | Some evidence, but debated or small studies |
| **[Book idea]** | An author's method or opinion that hasn't been tested on its own |

Nothing here is medical advice. For health targets, the app should follow mainstream guidelines (WHO, AASM), not any one author.

---

## Contents

1. [The 16 big lessons (summary)](#1-the-16-big-lessons-summary)
2. [Book library](#2-book-library)
   - A. Habits and behavior change
   - B. Productivity, focus and time
   - C. Mornings, purpose and meaning
   - D. Learning and mastery
   - E. Health, fitness, sleep and longevity
   - F. Mind, emotions and reflection
   - G. Gamification and game design (most important for the app)
3. [What the research says](#3-what-the-research-says)
4. [Things you might miss (myths and warnings)](#4-things-you-might-miss-myths-and-warnings)
5. [The System Laws: design rules for the app](#5-the-system-laws-design-rules-for-the-app)
6. [Feature map: every feature and where it comes from](#6-feature-map-every-feature-and-where-it-comes-from)
7. [Proposed stats](#7-proposed-stats)
8. [Open questions for you](#8-open-questions-for-you)
9. [Sources](#9-sources)

---

## 1. The 16 big lessons (summary)

These are the ideas that come up again and again across nearly all the books and studies. The app should be built on them.

| # | Lesson | Found in |
|---|---|---|
| 1 | **Identity first.** Each action is a vote for who you're becoming. | Atomic Habits, Tiny Habits, Mindset |
| 2 | **Start tiny, then grow.** A 2-minute version beats a skipped day. | Atomic Habits, Tiny Habits, Miracle Morning (6-min version) |
| 3 | **Anchor every habit to a cue:** when, where and after what. | Atomic Habits (habit stacking), Tiny Habits, implementation-intention research |
| 4 | **Reward right away.** The brain links a habit to a feeling felt at the moment of doing it. | Atomic Habits (4th law), Tiny Habits (celebration), Power of Habit |
| 5 | **Make progress visible.** Trackers, scorecards and progress bars. | Atomic Habits, 12 Week Year, Compound Effect, Deep Work (tally), goal-gradient research |
| 6 | **Forgive one slip; never miss twice.** Perfection isn't needed, but bouncing back is. | Atomic Habits, Lally 2010, Willpower Instinct, 12 Week Year (85% rule), streak research |
| 7 | **Pick one most important thing a day** and do it early. | The ONE Thing, Eat That Frog, Make Time (Highlight), 5 AM Club (90/90/1) |
| 8 | **Protect blocks of deep focus.** | Deep Work, Pomodoro, 5 AM Club (60/10), Indistractable |
| 9 | **Shape your environment.** Make good things easy and bad things hard. | Good Habits Bad Habits, Atomic Habits, Happiness Advantage (20-second rule), Dopamine Nation |
| 10 | **Guard your mornings, but put sleep first.** | 5 AM Club, Miracle Morning, AASM sleep guidelines, Why We Sleep |
| 11 | **Know your why.** Purpose fuels discipline. | Ikigai, Man's Search for Meaning, Drive, Grit |
| 12 | **Rest is part of the work.** Recovery prevents burnout. | 5 AM Club (Twin Cycles), Feel-Good Productivity, 7 Habits (sharpen the saw), Slow Productivity |
| 13 | **Don't do it alone.** Allies, friends and a tribe. | Ikigai (moai), SuperBetter (allies), Blue Zones (right tribe), Level Up Your Life |
| 14 | **Review regularly:** daily, weekly and seasonal. | GTD (weekly review), 12 Week Year, Stoics (evening review), Can't Hurt Me (accountability mirror) |
| 15 | **Small things compound.** Results show up late. | Compound Effect, Atomic Habits (plateau of latent potential), Four Thousand Weeks |
| 16 | **Make it fun.** Play is a real energy source, not a gimmick. | Feel-Good Productivity, SuperBetter, Reality Is Broken, Drive |

---

## 2. Book library

Each book lists its **main ideas**, followed by **For the app**, which says how the idea becomes a feature.

### A. Habits and behavior change

#### Atomic Habits: James Clear (2018)
- **1% better every day.** Small gains compound into big results. There's a "plateau of latent potential": results appear late, which is when most people quit.
- **Identity-based habits.** Focus on who you want to become, not just what you want to achieve. "Every action is a vote for the type of person you want to become."
- **The 4 Laws of Behavior Change:**
  1. Make it **obvious** (cue). Use habit stacking: "After [current habit], I will [new habit]." Also use implementation intentions: "I will [behavior] at [time] in [location]."
  2. Make it **attractive** (craving). Temptation bundling, and join a group where your behavior is normal.
  3. Make it **easy** (response). The **2-minute rule** shrinks any habit to a 2-minute starter. Reduce friction.
  4. Make it **satisfying** (reward). Give an immediate reward and use a habit tracker. "Never miss twice."
  - To break bad habits, flip the laws: make them invisible, unattractive, difficult and unsatisfying.
- **Goldilocks rule.** We stay motivated at tasks just past our current ability, not too easy and not too hard.
- **For the app:** Each stat gets an identity statement ("I am someone who trains"). Every quest gets a cue field and a 2-minute version. Instant reward on check-off. A "never miss twice" streak rule. Auto-difficulty that keeps quests in the Goldilocks zone.

#### The Power of Habit: Charles Duhigg (2012)
- **The habit loop:** cue → routine → reward. A craving drives the loop.
- **Golden rule of habit change:** keep the same cue and reward, and swap only the routine.
- **Keystone habits** set off chain reactions, such as exercise, family meals or making your bed.
- **Small wins** build momentum. Willpower becomes a habit when you plan in advance how you'll handle tough moments.
- **For the app:** A "keystone" tag on quests, with bonus XP for keystones. Each quest records its cue. An "If I slip, then I will ___" plan.

#### Tiny Habits: BJ Fogg (2019)
- **B = MAP:** a behavior happens when Motivation, Ability and a Prompt meet at the same moment. When motivation is low, make the behavior easier.
- **Start ridiculously small,** like "floss one tooth." Habits grow on their own once they're anchored.
- **Anchor moment:** "After I [existing routine], I will [tiny behavior]."
- **Celebrate instantly.** A small burst of positive emotion (Fogg calls it "Shine") wires the habit in. Emotions create habits, not repetition alone.
- **For the app:** The completion animation and sound aren't just decoration. They're the "celebration" step. Onboarding should ask for tiny versions first.

#### Good Habits, Bad Habits: Wendy Wood (2019)
- In her diary studies, about **43% of daily actions** were done habitually, often while thinking about something else. **[Research]**
- People with "good self-control" mostly **avoid temptation** through their environment. They aren't resisting it with willpower.
- **Friction** matters: add it to bad habits and remove it from good ones. Repeating in a **stable context** (same time, same place) builds habits faster.
- **For the app:** Small bonus XP for doing a quest at its planned time and place. A "friction tip" field, such as "put running shoes by the door."

#### How to Change: Katy Milkman (2021)
- **Fresh start effect:** people are more motivated after "temporal landmarks" like a new week, month, semester or birthday. **[Research]**
- **Temptation bundling:** only enjoy a guilty pleasure while doing a should-do, like favorite podcasts only at the gym. **[Research]**
- **Commitment devices:** lock in your future self, for example by putting money on the line.
- **Flexibility beats rigidity:** goals that include a few "emergency skips" lead to more persistence than strict goals. **[Research, Sharif & Shu]**
- **For the app:** "Fresh Start" events on Mondays, the 1st of the month, your birthday and new seasons. Temptation-bundle quests. Emergency passes. Optional Gold stakes.

#### The Willpower Instinct: Kelly McGonigal (2011)
- Willpower has three parts: **I will, I won't, I want.**
- **Self-compassion beats self-criticism** after failure. Guilt and shame lead to *more* giving in, which is the "what-the-hell effect."
- **Moral licensing:** doing something "good" can make us feel allowed to do something bad.
- **The 10-minute rule:** wait 10 minutes before giving in to a craving.
- **For the app:** Kind, never shaming, messages after a miss. Shop rewards shouldn't undo progress, so there's no "skip workout" item. An "urge timer" for cravings.

#### Mindset: Carol Dweck (2006)
- **Growth vs fixed mindset.** Abilities can be developed. Praise effort, strategy and progress, not talent.
- **For the app:** XP mostly rewards **effort and process**, like time spent and sessions done, not just outcomes. Messages praise effort.

#### Grit: Angela Duckworth (2016)
- **Passion plus perseverance** over the long term. Uses a **goal hierarchy:** one top-level goal, with mid- and low-level goals that serve it.
- **For the app:** Main quests sit in a tree under one top-level "life goal."

#### Indistractable: Nir Eyal (2019)
- Distraction starts with **internal triggers,** such as boredom, stress or discomfort, more than with phones.
- **Traction vs distraction:** anything that pulls you away from what you planned counts as distraction. **Timebox** your calendar.
- **Hack back external triggers,** like notifications.
- **Pacts:** an effort pact (add friction), a price pact (money on the line) and an identity pact ("I'm indistractable").
- **For the app:** Log what pulled you away when a focus session fails. Gold stakes as price pacts.

#### Hooked: Nir Eyal (2014)
- **The Hook model:** Trigger → Action → **Variable reward** → Investment.
- Ethics check with the **Manipulation Matrix:** would *I* use this product, and does it really improve users' lives? The goal is to be a "facilitator," not a "dealer."
- **For the app:** Use variable rewards (hidden quests, loot drops) *lightly*. Investment means customizing your character and quests. Always pass the ethics check: the app should make your life better, not keep you scrolling inside it.

#### Can't Hurt Me: David Goggins (2018)
- **Accountability mirror:** be brutally honest with yourself.
- **Cookie jar:** remember past victories to fuel hard moments.
- **The 40% rule:** when you think you're done, you're only at about 40% of what you can do. **[Book idea]**
- **Callusing the mind:** do hard things on purpose to toughen up.
- **For the app:** A "Cookie Jar" vault of past wins to reread on bad days. A weekly "Mirror" reflection. An optional **Hard Mode.**

#### Discipline Equals Freedom and Extreme Ownership: Jocko Willink (2017, 2015)
- Discipline creates freedom. Take **total ownership** of results, with no excuses. Treat setbacks as a chance to improve.
- **For the app:** Weekly ownership review: "What went wrong, and what will I own and fix?"

#### The Compound Effect: Darren Hardy (2010)
- Small smart choices + consistency + time = big results. Track everything for a while to see where you really stand. Momentum, which he calls "Big Mo," is hard to start and easy to keep.
- **For the app:** A "compound projection" chart: "If you keep this up for a year, you'll have read 24 books."

#### The 7 Habits of Highly Effective People: Stephen Covey (1989)
- Be proactive. Begin with the end in mind. **Put first things first,** which means Quadrant II of the urgent/important matrix: important but not urgent. Think win-win. Seek first to understand. Synergize.
- **Sharpen the saw:** renew yourself in four dimensions: physical, mental, social/emotional and spiritual.
- **For the app:** A quadrant tag on quests, with bonus XP for important-not-urgent work. The four renewal dimensions shape the stats.

### B. Productivity, focus and time

#### Deep Work: Cal Newport (2016)
- **Deep work** means distraction-free, mentally demanding work that creates real value. **Shallow work** is easy busywork.
- Four ways to schedule it: monastic, bimodal, **rhythmic** (same time daily, best for most people) and journalistic.
- Rituals, **embracing boredom,** quitting social media, "draining the shallows," and a **shutdown ritual** at the end of the day.
- Even experts usually manage about **4 hours** of real deep work a day.
- Keep a **tally of deep-work hours.**
- **For the app:** Dungeons are deep-work sessions. A daily deep-hours counter. A shutdown ritual quest. Don't push targets above about 4 hours a day.

#### Slow Productivity: Cal Newport (2024)
- Do **fewer things.** Work at a **natural pace,** with busy and light seasons. **Obsess over quality.**
- **For the app:** A cap on active main quests. Seasonal pacing, so exam season and holidays can have different targets.

#### Digital Minimalism: Cal Newport (2019)
- A **30-day digital declutter**, then add back only the tech that clearly adds value. Value solitude and high-quality leisure.
- **For the app:** A built-in "Digital Declutter" 30-day questline.

#### Getting Things Done: David Allen (2001)
- **Capture → Clarify → Organize → Reflect → Engage.** Get everything out of your head.
- **2-minute rule:** if a task takes under 2 minutes, do it now.
- Every project needs a **next action.** The **weekly review** is the heart of the system.
- **For the app:** A quick-capture inbox. Each main quest needs a "next step." A weekly review ritual.

#### Eat That Frog: Brian Tracy (2001)
- Do your **hardest, most important task first.** Use ABCDE prioritization and the 80/20 rule.
- **For the app:** A daily "Frog" quest with bonus XP if done before noon or before a time you choose.

#### The ONE Thing: Gary Keller (2013)
- **Focusing question:** "What's the ONE thing I can do such that by doing it everything else will be easier or unnecessary?"
- Time-block your ONE thing every day. Small wins fall like dominoes.
- **For the app:** You pick one daily "ONE Thing" quest, and it gets an XP multiplier.

#### Essentialism: Greg McKeown (2014)
- **Less but better.** Explore → Eliminate → Execute. If something isn't a clear yes, it's a no. Leave a buffer.
- **For the app:** Keep the number of active quests small.

#### Make Time: Jake Knapp and John Zeratsky (2018)
- Each day: pick a **Highlight** (one priority), stay **Laser**-focused, **Energize** your body and **Reflect.**
- **For the app:** This is the same idea as the ONE Thing quest, which confirms it.

#### Four Thousand Weeks: Oliver Burkeman (2021)
- Life is short (about 4,000 weeks). You **can't do everything,** so choose what to neglect. Productivity can turn into an endless treadmill.
- **Limit work in progress:** keep an "open" list of at most about 10 items.
- **For the app:** A warning sign. The app must not become a guilt machine. It needs work-in-progress limits and must celebrate enough, not just more.

#### The 12 Week Year: Brian Moran (2013)
- Replace yearly goals with **12-week cycles.** It creates urgency, because every week matters.
- Use a **weekly scorecard.** Executing **85%** of your planned actions counts as success. It doesn't need to be 100%.
- **For the app:** 12-week **Seasons.** A weekly execution score. **A week at 85% or above counts as won.** That's a fair, research-friendly alternative to all-or-nothing streaks.

#### Feel-Good Productivity: Ali Abdaal (2023)
- Feeling good fuels productivity, not the other way around.
- **Energizers:** Play, Power (feeling capable) and People.
- **Blockers:** Uncertainty, Fear and Inertia. These cause procrastination.
- **Sustainers:** these prevent burnout. From my memory of the book, they're Conserve, Recharge and Align.
- **For the app:** The game layer is the **Play.** Levels and skills give **Power.** Allies are **People.** Clear next steps remove **Uncertainty,** small starts beat **Inertia,** and rest quests act as sustainers.

#### The Pomodoro Technique: Francesco Cirillo (late 1980s)
- 25 minutes of focus, a 5-minute break, and a longer break after four rounds.
- **For the app:** A Dungeon preset, alongside 50/10, the 5 AM Club's 60/10 and a 90-minute deep block.

#### Dopamine Nation: Anna Lembke (2021)
- **Pleasure-pain balance:** too much easy pleasure leaves you feeling flat and craving more.
- A **30-day abstinence** from your "drug of choice," such as short videos or junk food, resets the balance.
- **Self-binding:** physical (delete the app), chronological (only after 8 PM) and categorical (no short videos at all).
- **For the app:** "Abstinence quests." Reward-shop items that are themselves dopamine traps (like hours of scrolling) should be expensive and limited.

#### Stolen Focus: Johann Hari (2022)
- Attention loss has system-wide causes too: tech design, poor sleep, stress and diet. It isn't only personal weakness.
- **For the app:** Don't blame the user. Cover sleep and environment, not just "try harder."

### C. Mornings, purpose and meaning

#### The 5 AM Club: Robin Sharma (2018)
- **The Victory Hour** (5–6 AM) uses the **20/20/20 formula:** 20 minutes of **move** (sweat), 20 of **reflect** (journal or meditate) and 20 of **grow** (read or learn).
- **66-day habit installation** in three phases of about 22 days each: **Destruction** (hard), **Installation** (messy middle) and **Integration** (automatic).
- **Twin Cycles of Elite Performance:** work intensely, then recover deeply.
- **4 Interior Empires:** Mindset, Heartset, Healthset and Soulset.
- **90/90/1 rule:** for 90 days, spend the first 90 minutes of work on your one most important project.
- **60/10 method:** 60 minutes of focus, then a 10-minute break.
- **For the app:** A "Victory Hour" quest template with three 20-minute parts. A **66-day Habit Journey** that shows its three phases, so the hard middle feels normal. A 90/90/1 main-quest mode. A 60/10 Dungeon preset.
- ⚠️ **Caution:** 5 AM isn't magic. The real point is **protected time before the world wakes up.** Waking at 5 without 7+ hours of sleep backfires (see section 4). The app should let you pick *your* Victory Hour and tie wake time to bedtime.

#### The Miracle Morning: Hal Elrod (2012)
- **SAVERS:** Silence, Affirmations, Visualization, Exercise, Reading, Scribing (journaling).
- There's a **6-minute version**, one minute each, for busy days.
- **For the app:** A morning routine template, with the 6-minute version as its tiny version.

#### Ikigai: Héctor García and Francesc Miralles (2016)
- **Ikigai** means "a reason for being": your reason to get up in the morning. The book draws on interviews with long-lived people in Okinawa.
- **The 10 rules:** stay active and don't retire; take it slow; don't fill your stomach (*hara hachi bu*, eat until 80% full); surround yourself with good friends; get in shape; smile; reconnect with nature; give thanks; live in the moment; follow your ikigai.
- Other ideas: **flow** in daily tasks, ***moai*** (lifelong support groups), resilience and *wabi-sabi* (accept imperfection).
- **For the app:** An **Ikigai profile** at setup that links every stat to your "why." Quests for gratitude, nature and the 80% rule. A **Moai** feature: a small party of friends who check in on each other.
- ⚠️ The famous four-circle Venn diagram (what you love, what you're good at, what the world needs, what you can be paid for) **isn't from this book or the original Japanese idea.** See section 4.

#### Man's Search for Meaning: Viktor Frankl (1946)
- Meaning comes from work, from love, and from how we face suffering. People who have a "why" can bear almost any "how."
- **For the app:** Every main quest has a "Why this matters" field that shows when motivation is low.

#### Drive: Daniel Pink (2009)
- Motivation 3.0 rests on **Autonomy, Mastery and Purpose.**
- **"If-then" rewards** ("do this, get that") work for simple, routine tasks but can **hurt creative or interesting work.** **"Now-that" rewards** (unexpected, after the fact) are safer.
- **For the app:** You design your own quests (autonomy). Skill levels give mastery. The ikigai link gives purpose. For work you already love, use surprise bonuses and feedback instead of fixed payments (see the overjustification effect in section 3).

#### Flow: Mihaly Csikszentmihalyi (1990)
- Flow happens with **clear goals, immediate feedback, and challenge matched to skill.**
- **For the app:** Clear quest goals, instant XP feedback and auto-scaling difficulty.

#### Meditations (Marcus Aurelius) and The Obstacle Is the Way: Ryan Holiday (2014)
- Stoicism: **focus only on what you control.** Obstacles are the path, not a block. Seneca's **evening review**: what did I do well, what badly, and what will I improve?
- **For the app:** An Evening Review quest with these three prompts.

### D. Learning and mastery

These matter a lot for a student.

#### Peak: Anders Ericsson (2016)
- **Deliberate practice:** specific goals, full focus, **fast feedback,** just outside your comfort zone.
- The "10,000-hour rule" is a popular misreading. *How* you practice matters more than hours.
- **For the app:** Practice quests ask "What exactly am I improving?" and "What feedback did I get?"

#### Make It Stick: Brown, Roediger and McDaniel (2014)
- **Retrieval practice** (testing yourself) beats rereading. **Spaced repetition** (reviewing over days) and **interleaving** (mixing topics) beat cramming. **[Research]**
- Highlighting and rereading *feel* productive but work poorly.
- **For the app:** INT quests give more XP for active recall and practice problems than for "reading time." Spaced review reminders.

#### Ultralearning: Scott Young (2019)
- Nine principles: metalearning, focus, directness, drill, retrieval, feedback, retention, intuition and experimentation.
- **For the app:** A template for a "learning project" main quest.

#### So Good They Can't Ignore You: Cal Newport (2012)
- Skills come before passion. Build "career capital" with a craftsman mindset.
- **For the app:** Skill-based main quests for your career, such as ML projects.

### E. Health, fitness, sleep and longevity

#### Outlive: Peter Attia (2023)
- Plan for the **"Centenarian Decathlon":** the physical tasks you want to still do at 90 or 100, like carrying groceries up stairs.
- Exercise has **four pillars:** **stability**, **strength**, **zone 2 cardio** (easy, conversational pace; he suggests about 3 hours a week once built up) and **VO2 max** (hard intervals, once or twice a week after a base is built).
- Sleep, nutrition and emotional health are the other main levers.
- **For the app:** STR quests tagged by pillar so training stays balanced. A long-term "Centenarian" questline.

#### Why We Sleep: Matthew Walker (2017)
- Sleep powers memory, learning, mood and health. Keep a regular schedule and a cool, dark room. Avoid late caffeine (it lingers for hours) and alcohol (it breaks up sleep).
- ⚠️ The book is criticized for **overstated claims** (see section 4). The app uses the **AASM guideline** of 7+ hours for adults instead.
- **For the app:** A bedtime quest. **A consistent sleep schedule matters more than an early wake time.**

#### Spark: John Ratey (2008)
- Exercise boosts brain function, mood, focus and learning.
- **For the app:** A combo bonus for a short workout before a study Dungeon.

#### The Blue Zones: Dan Buettner (2008)
- "Power 9" habits of long-lived places: move naturally, have a purpose, downshift (de-stress), the 80% rule, mostly plants, belong to a community, put loved ones first, and the right tribe. (The ninth, "wine at 5," is left out of the app on purpose.)
- ⚠️ Some researchers question the age records behind Blue Zones (see section 4). The habits are still sensible.
- **For the app:** It supports the VIT and Social stats.

#### Breath: James Nestor (2020)
- Breathe through your nose. **Slow breathing** (about 5.5 seconds in, 5.5 seconds out) calms the body.
- **For the app:** A 2-minute breathing exercise as a "recovery power-up."

#### The Comfort Crisis: Michael Easter (2021)
- Modern comfort makes us weaker. A **misogi** is one very hard challenge a year that you have maybe a 50% chance of finishing. Also: rucking, boredom and time in nature.
- **For the app:** A yearly **Misogi**, an epic challenge you choose that becomes the season's "Raid Boss."

#### Burn: Herman Pontzer (2021)
- The body limits total daily energy use, so exercise burns fewer extra calories than people think. **Use diet for weight and exercise for health.** **[Research]**
- **For the app:** Never frame exercise as "earning food." No "burned 500 kcal = cheat meal" logic.

#### Food Rules: Michael Pollan (2009)
- "Eat food. Not too much. Mostly plants."
- **For the app:** Keep nutrition quests simple: vegetables, protein, water, and not too much junk.

#### Health guidelines (used as the app's defaults)
- **WHO:** 150–300 minutes of moderate activity *or* 75–150 minutes of vigorous activity a week, **plus** muscle strengthening on **2+ days** a week. **[Research]**
- **AASM and SRS:** adults need **7 or more hours** of sleep a night. Regular timing and good quality matter too. **[Research]**

### F. Mind, emotions and reflection

#### The Happiness Advantage: Shawn Achor (2010)
- Happiness drives success, not the other way around.
- **"3 good things":** write three things you're grateful for each day, for 21 days.
- **The 20-second rule:** cut the start-up effort for good habits by about 20 seconds, and add 20 seconds to bad ones.
- **For the app:** A gratitude quest. "20-second rule" tips.

#### Feeling Good: David Burns (1980)
- CBT: notice **thinking errors.** Spot **all-or-nothing thinking:** "I missed one day, so I've failed."
- **For the app:** After a miss, the app's message directly counters all-or-nothing thinking.

#### The Bullet Journal Method (Ryder Carroll, 2018) and The Five Minute Journal
- Quick daily logging and monthly "migration": rewrite only what still matters. The Five Minute Journal pairs short morning gratitude and intentions with an evening review.
- **For the app:** A daily journal quest with short prompts. A monthly cleanup of old quests.

#### Mindfulness (10% Happier by Dan Harris, The Power of Now by Eckhart Tolle)
- Even short daily meditation reduces stress and improves focus. Living in the present moment.
- **For the app:** A meditation quest, starting at 2 minutes.

### G. Gamification and game design (most important for the app)

#### SuperBetter: Jane McGonigal (2015)
- Use a "gameful" mindset to get stronger and more resilient. **The 7 rules:**
  1. Challenge yourself
  2. Collect and activate **power-ups** (small things that reliably make you feel better)
  3. Find and battle the **bad guys** (obstacles like procrastination or doom-scrolling)
  4. Seek out and complete **quests** (small daily actions toward bigger goals)
  5. Recruit **allies**
  6. Adopt a **secret identity** (a heroic alter ego)
  7. Go for an **epic win**
- **Daily score:** 3 power-ups + 1 bad-guy battle + 1 quest = a winning day.
- A 2015 randomized trial (Roepke et al.) reported fewer depression symptoms in SuperBetter users. **[Research, single study]**
- **For the app:** **Power-ups** (2-minute boosts like water, a walk or music). Named **bad guys** you "fight." **Allies.** A **"winning day"** formula. Your Player name works as the secret identity.

#### Reality Is Broken: Jane McGonigal (2011)
- Games give us **satisfying work,** the **hope of success,** **social connection** and **meaning.** That's why people happily work hard in them.
- **For the app:** Every screen should deliver at least one of these four.

#### Actionable Gamification: Yu-kai Chou (2015)
- The **Octalysis framework** has 8 core drives:
  - **White hat** (feels good, works long term): **Epic Meaning**, **Accomplishment**, **Empowerment and Creativity**
  - **Middle:** **Ownership**, **Social Influence**
  - **Black hat** (works fast, but feels bad and burns out): **Scarcity**, **Unpredictability**, **Loss and Avoidance**
- Use black hat to *start* an action and white hat to *keep* people.
- Games have four phases: Discovery → Onboarding → Scaffolding → **Endgame.** Plan the endgame early.
- **For the app:** Most features should be white hat. Loss (streaks, penalties) and randomness (hidden quests) are light seasoning, and stronger versions are opt-in through Hard Mode. Decide now what happens at max rank.

#### Level Up Your Life: Steve Kamb (2016)
- Turn your life into a video game: create your character, write an "Epic Quest" list of adventures, and level up by finishing small quests. Find your guild.
- **For the app:** This confirms the whole concept. Add an "Epic Quest" bucket list as long-term goals.

#### Lessons from other apps
- **Habitica** (a real-life RPG to-do app): a 2019 study found **every** participant felt counterproductive effects. The most common was being **punished during their most productive times**, because they were too busy to tick tasks off. When the reward system felt unfair, motivation dropped. Reviewers also say non-gamers find the RPG layer **too complex.** **[Research, small study]**
  → **Lesson:** penalties must never hit you on busy-but-productive days. Keep the game layer simple at first.
- **Duolingo** (streaks): its streak freeze, weekend protection, streak repair and milestone celebrations all came from finding that broken streaks make people quit. Duolingo reports that users who reach a 7-day streak are much more likely to keep going. **[Company-reported]**
  → **Lesson:** protect streaks with earned shields and repairs. Celebrate milestones.

---

## 3. What the research says

| Finding | What it means for the app | Strength |
|---|---|---|
| Habits took **66 days on average** to become automatic, ranging from **18 to 254 days** (the top figure was a forecast). **Missing one day didn't hurt** habit formation. (Lally et al., 2010) | A 66-day Habit Journey. One miss isn't failure, so no instant streak reset. | [Research] |
| **If-then plans** ("When X happens, I'll do Y") boost goal success, with an average effect of **d = 0.65** across 94 studies. (Gollwitzer & Sheeran, 2006) | Every quest asks for an anchor: "After/When ___, I will ___." | [Research] |
| **Goal-gradient effect:** people speed up as they near a goal. Coffee-card customers bought faster close to their free coffee. (Kivetz et al., 2006) | Show "only 40 XP to Level 12!" when you're close. | [Research] |
| **Endowed progress:** a loyalty card with 2 of 10 stamps already filled was finished **34% vs 19%** of the time. (Nunes & Drèze, 2006) | New players start with their first level bar partly filled from setup quests. | [Research] |
| **Fresh start effect:** gym visits and goal setting rise after new weeks, months, semesters and birthdays. (Dai, Milkman & Riis, 2014) | "Fresh Start" events. Comeback bonuses timed to Mondays and the 1st of the month. | [Research] |
| **Temptation bundling:** pairing audiobooks with workouts raised weekly gym visits by about **10–14%**. (Milkman et al.) | A temptation-bundle field on quests. | [Research] |
| **Broken streaks reduce engagement,** and people may even switch activities. The effect is weaker when the streak can be **repaired.** (Silverman & Barasch, 2023) | A streak repair quest within 24 hours. Show your best streak and total days, not just the current streak. | [Research] |
| **What-the-hell effect:** after one slip, people often drop the whole goal. **Planning for slips** in advance helps. (Polivy & Herman; Sharif) | Pre-set "If I slip" plans. Kind messages after a miss. | [Mixed] |
| **Emergency reserves:** goals with a few allowed skips led to more persistence than rigid goals. (Sharif & Shu) | Earned **Streak Shields** and emergency passes. | [Research] |
| **Overjustification effect:** *expected, tangible* rewards can lower your natural enjoyment of tasks you **already liked.** Informational feedback and praise can raise it. Rewards hurt little or even help for tasks you didn't enjoy to begin with. (Deci, Koestner & Ryan, 1999, as reported) | Points work best for **boring must-dos.** For things you love, frame XP as **feedback on progress,** not payment. Use surprise bonuses. | [Research] |
| **Self-Determination Theory:** lasting motivation needs **autonomy, competence and relatedness.** (Ryan & Deci) | You create your own quests, see your skill grow, and have optional allies. | [Research] |
| **Loss aversion:** losses feel about **twice** as strong as equal gains. (Kahneman & Tversky) | Loss is a powerful tool, so it's used carefully. Protect streaks rather than threatening them harshly. | [Research] |
| **Counterproductive gamification** in Habitica: users were punished on productive days, and an unfair-feeling reward system predicted falling motivation. (Diefenbach & Müssig, 2019) | Fair penalties. "Busy day" mode. Rewards must feel deserved. | [Research, small] |
| **Variable rewards** are very powerful but can become compulsive. (Skinner; Eyal) | Random rewards only on top of earned ones, and never needed for progress. | [Research] |
| **Moral licensing:** a good deed can "license" a bad one. | No shop items that undo the habit you're building. | [Mixed] |
| **Exercise and sleep guidelines** (WHO; AASM and SRS) | Default targets: 150+ active minutes a week, strength training 2+ days, 7+ hours of sleep. | [Research] |

---

## 4. Things you might miss (myths and warnings)

1. **"21 days to form a habit" is a myth.** It comes from a 1960 self-help book (Maltz's *Psycho-Cybernetics*), not from research. The real average is about **66 days,** with a wide range.
2. **5 AM isn't magic; sleep is.** The 5 AM Club's real value is protected morning time. Waking at 5 on 5 hours of sleep hurts focus, mood and health. People's natural sleep timing (chronotype) differs, so **the app should let you choose your Victory Hour.**
3. **The famous ikigai Venn diagram isn't Japanese.** The four circles (love, good at, world needs, paid for) come from a 2014 blog post by Marc Winn, who combined a Spanish "purpose" diagram with the word ikigai. In Japan, ikigai is simpler: small daily joys and reasons to live, not necessarily your job. The *Ikigai* book focuses on that everyday version.
4. ***Why We Sleep* has known errors.** Critics, notably Alexey Guzey in 2019, found overstated claims. Sleep still matters a lot. Use mainstream guidelines, not dramatic numbers.
5. **Blue Zones longevity data is disputed.** Some researchers, such as Saul Newman, argue many extreme ages come from poor birth records. The habits are still healthy, but don't treat the region claims as proven.
6. **"Willpower is a muscle that runs out" (ego depletion) mostly failed to replicate** in a large 2016 multi-lab study. Don't build a "willpower meter" that drains as if it were science. Design around environment and habits instead.
7. **The "10,000-hour rule" is a misreading.** Ericsson's point was deliberate practice, not hours alone.
8. **Rewards can backfire** (the overjustification effect). Don't pay yourself Gold for things you already love doing. Points are for the boring stuff.
9. **All-or-nothing streaks make people quit.** Habitica's damage system and reset-to-zero streaks both show this. Forgiveness rules work better.
10. **The app can become the distraction.** Too many features, items and stats overwhelmed Habitica's non-gamer users. Start simple and unlock complexity as you level up.
11. **Productivity guilt and burnout.** Four Thousand Weeks and Slow Productivity warn about endless optimization. The app needs rest days, a cap on targets, and "enough" moments.
12. **"Dopamine detox" isn't literal.** You can't remove dopamine. The useful version is Lembke's: take a break from specific over-stimulating habits.
13. **Self-reported points invite cheating, but only on yourself.** Keep payouts reasonable so there's little temptation to inflate. Add optional proof notes for big quests.

---

## 5. The System Laws: design rules for the app

Every feature in the app must follow these rules.

1. **Every quest has two sizes.** The **Minimum** version (2 minutes, like "put on running shoes") keeps your streak alive. The **Full** version earns full XP. *(Atomic Habits, Tiny Habits, Miracle Morning)*
2. **Every quest has an anchor:** "After I ___" or "At [time] in [place]." *(Implementation intentions d = 0.65, habit stacking)*
3. **Instant celebration:** a sound, an animation and an XP pop the moment you finish. *(Tiny Habits, 4th law)*
4. **Never miss twice:** one missed day **"wounds"** a streak instead of resetting it. Do the next day to heal it. Two misses in a row break it. *(Atomic Habits, Lally 2010)*
5. **Streaks can be saved.** Earn **Shields** from long streaks, and do a **Repair Quest** within 24 hours. Always show your **best streak** and **total days done**, so history is never erased. *(Silverman & Barasch, Sharif & Shu, Duolingo)*
6. **Weeks are won at 85%.** The weekly score counts as a win at 85% or more. Perfection isn't required. *(12 Week Year)*
7. **Penalties are quests, not punishment.** A missed daily creates a doable Penalty Quest the next day. No penalties on planned **Rest Days** or declared **Busy Days.** Never shaming language. *(Habitica study, Willpower Instinct, Feeling Good)*
8. **Difficulty adapts.** Above 90% completion for 2 weeks, the app suggests leveling up the quest. Below 50%, it suggests shrinking it. *(Goldilocks rule, Flow)*
9. **Fresh starts are built in:** Mondays, the 1st of the month, birthdays and new Seasons bring comeback bonuses and a chance to reset goals. *(Fresh start effect)*
10. **XP rewards effort and process,** like time spent, sessions and reps, with bonuses for hard and keystone quests. *(Mindset, Deep Work tally)*
11. **Mix reward types:** steady (XP), progress (level bars and the goal gradient), surprise (hidden quests and loot), social (allies) and meaning (the ikigai link). Random rewards are extras, never required. *(Octalysis, Hooked, Drive)*
12. **Give new players a head start.** The first level bar starts partly filled from setup. *(Endowed progress)*
13. **Limits protect you.** At most 3 active Main Quests. Start with at most 5 dailies and unlock more as you level. Deep work targets stay at or under 4 hours a day. *(Essentialism, Four Thousand Weeks, Deep Work, Habitica complexity)*
14. **Recovery earns XP.** Sleep, rest and breathing count as progress. Planned rest days never break streaks. *(5 AM Club Twin Cycles, Feel-Good Productivity, Outlive)*
15. **The shop is honest.** Real-life rewards priced in Gold. No item undoes a habit. Dopamine-trap items cost more and have weekly limits. Temptation bundles are encouraged. *(Moral licensing, Dopamine Nation, Milkman)*
16. **Review rituals:** a daily evening review (3 prompts), a weekly System Report, and a 12-week Season review. *(GTD, Stoics, 12 Week Year)*
17. **White hat first.** Loss, scarcity and randomness stay light. Stronger versions are opt-in through **Hard Mode.** *(Octalysis, Hooked ethics)*
18. **Plan the endgame.** After S-rank comes prestige, new Seasons, mentoring friends and your yearly Misogi. *(Actionable Gamification)*
19. **The app should improve your life, not trap you in it.** Short sessions in the app, more time doing things. *(Hooked Manipulation Matrix, Indistractable)*

---

## 6. Feature map: every feature and where it comes from

| Feature | What it does | Based on |
|---|---|---|
| **Status window** | Level, rank, XP bar, stats, current title | Level Up Your Life, Octalysis (Accomplishment) |
| **Identity statements** | "I am someone who…" for each stat | Atomic Habits |
| **Ikigai profile** | Your why, shown when motivation dips | Ikigai, Frankl, Drive |
| **Daily quests** | Fixed habits with Minimum and Full versions, an anchor and a friction tip | Atomic Habits, Tiny Habits, Gollwitzer, Wood |
| **ONE Thing / Frog** | One daily priority with an XP multiplier and an early-bird bonus | The ONE Thing, Eat That Frog, Make Time |
| **Main quests** | Big goals in a tree under one life goal, each with a "next step" | Grit, GTD |
| **Side quests** | One-off tasks, quick capture | GTD |
| **Urgent quests** | Deadline countdown, double XP if on time | Octalysis (light scarcity) |
| **Hidden quests and loot** | Random surprise bonuses | Hooked, Drive ("now-that" rewards) |
| **Dungeons** | Focus timer (25/5, 50/10, 60/10, 90). Leaving early fails the raid. Logs what distracted you. | Deep Work, Pomodoro, 5 AM Club, Indistractable |
| **Weekly boss** | A big task with an HP bar. Subtasks do damage. | SuperBetter (epic win), goal gradient |
| **Season Raid / Misogi** | One epic challenge per 12-week Season or year | The Comfort Crisis, 12 Week Year |
| **66-day Habit Journey** | Shows the Destruction → Installation → Integration phases | 5 AM Club, Lally 2010 |
| **Power-ups** | 2-minute boosts: water, breathing, a walk, music | SuperBetter, Breath |
| **Bad guys** | Named obstacles you "defeat," like the Phone or Procrastination | SuperBetter |
| **Streaks, Shields, Repair** | Never-miss-twice streaks that can be saved | Atomic Habits, Silverman & Barasch, Sharif & Shu |
| **Penalty quest** | A doable make-up task after a missed daily | Habitica lessons, Willpower Instinct |
| **Rest and Busy days** | Planned breaks that don't count as misses | Habitica study, Slow Productivity |
| **Titles and achievements** | Milestone badges with small bonuses | Octalysis, Duolingo milestones |
| **Ranks E → S** | Rank-up exams based on real consistency | Octalysis (Accomplishment) |
| **Shop** | Real-life rewards priced in Gold, with honesty rules | Milkman (temptation bundling), Dopamine Nation |
| **Cookie Jar** | A vault of past wins to reread on bad days | Can't Hurt Me |
| **Evening review** | What went well, what didn't, and what to improve | Stoics, Five Minute Journal |
| **Weekly System Report** | XP, 85% score, strongest and weakest stat, a heatmap | 12 Week Year, GTD, Compound Effect |
| **Fresh Start events** | Comeback bonuses on weekly, monthly and birthday landmarks | Dai, Milkman & Riis |
| **Allies / Moai** (later) | A small friend group, shared quests, check-ins | Ikigai, SuperBetter, SDT relatedness |
| **Hard Mode** (opt-in) | Harsher penalties and Gold stakes for people who want them | Goggins, Indistractable (price pacts) |

---

## 7. Proposed stats

This list is updated from the first plan using the research. It still needs your approval.

| Stat | Covers | Example quests | Based on |
|---|---|---|---|
| **STR** Strength | Training, cardio, mobility | Workout, 30-minute walk, zone 2 run, stretching | Outlive, WHO |
| **VIT** Vitality | Sleep, food, water, recovery | 7+ hours of sleep, bedtime on time, vegetables, water, no junk | AASM, Food Rules, Ikigai |
| **INT** Intelligence | Learning and studying | Active recall session, practice problems, reading, a course | Make It Stick, Peak, Ultralearning |
| **FOC** Focus | Deep work, avoiding distraction | Dungeon sessions, phone-free hours, shutdown ritual | Deep Work, Indistractable, Dopamine Nation |
| **SPR** Spirit | Mind, purpose, reflection | Meditation, gratitude, journaling, evening review, time in nature | Ikigai, Stoics, Happiness Advantage, Covey |
| **SOC** Social | Relationships, communication | Call family, help someone, meet friends | Ikigai (moai), Blue Zones, SDT |
| **DIS** Discipline | Consistency itself | Grows automatically from streaks, the 85% weekly score and finished dailies | Atomic Habits, 12 Week Year |

---

## 8. Open questions for you

From our first talk:
1. **Platform:** a web app that works on phone and laptop and installs to your home screen? *(Recommended)*
2. **Life areas:** which of the 7 stats above do you want? Should any be added or removed?
3. **Strictness:** Normal mode with forgiving streaks and fair penalties, with Hard Mode as opt-in? *(Recommended)*
4. **Shop rewards:** what real treats should be in your shop?
5. **Solo or friends:** start solo and add Allies later? *(Recommended)*
6. **Name:** keep "The System," or choose another name?

New questions from the research:

7. **Your Victory Hour:** what time do you usually sleep and wake? It decides your morning-routine time and bedtime quest.
8. **Your why (ikigai):** what's the main thing you're working toward right now, such as studies, ML skills, fitness or a career goal?
9. **Your current habits:** what do you already do daily that new habits can be anchored to (after waking, after class, after dinner)?
10. **Your biggest "bad guys":** what pulls you off track most, such as phone, short videos, games or sleeping late?

---

## 9. Sources

**Research and checked facts**
- Lally et al. (2010), habit formation: [BPS summary](https://bps.org.uk/research-digest/how-form-habit), [James Clear summary](https://jamesclear.com/new-habit), [UCL blog](https://blogs.ucl.ac.uk/bsh/2012/06/29)
- Gollwitzer & Sheeran (2006), implementation intentions: [NCI summary](https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions), [Konstanz](https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes)
- Kivetz, Urminsky & Zheng (2006), goal gradient: [Columbia](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal)
- Nunes & Drèze (2006), endowed progress: [paper PDF](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf)
- Dai, Milkman & Riis (2014), fresh start effect: [paper PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf); temptation bundling: [Wharton PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2017/07/TemptationBundling.pdf), [Wharton Knowledge](https://knowledge.wharton.upenn.edu/article/small-steps-that-make-a-big-impact-on-achieving-goals/)
- Silverman & Barasch (2023), broken streaks: [CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions), [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation), [UDaily](https://udel.edu/udaily/2024/march/power-of-streaks-motivation-jackie-silverman)
- Planning for slips / cheat days (Sharif): [Wharton podcast](https://knowledge.wharton.upenn.edu/podcast/ripple-effect/is-it-okay-to-have-a-cheat-day-marissa-sharif/)
- Overjustification and gamification: [arXiv case study](https://arxiv.org/pdf/2203.16175), [Frontiers 2024](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1286463/pdf), [AMA 2026](https://www.ama.org/2026/05/15/when-gamification-pays-off-and-when-it-doesnt-driving-engagement-without-losing-value/)
- Diefenbach & Müssig (2019), Habitica: [LMU repository](https://epub.ub.uni-muenchen.de/77668); Habitica background: [Wikipedia](https://Www.Wikipedia.org/wiki/Habitica), [G2 reviews](https://g2.com/products/habitica-habitica/reviews)
- Duolingo streaks: [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit), [Duolingo research](https://blog.duolingo.com/duolingo-streak-research/), [Lenny's Newsletter](https://www.lennysnewsletter.com/p/duolingo-streaks)
- Octalysis: [Yu-kai Chou](https://yukaichou.com/gamification-analysis/octalysis-complete-gamification-framework/), [white vs black hat](https://yukaichou.com/gamification-examples/white-hat-vs-black-hat-gamification/)
- WHO activity guidelines: [WHO fact sheet](https://www.who.int/europe/news-room/fact-sheets/item/physical-activity), [BJSM](https://bjsm.bmj.com/content/54/24/1451)
- AASM and SRS sleep (7+ hours): [AASM](https://aasm.org/aasm-and-srs-publish-new-sleep-duration-consensus-statement/), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/)
- Outlive exercise framework: [Peter Attia, exercising for longevity](https://peterattiamd.com/exercising-for-longevity/), [Centenarian Decathlon](https://peterattiamd.com/training-for-the-centenarian-decathlon/)

**Book summaries used for checking**
- The 5 AM Club: [Wikipedia](https://en.wikipedia.org/wiki/The_5am_Club), [ClickUp summary](https://clickup.com/blog/the-5am-club-summary/), [Readingraphics](https://readingraphics.com/book-summary-the-5-am-club/91680)
- Ikigai: [Penguin, 10 rules](https://penguin.com.au/articles/4109-10-rules-of-ikigai), [Shortform](https://www.shortform.com/blog/10-rules-of-ikigai/), [YourStory](https://yourstory.com/2018/12/ikigai-flow-longevity-japanese-teachings)
- SuperBetter: [Next Big Idea Club](https://nextbigideaclub.com/magazine/the-7-essential-insights-from-jane-mcgonigals-superbetter/1994/), [Child Mind Institute](https://childmind.org/blog/superbetter-the-game-designed-to-improve-your-mental-health/)
- Feel-Good Productivity: [Ali Abdaal](https://aliabdaal.com/feel-good-productivity), [MedSchoolInsiders summary](https://medschoolinsiders.com/study-strategies/feel-good-productivity-book-summary/)
- Level Up Your Life: [Art of Manliness podcast](https://www.artofmanliness.com/health-fitness/fitness/podcast-170-level-up-your-life/), [Wikipedia: Steve Kamb](https://en.wikipedia.org/wiki/Steve_Kamb)
- Recent book lists: [Next Big Idea Club, best productivity books of 2025](https://nextbigideaclub.com/magazine/12-best-productivity-books-2025/58209/), [Fast Company 2025](https://www.fastcompany.com/91379821/6-books-productivity-2025)

**From my own knowledge (not re-checked this session)**
The rest of the book summaries come from my general knowledge of these books: Atomic Habits, The Power of Habit, Tiny Habits, Good Habits Bad Habits, How to Change, The Willpower Instinct, Mindset, Grit, Indistractable, Hooked, Can't Hurt Me, Discipline Equals Freedom, The Compound Effect, The 7 Habits, Deep Work, Slow Productivity, Digital Minimalism, GTD, Eat That Frog, The ONE Thing, Essentialism, Make Time, Four Thousand Weeks, The 12 Week Year, Dopamine Nation, Stolen Focus, The Miracle Morning, Man's Search for Meaning, Drive, Flow, Meditations, The Obstacle Is the Way, Peak, Make It Stick, Ultralearning, So Good They Can't Ignore You, Why We Sleep, Spark, The Blue Zones, Breath, The Comfort Crisis, Burn, Food Rules, The Happiness Advantage, Feeling Good, The Bullet Journal Method, Reality Is Broken and Actionable Gamification. The critiques in section 4 (Guzey on *Why We Sleep*, Newman on Blue Zones, the 2016 ego-depletion replication, Marc Winn's ikigai diagram) are also from my knowledge, so check them before quoting them anywhere.
