// Static game data: stats, tiers, ranks, starter quests, shop, titles.
// Numbers come from docs/psychology-and-design.md section 3.

export const STATS = [
  { id: 'STR', name: 'Strength', about: 'Training, cardio, mobility' },
  { id: 'VIT', name: 'Vitality', about: 'Sleep, food, water, recovery' },
  { id: 'INT', name: 'Intelligence', about: 'Learning and studying' },
  { id: 'FOC', name: 'Focus', about: 'Deep work, no distractions' },
  { id: 'SPR', name: 'Spirit', about: 'Mind, purpose, reflection' },
  { id: 'SOC', name: 'Social', about: 'People you care about' },
  { id: 'DIS', name: 'Discipline', about: 'Grows from consistency itself' },
];

export const TIERS = {
  tiny: { name: 'Tiny', xp: 5 },
  easy: { name: 'Easy', xp: 10 },
  normal: { name: 'Normal', xp: 20 },
  hard: { name: 'Hard', xp: 40 },
  epic: { name: 'Epic', xp: 80 },
};

export const SLOTS = [
  { id: 'morning', name: 'Morning' },
  { id: 'day', name: 'Day' },
  { id: 'evening', name: 'Evening' },
];

export const RANKS = [
  { id: 'E', name: 'Wanderer', level: 1, color: '#8A6A42', exam: null },
  { id: 'D', name: 'Scout', level: 10, color: '#4F9A35', exam: { len: 7, need: 6 } },
  { id: 'C', name: 'Tracker', level: 20, color: '#2E8FA8', exam: { len: 7, need: 6 } },
  { id: 'B', name: 'Ranger', level: 30, color: '#7B4FB0', exam: { len: 7, need: 6 } },
  { id: 'A', name: 'Warden', level: 45, color: '#D9661F', exam: { len: 7, need: 6 } },
  { id: 'S', name: 'Legend', level: 60, color: '#E0A81E', exam: { len: 14, need: 12 } },
];

export const RULES = {
  minShare: 0.3,        // minimum version earns 30% of full XP
  multCap: 2.5,         // all multipliers together
  softCap: 300,         // XP per day before extra XP is halved
  goldPerXp: 0.5,
  lootFull: 0.10,
  lootMin: 0.05,
  missGold: 10,         // Gold lost per missed daily
  missGoldMax: 50,
  restPerWeek: 2,
  dungeonDailyMax: 240, // minutes that count per day (Deep Work limit)
  dungeonBonus: 1.2,
  shieldMax: 3,
  comebackXp: 30,
};

// Streak multiplier steps (streak days -> multiplier)
export const STREAK_STEPS = [[100, 2.0], [30, 1.5], [7, 1.25], [3, 1.1]];

// Milestones that get a celebration
export const MILESTONES = [3, 7, 14, 21, 30, 45, 66, 100, 180, 365];

// Starter packs: research-based defaults (knowledge-base.md, section 7)
export const PACKS = [
  {
    id: 'student', name: 'Student', quests: [
      { name: 'Study session (45 min)', stat: 'INT', tier: 'normal', min: 'Open your notes and review one page', anchor: 'After lunch', slot: 'day', keystone: true },
      { name: 'Active recall: 20 flashcards', stat: 'INT', tier: 'easy', min: 'Do 5 flashcards', anchor: 'After my study session', slot: 'day' },
      { name: 'Read 10 pages', stat: 'INT', tier: 'easy', min: 'Read 1 page', anchor: 'After I get into bed', slot: 'evening' },
    ],
  },
  {
    id: 'fitness', name: 'Fitness', quests: [
      { name: 'Workout (30 min)', stat: 'STR', tier: 'normal', min: 'Do 10 push-ups', anchor: 'After I wake up and drink water', slot: 'morning', keystone: true },
      { name: 'Walk 30 minutes', stat: 'STR', tier: 'easy', min: 'Walk for 5 minutes', anchor: 'After dinner', slot: 'evening' },
      { name: 'Stretch 10 minutes', stat: 'STR', tier: 'easy', min: 'Stretch for 2 minutes', anchor: 'After I brush my teeth at night', slot: 'evening' },
    ],
  },
  {
    id: 'focus', name: 'Focus', quests: [
      { name: 'Deep work block (60 min)', stat: 'FOC', tier: 'hard', min: 'Work 10 minutes with my phone in another room', anchor: 'After breakfast', slot: 'morning', keystone: true },
      { name: 'Phone-free first hour', stat: 'FOC', tier: 'normal', min: 'Phone-free first 15 minutes', anchor: 'When I wake up', slot: 'morning' },
      { name: 'Shutdown ritual', stat: 'FOC', tier: 'easy', min: "Write tomorrow's top task", anchor: 'When I finish work for the day', slot: 'evening' },
    ],
  },
  {
    id: 'health', name: 'Health', quests: [
      { name: 'In bed by my bedtime', stat: 'VIT', tier: 'normal', min: 'Screens off 15 minutes before bed', anchor: 'When my bedtime alarm rings', slot: 'evening', keystone: true },
      { name: 'Drink 8 glasses of water', stat: 'VIT', tier: 'tiny', min: 'Drink 1 glass', anchor: 'After I wake up', slot: 'morning' },
      { name: 'Vegetables with two meals', stat: 'VIT', tier: 'easy', min: 'One serving of vegetables', anchor: 'When I plan my lunch', slot: 'day' },
    ],
  },
  {
    id: 'mind', name: 'Mind', quests: [
      { name: 'Meditate 10 minutes', stat: 'SPR', tier: 'easy', min: 'Take 3 slow breaths', anchor: 'After my morning water', slot: 'morning' },
      { name: 'Gratitude: 3 good things', stat: 'SPR', tier: 'tiny', min: 'Name 1 good thing', anchor: 'After I get into bed', slot: 'evening' },
      { name: 'Message someone I care about', stat: 'SOC', tier: 'easy', min: 'Send one kind message', anchor: 'After lunch', slot: 'day' },
    ],
  },
];

export const ANCHORS = [
  'After I wake up', 'After I brush my teeth', 'After breakfast', 'After lunch',
  'After class', 'After dinner', 'When I get home', 'After I get into bed',
];

export const SHOP_DEFAULTS = [
  { name: 'Favorite snack', price: 40, limit: 0 },
  { name: 'Watch one episode', price: 50, limit: 0 },
  { name: '1 hour of gaming', price: 120, limit: 3 },
  { name: '30 minutes of social media', price: 100, limit: 2 },
  { name: 'Movie night', price: 250, limit: 0 },
  { name: "Buy something I've wanted", price: 2000, limit: 0 },
];

// Titles: unlocked by engine checks (see engine.js checkTitles)
export const TITLES = [
  { id: 'awakened', name: 'Awakened', about: 'Finished setup' },
  { id: 'first-step', name: 'First Step', about: 'Completed your first quest' },
  { id: 'spark', name: 'Spark', about: 'Kept a 3-day streak' },
  { id: 'seven', name: 'Seven Days Strong', about: 'Kept a 7-day streak' },
  { id: 'fortnight', name: 'Fortnight Walker', about: 'Kept a 14-day streak' },
  { id: 'hard-part', name: 'Past the Hard Part', about: 'Kept a 22-day streak' },
  { id: 'iron-month', name: 'Iron Month', about: 'Kept a 30-day streak' },
  { id: 'installed', name: 'Habit Installed', about: 'Kept a 66-day streak' },
  { id: 'centurion', name: 'Centurion', about: 'Kept a 100-day streak' },
  { id: 'gate-diver', name: 'Gate Diver', about: 'Cleared your first Dungeon' },
  { id: 'deep-diver', name: 'Deep Diver', about: 'Spent 10 hours in Dungeons' },
  { id: 'comeback', name: 'The Return', about: 'Cleared a day after a broken streak' },
  { id: 'reflector', name: 'Reflector', about: 'Wrote 7 evening reviews' },
  { id: 'trekker', name: 'Trekker', about: 'Finished your first weekly trek' },
  { id: 'long-hauler', name: 'Long Hauler', about: 'Finished 8 weekly treks' },
  { id: 'globetrotter', name: 'Globetrotter', about: 'Explored 5 places on the world journey' },
  { id: 'summit', name: 'Top of the World', about: 'Explored Mount Everest' },
  { id: 'atlantis', name: 'Finder of Atlantis', about: 'Reached the end of the world journey' },
  { id: 'rank-D', name: 'D-Rank Player', about: 'Passed the D-rank exam' },
  { id: 'rank-C', name: 'C-Rank Player', about: 'Passed the C-rank exam' },
  { id: 'rank-B', name: 'B-Rank Player', about: 'Passed the B-rank exam' },
  { id: 'rank-A', name: 'A-Rank Player', about: 'Passed the A-rank exam' },
  { id: 'rank-S', name: 'S-Rank Player', about: 'Passed the S-rank exam' },
];

export const DUNGEON_PRESETS = [
  { id: '25', focus: 25, rest: 5, name: 'Light', about: 'Pomodoro' },
  { id: '50', focus: 50, rest: 10, name: 'Steady', about: '50 / 10' },
  { id: '60', focus: 60, rest: 10, name: 'Deep', about: '60 / 10' },
  { id: '90', focus: 90, rest: 20, name: 'Long', about: '90 / 20' },
];

export const LEAVE_REASONS = ['Phone', 'Got tired', 'Interrupted', 'Lost interest', 'Other'];

// Loot drops: rarer finds are worth more (weights add up to 100)
export const LOOT = [
  { name: 'Worn coin pouch', rarity: 'common', weight: 62, min: 10, max: 20 },
  { name: 'Ranger\'s purse', rarity: 'rare', weight: 26, min: 20, max: 35 },
  { name: 'Temple offering', rarity: 'epic', weight: 10, min: 40, max: 60 },
  { name: 'Lost king\'s hoard', rarity: 'legendary', weight: 2, min: 90, max: 130 },
];

export const REVIEW_PROMPTS = [
  { id: 'good', q: 'What went well today?' },
  { id: 'bad', q: "What didn't go well?" },
  { id: 'next', q: 'What will you do better tomorrow?' },
];

// How rare a find is (loot and the daily chest)
export const RARITY = {
  common: { name: 'Common', color: '#A9B6A2' },
  rare: { name: 'Rare', color: '#5FC8DC' },
  epic: { name: 'Epic', color: '#B79AF0' },
  legendary: { name: 'Legendary', color: '#E8B84A' },
};

// ---------- Unplug: back to real life (docs/real-life-research.md) ----------
// Numbers stay small so the app never becomes the thing it fights.
export const UNPLUG = {
  urgeXp: 5,          // choosing real life over a scroll
  urgeDaily: 5,       // surfed urges that earn XP each day
  pauseSec: 10,       // the pause before the choice (one sec study)
  checkinXp: 5,       // logging yesterday's screen time
  expXpPerMin: 1,     // offline expedition
  expBonus: 0.2,      // for reaching the target
  expMinMin: 5,       // shortest run that counts
  expDailyMax: 240,
  chestNeed: 3,       // real-life actions that open the daily chest
  appGoalMin: 10,     // minutes a day in The System itself
};

// What you can do instead of scrolling. Each idea grows a stat.
export const MENU_CATS = [
  { id: 'move', name: 'Move', stat: 'STR' },
  { id: 'people', name: 'People', stat: 'SOC' },
  { id: 'outside', name: 'Outside', stat: 'VIT' },
  { id: 'make', name: 'Make', stat: 'SPR' },
  { id: 'learn', name: 'Learn', stat: 'INT' },
  { id: 'calm', name: 'Calm', stat: 'SPR' },
];
export const MENU_IDEAS = [
  { name: 'Walk around the block', cat: 'move' },
  { name: '20 push-ups and squats', cat: 'move' },
  { name: 'Stretch for 10 minutes', cat: 'move' },
  { name: 'Go for a run or a ride', cat: 'move' },
  { name: 'Put on a song and dance', cat: 'move' },
  { name: 'Call a friend', cat: 'people' },
  { name: 'Talk to someone at home', cat: 'people' },
  { name: 'Text someone to meet up', cat: 'people' },
  { name: 'Help someone with something', cat: 'people' },
  { name: 'Step outside and look at the sky', cat: 'outside' },
  { name: 'Sit in a park or garden', cat: 'outside' },
  { name: 'Water the plants', cat: 'outside' },
  { name: 'Cook or bake something', cat: 'make' },
  { name: 'Draw, sketch or doodle', cat: 'make' },
  { name: 'Play an instrument', cat: 'make' },
  { name: 'Tidy one corner of my room', cat: 'make' },
  { name: 'Read a few pages of a book', cat: 'learn' },
  { name: 'Practise a skill for 15 minutes', cat: 'learn' },
  { name: 'Write in a journal', cat: 'calm' },
  { name: 'Make tea and sit with it', cat: 'calm' },
  { name: 'Lie down and rest my eyes', cat: 'calm' },
  { name: 'Take a shower', cat: 'calm' },
];
export const MENU_DEFAULTS = [0, 5, 9, 12, 16, 18, 19, 20];

// Why the urge came. Each need points to the kind of thing that helps.
export const URGE_NEEDS = [
  { id: 'bored', name: 'Bored', cats: ['make', 'move', 'learn'], line: 'Boredom is a signal to do something, not to watch something.' },
  { id: 'lonely', name: 'Lonely', cats: ['people'], line: 'A feed shows you people. A call lets you be with one.' },
  { id: 'tired', name: 'Tired', cats: ['calm', 'outside'], line: 'Scrolling feels like rest, but your brain keeps working. Real rest is closer.' },
  { id: 'stressed', name: 'Stressed', cats: ['move', 'outside', 'calm'], line: 'Give the stress somewhere to go. Move, breathe, step outside.' },
  { id: 'avoiding', name: 'Avoiding work', cats: [], line: 'Starting is the hard part. Ten minutes is enough to begin.' },
  { id: 'habit', name: 'Just habit', cats: ['move', 'outside', 'calm', 'people'], line: 'Your thumb opened the app before you decided. Now you decide.' },
];

// Daily real-life bounties: one from each group, the same for everyone that day
export const BOUNTIES = [
  // people
  { id: 'b-face', group: 'people', name: 'Talk face to face for 10 minutes, no phone in sight', stat: 'SOC', xp: 15 },
  { id: 'b-thank', group: 'people', name: 'Thank someone in person or with a call', stat: 'SOC', xp: 10 },
  { id: 'b-meal', group: 'people', name: 'Eat a meal with someone, phones away', stat: 'SOC', xp: 15 },
  { id: 'b-ask', group: 'people', name: 'Ask someone for help with something small', stat: 'SOC', xp: 10 },
  { id: 'b-offer', group: 'people', name: 'Help someone without being asked', stat: 'SOC', xp: 10 },
  { id: 'b-call', group: 'people', name: 'Call someone you have not talked to in a while', stat: 'SOC', xp: 15 },
  { id: 'b-plan', group: 'people', name: 'Make a real plan to meet a friend this week', stat: 'SOC', xp: 15 },
  // out in the world
  { id: 'b-out20', group: 'world', name: 'Spend 20 minutes outside', stat: 'VIT', xp: 15 },
  { id: 'b-new', group: 'world', name: 'Go somewhere you have never been, even a new street', stat: 'SPR', xp: 15 },
  { id: 'b-bare', group: 'world', name: 'Take a short walk without your phone', stat: 'STR', xp: 15 },
  { id: 'b-sky', group: 'world', name: 'Watch the sunrise or the sunset', stat: 'SPR', xp: 10 },
  { id: 'b-move', group: 'world', name: 'Move until you are a little out of breath', stat: 'STR', xp: 15 },
  { id: 'b-green', group: 'world', name: 'Find a tree, a park or water and stay a while', stat: 'VIT', xp: 15 },
  { id: 'b-errand', group: 'world', name: 'Walk to an errand instead of riding', stat: 'STR', xp: 10 },
  // phone habits
  { id: 'b-wake', group: 'phone', name: 'No phone for the first 30 minutes after waking', stat: 'FOC', xp: 15 },
  { id: 'b-bed', group: 'phone', name: 'Charge your phone outside the bedroom tonight', stat: 'VIT', xp: 15 },
  { id: 'b-gray', group: 'phone', name: 'Turn your screen to grayscale for the day', stat: 'FOC', xp: 10 },
  { id: 'b-notif', group: 'phone', name: 'Turn off notifications for one app that pulls you in', stat: 'FOC', xp: 10 },
  { id: 'b-move-app', group: 'phone', name: 'Move your most-scrolled app off the home screen', stat: 'FOC', xp: 10 },
  { id: 'b-wait', group: 'phone', name: 'Wait in a line or a queue without your phone', stat: 'SPR', xp: 10 },
  { id: 'b-paper', group: 'phone', name: 'Read on paper for 20 minutes', stat: 'INT', xp: 15 },
];
export const BOUNTY_GROUPS = ['people', 'world', 'phone'];

export const EXPEDITION_PRESETS = [
  { id: '15', min: 15, name: 'Short' },
  { id: '30', min: 30, name: 'Walk' },
  { id: '60', min: 60, name: 'Outing' },
  { id: '120', min: 120, name: 'Adventure' },
];
export const EXP_REPORTS = [
  { id: 'down', name: 'My phone stayed down', share: 1 },
  { id: 'peek', name: 'I checked it once or twice', share: 0.6 },
  { id: 'pulled', name: 'It pulled me back in', share: 0.2 },
];

// Time-boxed challenges. You may slip a few days and still pass.
export const CHALLENGE_RULES = [
  { id: 'one-app', name: 'Quit one app', about: 'Do not open the app that pulls you in most.', needsApp: true },
  { id: 'limit', name: 'Phone under my goal', about: 'Keep total screen time under your daily goal.' },
  { id: 'mornings', name: 'Phone-free mornings', about: 'No phone for the first hour after waking.' },
  { id: 'nights', name: 'Phone-free nights', about: 'No phone in bed. Charge it outside the bedroom.' },
];
export const CHALLENGE_LENGTHS = [
  { len: 14, need: 12, name: '14 days', about: 'In a 2025 trial, two weeks without mobile internet improved wellbeing and attention.' },
  { len: 30, need: 26, name: '30 days', about: 'Doctors who treat addiction often see cravings ease after about four weeks.' },
];
export const CHALLENGE_REWARD = { gold: 10, xp: 5 }; // for each day kept, paid when you finish
// One line of support for each day (dropout is the main reason these fail)
export const CHALLENGE_TIPS = [
  'Day 1. Expect the pull to be strong today. Each time you do something else instead, you practise a new default.',
  'Day 2. Notice when your hand reaches for the phone. Bored, lonely, tired? Name it.',
  'Day 3. The first days are the hardest. You are in them right now, and you are still here.',
  'Day 4. Fill the gap on purpose. Pick something from your real-life menu before the urge comes.',
  'Day 5. Tell one person what you are doing. Saying it out loud makes it easier to keep.',
  'Day 6. Slipped? It counts as one day, not the whole challenge. Pick it up again now.',
  'Day 7. One week. Look back: what did you do with the time you got back?',
  'Day 8. Old triggers still fire. Waiting, walking, lying in bed: plan for them.',
  'Day 9. Look at your free time. Where did the scrolling minutes go?',
  'Day 10. Make plans with someone. Real company beats any feed.',
  'Day 11. Boredom is where ideas start. Let yourself be bored for five minutes.',
  'Day 12. You are building a different default. It is quieter, and it is yours.',
  'Day 13. Decide now how you will use your phone after the challenge, on purpose.',
  'Day 14. Two weeks. Write down what changed, so you remember it.',
];
export const CHALLENGE_TIP_LATE = [
  'The habit is changing. Keep the gaps filled with things you like.',
  'If a craving returns, watch it rise and pass. You do not have to act on it.',
  'Who did you spend time with this week? Do it again.',
  'Pick one new place to go this week.',
];

// The daily chest: opened by real-life actions, once a day
export const CHEST = [
  { rarity: 'common', weight: 62, min: 20, max: 35 },
  { rarity: 'rare', weight: 26, min: 40, max: 60 },
  { rarity: 'epic', weight: 10, min: 80, max: 110, shield: true },
  { rarity: 'legendary', weight: 2, min: 150, max: 200, shield: true },
];

export const UNPLUG_TITLES = [
  { id: 'surfer', name: 'Urge Surfer', about: 'Chose real life over a scroll 10 times' },
  { id: 'wave-rider', name: 'Wave Rider', about: 'Chose real life over a scroll 50 times' },
  { id: 'offline', name: 'Gone Offline', about: 'Finished your first offline expedition' },
  { id: 'trailblazer', name: 'Trailblazer', about: 'Spent 10 hours offline on expeditions' },
  { id: 'unplugged', name: 'Unplugged', about: 'Finished a 14-day challenge' },
  { id: 'declutterer', name: 'Declutterer', about: 'Finished a 30-day challenge' },
  { id: 'bounty-hunter', name: 'Bounty Hunter', about: 'Finished 25 real-life bounties' },
];
TITLES.push(...UNPLUG_TITLES);

// ---------- The world journey ----------
// Stops open in order as you level up. Kinds keep fact and story apart:
// wonder = still standing, lost = real but gone, story = told for centuries.
// Trials count from the day you arrive (except streak, which is your current one).
export const PLACE_KINDS = {
  wonder: { name: 'Wonder of the world', color: '#E8B84A' },
  lost: { name: 'Lost to time', color: '#F2955A' },
  story: { name: 'Ancient story', color: '#B79AF0' },
};
const T = (k, n) => ({ k, n });
export const PLACES = [
  { id: 'stonehenge', name: 'Stonehenge', where: 'England', lat: 51.18, lon: -1.83, level: 1, kind: 'wonder',
    fact: 'Built in stages from about 3000 BC. The great stones line up with the sunrise on the longest day of the year.',
    trial: [T('quests', 5), T('urges', 1), T('reviews', 1)] },
  { id: 'knossos', name: 'Labyrinth of Knossos', where: 'Crete, Greece', lat: 35.3, lon: 25.16, level: 2, kind: 'story',
    fact: 'Myth says a maze here held the Minotaur. The palace is real, and its hundreds of rooms may have started the story.',
    trial: [T('quests', 5), T('dungeon', 25), T('bounties', 1)] },
  { id: 'troy', name: 'Troy', where: 'Turkey', lat: 39.96, lon: 26.24, level: 3, kind: 'story',
    fact: 'Poets sang of a ten-year siege and a wooden horse. The horse is a legend, but the ruins of a real city stand at Hisarlik.',
    trial: [T('quests', 10), T('bounties', 2), T('dungeon', 25)] },
  { id: 'olympus', name: 'Mount Olympus', where: 'Greece', lat: 40.09, lon: 22.36, level: 4, kind: 'story',
    fact: 'The Greeks placed their gods on its cloudy top. It is the highest mountain in Greece, at about 2,917 m.',
    trial: [T('quests', 10), T('offline', 20), T('urges', 2)] },
  { id: 'acropolis', name: 'Acropolis of Athens', where: 'Greece', lat: 37.97, lon: 23.73, level: 5, kind: 'wonder',
    fact: 'The Parthenon was built for Athena, goddess of wisdom, between 447 and 432 BC.',
    trial: [T('dungeon', 75), T('reviews', 2), T('spots', 1)] },
  { id: 'camelot', name: 'Camelot', where: 'Britain, place unknown', lat: 51.6, lon: -3.0, level: 6, kind: 'story',
    fact: 'The court of King Arthur. A French poet first named it in the 1100s, and nobody knows if it ever stood.',
    trial: [T('hang', 30), T('cleared', 2), T('reach', 2)] },
  { id: 'rome', name: 'Rome at its height', where: 'AD 117', lat: 41.89, lon: 12.49, level: 7, kind: 'lost',
    fact: 'Under Emperor Trajan the empire reached its largest size, from Britain to Mesopotamia. The Colosseum held around 50,000 people.',
    trial: [T('quests', 15), T('streak', 3), T('reach', 3)] },
  { id: 'pompeii', name: 'Pompeii', where: 'Italy, AD 79', lat: 40.75, lon: 14.49, level: 8, kind: 'lost',
    fact: 'Mount Vesuvius buried the city in ash. Streets, wall paintings and even loaves of bread survived underneath.',
    trial: [T('urges', 4), T('quests', 15), T('reviews', 3)] },
  { id: 'giza', name: 'Great Pyramid of Giza', where: 'Egypt', lat: 29.98, lon: 31.13, level: 10, kind: 'wonder',
    fact: 'About 2.3 million stone blocks, stacked around 2560 BC. It was the tallest building on Earth for some 3,800 years.',
    trial: [T('quests', 25), T('dungeon', 120), T('cleared', 4)] },
  { id: 'pharos', name: 'Lighthouse of Alexandria', where: 'Egypt, about 280 BC', lat: 31.21, lon: 29.89, level: 12, kind: 'lost',
    fact: 'More than 100 m tall, its fire guided ships for over a thousand years, until earthquakes brought it down.',
    trial: [T('reviews', 4), T('spots', 2), T('urges', 5)] },
  { id: 'iram', name: 'Iram of the Pillars', where: 'Lost in the Arabian desert', lat: 18.25, lon: 53.6, level: 13, kind: 'story',
    fact: 'The Quran speaks of Iram and its lofty pillars. Later tales say the city lies buried under the sands.',
    trial: [T('offline', 90), T('cleared', 4), T('dungeon', 120)] },
  { id: 'petra', name: 'Petra', where: 'Jordan', lat: 30.33, lon: 35.44, level: 14, kind: 'wonder',
    fact: 'The Nabataeans carved this city into rose-red cliffs more than 2,000 years ago.',
    trial: [T('quests', 30), T('spots', 3), T('streak', 5)] },
  { id: 'rhodes', name: 'Colossus of Rhodes', where: 'Greece, about 280 BC', lat: 36.45, lon: 28.23, level: 16, kind: 'lost',
    fact: 'A bronze statue of the sun god Helios, about 33 m tall. An earthquake toppled it after only 54 years.',
    trial: [T('active', 150), T('cleared', 5), T('offline', 120)] },
  { id: 'vicfalls', name: 'Victoria Falls', where: 'Zambia and Zimbabwe', lat: -17.92, lon: 25.86, level: 18, kind: 'wonder',
    fact: 'Its older name is Mosi-oa-Tunya, the smoke that thunders. It is about 1,700 m wide and 108 m high.',
    trial: [T('urges', 8), T('nature', 90), T('bounties', 6)] },
  { id: 'taj', name: 'Taj Mahal', where: 'India', lat: 27.18, lon: 78.04, level: 20, kind: 'wonder',
    fact: 'Shah Jahan built it in memory of his wife, Mumtaz Mahal. Work began around 1632 and took some 20 years.',
    trial: [T('hang', 120), T('streak', 7), T('reviews', 6)] },
  { id: 'lanka', name: 'The golden city of Lanka', where: 'Sri Lanka', lat: 7.3, lon: 80.6, level: 21, kind: 'story',
    fact: 'In the Ramayana, Lanka was the golden fortress of King Ravana, reached by a bridge built across the sea.',
    trial: [T('sides', 3), T('bounties', 7), T('quests', 40)] },
  { id: 'dwarka', name: 'Dwarka beneath the sea', where: 'Off Gujarat, India', lat: 22.24, lon: 68.6, level: 22, kind: 'story',
    fact: 'The Mahabharata tells how the sea swallowed Dwarka, the city of Krishna. Divers have found old stone blocks and anchors off this coast.',
    trial: [T('offline', 240), T('urges', 10), T('quests', 45)] },
  { id: 'babel', name: 'Tower of Babel', where: 'Babylon, Iraq', lat: 32.9, lon: 43.6, level: 23, kind: 'story',
    fact: 'Genesis tells of a tower meant to reach heaven. It may recall Etemenanki, a great stepped tower that stood in Babylon.',
    trial: [T('quests', 45), T('dungeon', 240), T('reach', 8)] },
  { id: 'babylon', name: 'Hanging Gardens of Babylon', where: 'Iraq', lat: 32.54, lon: 44.42, level: 24, kind: 'story',
    fact: 'Ancient writers described green terraces rising like a hill. No ruins have been found, and some think they stood in Nineveh.',
    trial: [T('bounties', 10), T('nature', 120), T('cleared', 8)] },
  { id: 'kathmandu', name: 'Kathmandu, once a lake', where: 'Nepal', lat: 27.7, lon: 85.32, level: 25, kind: 'story',
    fact: 'The Swayambhu Purana tells how Manjushri cut a gorge with his sword and drained a lake. Geologists agree that the valley was once under water.',
    trial: [T('stat:SPR', 15), T('spots', 4), T('urges', 12)] },
  { id: 'ararat', name: 'Noah\'s Ark on Ararat', where: 'After the Great Flood', lat: 39.7, lon: 44.3, level: 26, kind: 'story',
    fact: 'In Genesis, the Ark came to rest on the mountains of Ararat. Stories of a great flood were also told in Mesopotamia and in India.',
    trial: [T('streak', 10), T('offline', 300), T('hang', 180)] },
  { id: 'wall', name: 'Great Wall of China', where: 'China', lat: 40.43, lon: 116.57, level: 28, kind: 'wonder',
    fact: 'Built and rebuilt over some 2,000 years. All its known sections together measure about 21,000 km.',
    trial: [T('quests', 60), T('dungeon', 400), T('active', 300)] },
  { id: 'angkor', name: 'Angkor Wat', where: 'Cambodia', lat: 13.41, lon: 103.87, level: 30, kind: 'wonder',
    fact: 'Built in the early 1100s, it is the largest religious monument in the world. Its towers stand for the peaks of Mount Meru.',
    trial: [T('stat:SPR', 20), T('spots', 5), T('streak', 12)] },
  { id: 'ys', name: 'The drowned city of Ys', where: 'Brittany, France', lat: 48.1, lon: -4.6, level: 32, kind: 'story',
    fact: 'Breton legend tells of a city below sea level, kept dry by a great gate, until the night someone opened it.',
    trial: [T('offline', 360), T('urges', 16), T('quests', 70)] },
  { id: 'fuji', name: 'Mount Fuji', where: 'Japan', lat: 35.36, lon: 138.73, level: 33, kind: 'wonder',
    fact: 'The highest mountain in Japan at 3,776 m. It last erupted in 1707.',
    trial: [T('active', 400), T('offline', 420), T('bounties', 14)] },
  { id: 'penglai', name: 'Penglai, island of immortals', where: 'The eastern sea', lat: 35.0, lon: 123.6, level: 34, kind: 'story',
    fact: 'Chinese legend tells of an island where nobody grows old. The First Emperor sent ships to look for it.',
    trial: [T('stat:VIT', 25), T('reviews', 12), T('bounties', 15)] },
  { id: 'reef', name: 'Great Barrier Reef', where: 'Australia', lat: -18.29, lon: 147.7, level: 36, kind: 'wonder',
    fact: 'The largest coral reef system on Earth, about 2,300 km long, built by tiny coral animals.',
    trial: [T('nature', 240), T('quests', 80), T('cleared', 14)] },
  { id: 'moai', name: 'Moai of Rapa Nui', where: 'Easter Island, Chile', lat: -27.12, lon: -109.35, level: 39, kind: 'wonder',
    fact: 'The Rapa Nui people carved nearly 1,000 of these statues. Most stood with their backs to the sea, watching over the villages.',
    trial: [T('dungeon', 600), T('reviews', 14), T('streak', 14)] },
  { id: 'eldorado', name: 'El Dorado', where: 'Lake Guatavita, Colombia', lat: 4.98, lon: -73.78, level: 42, kind: 'story',
    fact: 'The story grew from a Muisca ceremony, where a new ruler covered in gold dust offered treasure to the lake.',
    trial: [T('bounties', 20), T('offline', 600), T('quests', 90)] },
  { id: 'machu', name: 'Machu Picchu', where: 'Peru', lat: -13.16, lon: -72.55, level: 45, kind: 'wonder',
    fact: 'An Inca estate built around 1450, high in the Andes at 2,430 m. Its finest walls were fitted without mortar.',
    trial: [T('active', 600), T('cleared', 20), T('offline', 700)] },
  { id: 'aztlan', name: 'Aztlán', where: 'Mexico, place unknown', lat: 22.4, lon: -105.4, level: 47, kind: 'story',
    fact: 'The Mexica told of an island home they left long before they founded their great capital. Nobody knows where it was.',
    trial: [T('acts', 5), T('quests', 100), T('streak', 18)] },
  { id: 'chichen', name: 'Chichén Itzá', where: 'Mexico', lat: 20.68, lon: -88.57, level: 48, kind: 'wonder',
    fact: 'Around each equinox, light and shadow form a serpent that seems to slide down the steps of El Castillo.',
    trial: [T('streak', 21), T('reviews', 18), T('urges', 30)] },
  { id: 'cibola', name: 'Seven Cities of Gold', where: 'New Mexico, United States', lat: 35.0, lon: -108.8, level: 50, kind: 'story',
    fact: 'Spanish explorers marched north in 1540, looking for seven golden cities. They found Zuni towns, and no gold.',
    trial: [T('bounties', 24), T('offline', 800), T('cleared', 22)] },
  { id: 'canyon', name: 'Grand Canyon', where: 'United States', lat: 36.05, lon: -112.14, level: 51, kind: 'wonder',
    fact: 'The Colorado River cut it over about five to six million years. It is more than 1,800 m deep at its deepest.',
    trial: [T('quests', 120), T('dungeon', 900), T('sides', 8)] },
  { id: 'aurora', name: 'Northern Lights', where: 'Iceland', lat: 64.26, lon: -21.13, level: 55, kind: 'wonder',
    fact: 'Particles from the Sun strike gases high in the air and make them glow green, pink and violet.',
    trial: [T('nature', 400), T('stat:SPR', 40), T('cleared', 25)] },
  { id: 'shambhala', name: 'Shambhala', where: 'Beyond the Himalaya, place unknown', lat: 32.5, lon: 84.0, level: 57, kind: 'story',
    fact: 'Tibetan Buddhist texts describe a hidden kingdom of peace, ringed by snow mountains.',
    trial: [T('stat:SPR', 50), T('urges', 40), T('reviews', 25)] },
  { id: 'everest', name: 'Mount Everest', where: 'Nepal and China', lat: 27.99, lon: 86.93, level: 60, kind: 'wonder',
    fact: 'The highest point on Earth at 8,849 m, called Sagarmatha in Nepal. Tenzing Norgay and Edmund Hillary first stood on top in 1953.',
    trial: [T('streak', 30), T('quests', 150), T('active', 900)] },
  { id: 'atlantis', name: 'Atlantis', where: 'Place unknown', lat: 31, lon: -30, level: 70, kind: 'story',
    fact: 'Plato wrote of a great island beyond the Pillars of Hercules that sank in a single day and night. Nobody has ever found it.',
    trial: [T('urges', 50), T('offline', 1500), T('streak', 45)] },
];
export const PLACE_REWARD = { gold: 40, step: 15 }; // Gold for a finished trial, more for each later stop
export const TASK_TEXT = {
  quests: n => `Complete ${n} quests`,
  urges: n => `Choose real life over scrolling ${n === 1 ? 'once' : `${n} times`}`,
  reviews: n => `Write ${n} evening review${n === 1 ? '' : 's'}`,
  bounties: n => `Finish ${n} real-life bounties`,
  dungeon: n => `Focus for ${n} minutes in dungeons`,
  offline: n => `Spend ${n} minutes offline on expeditions`,
  cleared: n => `Clear every quest on ${n} days`,
  streak: n => `Reach a ${n}-day streak`,
  active: n => `Be active for ${n} minutes`,
  nature: n => `Spend ${n} minutes in nature`,
  spots: n => `Add ${n} new place${n === 1 ? '' : 's'} to your own map`,
  sides: n => `Finish ${n} side quests`,
  hang: n => `Spend ${n} phone-free minutes with people`,
  reach: n => `Get in touch with your circle ${n} times`,
  acts: n => `Do ${n} acts of connection`,
};

// Weekly treks: real routes, one a week in turn. The distance is set from your
// own quests for the rest of the week, so clearing about 70% of them gets you there.
export const TREKS = [
  { id: 'sahara', name: 'Cross the Sahara', km: 4800, land: 'desert', color: '#E8B84A', about: 'The largest hot desert on Earth, about 4,800 km from the Atlantic to the Red Sea.' },
  { id: 'camino', name: 'Walk the Camino de Santiago', km: 780, land: 'hills', color: '#8FD16F', about: 'Pilgrims have walked the French Way to Santiago for over a thousand years.' },
  { id: 'nile', name: 'Follow the Nile', km: 6650, land: 'river', color: '#5FC8DC', about: 'From the heart of Africa to the Mediterranean, about 6,650 km of river.' },
  { id: 'basecamp', name: 'Trek to Everest Base Camp', km: 130, land: 'snow', color: '#DCE6EE', about: 'From Lukla to the foot of the highest mountain on Earth and back, about 130 km.' },
  { id: 'silkroad', name: 'Travel the Silk Road', km: 6400, land: 'desert', color: '#F2955A', about: 'Caravans carried silk, spices and ideas between China and the Mediterranean.' },
  { id: 'inca', name: 'Hike the Inca Trail', km: 43, land: 'hills', color: '#4FE0A0', about: 'Stone steps through cloud forest, ending at the Sun Gate above Machu Picchu.' },
  { id: 'amazon', name: 'Paddle the Amazon', km: 6400, land: 'river', color: '#3FA36E', about: 'The largest river on Earth by the water it carries, about 6,400 km long.' },
];
export const TREK = { share: 0.7, min: 60, gold: 50, goldPerRank: 25 };

// ---------- Explore: moving, nature and new places ----------
// Weekly goals follow the research in docs/real-life-research.md, sections 4 and 8.
export const EXPLORE = {
  active: 150,        // active minutes a week (WHO: 150 moderate, or 75 hard)
  nature: 120,        // minutes in nature a week
  strength: 2,        // strength days a week
  weekXp: 30, weekGold: 50, // for reaching the active or the nature goal
  dailyMin: 120,      // minutes a day that earn XP
  withXp: 5,          // moving with someone
  bestXp: 10,         // a personal best
  spotXp: 20, ringXp: 5, // a new place, more for each ring further out
  visitXp: 5,         // going back to a place, once a day
  spotDaily: 3,       // new places a day that earn the full XP
  sideXp: 30, sideGold: 20,
  maxSpots: 200,
  lateDays: 1,        // activities from yesterday still earn XP, older ones only go in the log
};
// Talk test (CDC). `count` turns minutes into active minutes: hard counts double.
// Easy movement counting half is our own rule, so every walk moves the bar.
export const EFFORTS = [
  { id: 'easy', name: 'Easy', about: 'I could sing', count: 0.5, xp: 0.4 },
  { id: 'moderate', name: 'Medium', about: 'I could talk, not sing', count: 1, xp: 0.6 },
  { id: 'hard', name: 'Hard', about: 'Only a few words', count: 2, xp: 0.9 },
];
export const MOVES = [
  { id: 'walk', name: 'Walk', did: 'walk', stat: 'STR', art: 'boot', dist: true, effort: 'moderate' },
  { id: 'run', name: 'Run', did: 'run', stat: 'STR', art: 'shoe', dist: true, effort: 'hard' },
  { id: 'ride', name: 'Bike ride', did: 'ride', stat: 'STR', art: 'bike', dist: true, effort: 'moderate' },
  { id: 'hike', name: 'Hike', did: 'hike', stat: 'STR', art: 'peak', dist: true, effort: 'moderate', nature: true },
  { id: 'gym', name: 'Gym', did: 'gym session', stat: 'STR', art: 'STR', effort: 'moderate', strength: true },
  { id: 'home', name: 'Home workout', did: 'home workout', stat: 'STR', art: 'house', effort: 'moderate', strength: true },
  { id: 'sport', name: 'Sport', did: 'game', stat: 'STR', art: 'ball', effort: 'hard' },
  { id: 'swim', name: 'Swim', did: 'swim', stat: 'STR', art: 'wave', dist: true, effort: 'moderate' },
  { id: 'dance', name: 'Dance', did: 'dance', stat: 'SPR', art: 'note', effort: 'moderate' },
  { id: 'yoga', name: 'Yoga or stretching', did: 'yoga session', stat: 'VIT', art: 'SPR', effort: 'easy' },
  { id: 'outside', name: 'Quiet time in nature', did: 'quiet time', stat: 'VIT', art: 'tree', effort: 'easy', nature: true, still: true },
];
// Real distances to measure your own kilometres against
export const DISTANCES = [
  { km: 5, name: 'your first 5 km' },
  { km: 21.1, name: 'a half marathon' },
  { km: 42.2, name: 'a full marathon' },
  { km: 135, name: "the length of the Hadrian's Wall Path" },
  { km: 446, name: 'the length of the Grand Canyon' },
  { km: 780, name: 'the Camino de Santiago' },
  { km: 6650, name: 'the length of the Nile' },
  { km: 40075, name: 'once around the Earth' },
];

// Places you find in your own life. They light up the explorer map.
export const SPOT_KINDS = [
  { id: 'park', name: 'Park or garden', stat: 'VIT', art: 'tree', land: 'forest', color: '#8FD16F' },
  { id: 'water', name: 'River, lake or sea', stat: 'SPR', art: 'wave', land: 'water', color: '#5FC8DC' },
  { id: 'hill', name: 'Hill or viewpoint', stat: 'STR', art: 'peak', land: 'hill', color: '#DCE6EE' },
  { id: 'temple', name: 'Temple or old site', stat: 'INT', art: 'temple', land: 'stone', color: '#F2955A' },
  { id: 'town', name: 'Street or market', stat: 'SPR', art: 'house', land: 'town', color: '#E8B84A' },
  { id: 'food', name: 'Café or food', stat: 'SOC', art: 'cup', land: 'town', color: '#E8B84A' },
  { id: 'learn', name: 'Library or museum', stat: 'INT', art: 'INT', land: 'town', color: '#F6ECD2' },
  { id: 'sport', name: 'Sport ground', stat: 'STR', art: 'ball', land: 'field', color: '#8FD16F' },
  { id: 'friend', name: "A friend's place", stat: 'SOC', art: 'VIT', land: 'town', color: '#F27368' },
];
export const DIRS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
// Rings around your camp. `at` is used when you pick a distance by hand.
export const RINGS = [
  { max: 1, name: 'Under 1 km', at: 0.6 },
  { max: 5, name: '1 to 5 km', at: 2.6 },
  { max: 20, name: '5 to 20 km', at: 10 },
  { max: 100, name: '20 to 100 km', at: 45 },
  { max: 1000, name: '100 to 1,000 km', at: 320 },
  { max: Infinity, name: 'Over 1,000 km', at: 3000 },
];

// Side quests: one from each group every week
export const SIDES = [
  // go somewhere
  { id: 's-lane', group: 'go', name: 'Take a street you have never walked', stat: 'SPR', spot: true },
  { id: 's-oldest', group: 'go', name: 'Find the oldest building near you', stat: 'INT', spot: true },
  { id: 's-view', group: 'go', name: 'Reach the highest spot you can walk to', stat: 'STR', spot: true },
  { id: 's-stop', group: 'go', name: 'Get off one stop early and walk the rest', stat: 'STR' },
  { id: 's-market', group: 'go', name: 'Visit a local market and buy something you have never tried', stat: 'SPR', spot: true },
  { id: 's-museum', group: 'go', name: 'Visit a museum, gallery or library', stat: 'INT', spot: true },
  { id: 's-heritage', group: 'go', name: 'Visit a temple or old site and notice three details', stat: 'INT', spot: true },
  { id: 's-lost', group: 'go', name: 'Walk 30 minutes with no destination and no map', stat: 'SPR' },
  // into nature
  { id: 's-sit', group: 'nature', name: 'Sit by water for 15 minutes, phone away', stat: 'SPR', spot: true },
  { id: 's-dawn', group: 'nature', name: 'Be outside when the sun comes up', stat: 'VIT' },
  { id: 's-awe', group: 'nature', name: 'Take a 15-minute awe walk: look for things that amaze you', stat: 'SPR' },
  { id: 's-stars', group: 'nature', name: 'Look at the night sky for 10 minutes', stat: 'SPR' },
  { id: 's-trees', group: 'nature', name: 'Find three kinds of trees and learn one name', stat: 'INT' },
  { id: 's-picnic', group: 'nature', name: 'Eat a meal outside', stat: 'VIT' },
  { id: 's-park', group: 'nature', name: 'Visit a park you have never been to', stat: 'VIT', spot: true },
  { id: 's-birds', group: 'nature', name: 'Sit still and count the birds you hear', stat: 'SPR' },
  // with people
  { id: 's-walk2', group: 'people', name: 'Take a walk with a friend or family', stat: 'SOC' },
  { id: 's-cook', group: 'people', name: 'Cook for someone, or with someone', stat: 'SOC' },
  { id: 's-game', group: 'people', name: 'Play a sport or a board game with people', stat: 'SOC' },
  { id: 's-elder', group: 'people', name: 'Ask an older person about their life at your age', stat: 'SOC' },
  { id: 's-event', group: 'people', name: 'Go to a free event near you', stat: 'SOC', spot: true },
  { id: 's-help', group: 'people', name: 'Give an hour of help to someone or somewhere', stat: 'SOC' },
  { id: 's-meet', group: 'people', name: 'Meet someone face to face you only text with', stat: 'SOC' },
  { id: 's-table', group: 'people', name: 'Have a meal where every phone stays off the table', stat: 'SOC' },
];
export const SIDE_GROUPS = [
  { id: 'go', name: 'Go somewhere' },
  { id: 'nature', name: 'Into nature' },
  { id: 'people', name: 'With people' },
];
TITLES.push(
  { id: 'moving', name: 'On the Move', about: 'Reached 150 active minutes in a week' },
  { id: 'green-hours', name: 'Green Hours', about: 'Spent 120 minutes in nature in a week' },
  { id: 'pathfinder', name: 'Pathfinder', about: 'Added 10 places to your own map' },
  { id: 'cartographer', name: 'Cartographer', about: 'Added 50 places to your own map' },
  { id: 'far-horizon', name: 'Far Horizon', about: 'Found a place more than 100 km from camp' },
  { id: 'marathoner', name: 'Marathon Legs', about: 'Moved 42.2 km under your own power' },
  { id: 'side-quester', name: 'Side Quester', about: 'Finished 10 side quests' },
);

// ---------- People: your circle, hangouts, the 5 days and friends ----------
// The research is in docs/real-life-research.md, sections 4 and 9.
export const PEOPLE = {
  max: 15,            // a small circle on purpose: about as many close friends as people keep up with
  week: 120,          // phone-free minutes with people a week (our own number)
  reachDaily: 3,      // people a day that earn XP
  hangXp: 1.2,        // XP for each phone-free minute together
  hangMinMin: 10,     // shortest hangout that counts
  hangDaily: 180,     // minutes a day that earn XP
  hangMax: 480,       // a clock left running stops counting here
  actXp: 15, fiveXp: 50, fiveGold: 80,
  cheerXp: 2, cheerDaily: 3,
  friends: 15,
  teamXp: 40, teamGold: 60, teamWeekly: 3,
};
// Ways to be in touch, from the lightest to the best
export const REACH = [
  { id: 'wrote', name: 'Wrote', did: 'You wrote', xp: 5 },
  { id: 'talked', name: 'Talked', did: 'You talked', xp: 10 },
  { id: 'met', name: 'Met', did: 'You met', xp: 15 },
];
export const RHYTHMS = [
  { days: 7, name: 'Every week' },
  { days: 14, name: 'Every two weeks' },
  { days: 30, name: 'Every month' },
  { days: 90, name: 'Every few months' },
];
export const LAST_SEEN = [
  { id: 'now', name: 'This week', ago: 3 },
  { id: 'month', name: 'This month', ago: 18 },
  { id: 'long', name: 'Longer ago', ago: 75 },
];
// Banners: cloth, dark cloth, trim
export const CLOTHS = [
  ['#8E2F2A', '#6A201E', '#E0B45A'], ['#1F5C66', '#154048', '#D8C594'], ['#3B5A2C', '#29411F', '#E0B45A'], ['#3E3A78', '#2A2756', '#C9D0D8'],
  ['#9A6420', '#714714', '#F6ECD2'], ['#6A2F5E', '#4A2042', '#E0B45A'], ['#34465A', '#233141', '#F2955A'], ['#54412E', '#3A2C1F', '#8FD16F'],
];
export const EMBLEMS = [
  ['SOC', 'Campfire'], ['cup', 'Cup'], ['note', 'Music'], ['ball', 'Football'], ['bike', 'Bike'], ['peak', 'Mountain'], ['wave', 'Wave'], ['tree', 'Tree'],
  ['INT', 'Scroll'], ['VIT', 'Heart'], ['FOC', 'Torch'], ['STR', 'Weight'], ['house', 'House'], ['temple', 'Temple'], ['shoe', 'Shoe'], ['SPR', 'Leaf'],
];
// First lines for a message, sent from the player's own messaging app
export const OPENERS = [
  'I thought of you today. How have you been?',
  'Are you free this week? I would love to catch up in person.',
  'Something reminded me of you and made me smile. How is life?',
  'Want to go for a walk soon? Phones in our pockets, just talking.',
  'I never said it properly: thank you for being there for me.',
  'How did the thing you told me about last time go?',
  'It has been too long. Tea or coffee, my treat?',
  'I am cooking this weekend. Come over?',
  'I could use your advice on something. Do you have ten minutes for a call?',
  'What is something good that happened to you lately?',
];
// One question to take along to a hangout
export const QUESTIONS = [
  'What did you love doing when you were ten?',
  'Which day of your life would you happily live again?',
  'Who taught you something you still use?',
  'What are you looking forward to right now?',
  'Which meal takes you straight back home?',
  'What have you changed your mind about in the last few years?',
  'If we could leave tomorrow, where would we go first?',
  'What is a small thing that made this week better?',
  'What are you proud of that nobody asks about?',
  'What would you do with one free day and no phone?',
  'Which story does your family tell about you?',
  'What is something you want to learn before you turn old?',
  'Which song do you know every word of?',
  'What scared you once and does not any more?',
  'What makes you feel at home somewhere?',
  'What was the best advice you ever ignored?',
  'Who do you miss, and what would you tell them?',
  'What do you think I am good at?',
  'Which place changed how you see things?',
  'What would you like us to still be doing in ten years?',
];
export const HANG_REPORTS = [
  { id: 'away', name: 'The phones stayed away', share: 1 },
  { id: 'few', name: 'They came out once or twice', share: 0.7 },
  { id: 'lot', name: 'They were out a lot', share: 0.3 },
];
// Five days, one small act a day: thank, offer, or ask
export const ACT_KINDS = [{ id: 'thank', name: 'Say thank you' }, { id: 'offer', name: 'Offer support' }, { id: 'ask', name: 'Ask for help' }];
export const ACTS = [
  { id: 'a-thank-old', kind: 'thank', name: 'Thank someone for something they did long ago' },
  { id: 'a-thank-daily', kind: 'thank', name: 'Thank someone whose work you usually walk past' },
  { id: 'a-thank-note', kind: 'thank', name: 'Write a short thank-you by hand and give it to someone' },
  { id: 'a-thank-family', kind: 'thank', name: 'Tell someone at home one thing you value about them' },
  { id: 'a-thank-teach', kind: 'thank', name: 'Tell a teacher or mentor what stayed with you' },
  { id: 'a-offer-listen', kind: 'offer', name: 'Ask someone how they really are, then just listen' },
  { id: 'a-offer-hand', kind: 'offer', name: 'Help someone with a task they have been putting off' },
  { id: 'a-offer-check', kind: 'offer', name: 'Check in on someone who is going through a lot' },
  { id: 'a-offer-share', kind: 'offer', name: 'Share your notes, a tool or a skill with someone' },
  { id: 'a-offer-food', kind: 'offer', name: 'Bring someone something to eat or drink' },
  { id: 'a-ask-advice', kind: 'ask', name: 'Ask someone for advice on something you are deciding' },
  { id: 'a-ask-show', kind: 'ask', name: 'Ask someone to show you something they are good at' },
  { id: 'a-ask-hand', kind: 'ask', name: 'Ask for a hand instead of struggling alone' },
  { id: 'a-ask-join', kind: 'ask', name: 'Ask someone to join you for a walk or a meal' },
  { id: 'a-ask-story', kind: 'ask', name: 'Ask an older person about a time in their life' },
];
// ---------- Friends (website, after sign-in) ----------
export const CHEERS = [
  { id: 'strong', name: 'Strong work', ic: 'STR' },
  { id: 'proud', name: 'Proud of you', ic: 'VIT' },
  { id: 'keep', name: 'Keep going', ic: 'flame' },
  { id: 'meet', name: "Let's meet soon", ic: 'SOC' },
];
// Shared goals for one week. Both players' own numbers add up.
export const TEAM_QUESTS = [
  { id: 'active', name: '300 active minutes', goal: 300, unit: 'min', art: 'shoe', about: 'Walks, runs, rides, sport' },
  { id: 'nature', name: '4 hours in nature', goal: 240, unit: 'min', art: 'tree', about: 'Parks, forests, rivers, hills' },
  { id: 'people', name: '4 hours with people, phones away', goal: 240, unit: 'min', art: 'SOC', about: 'Any hangouts, together or apart' },
  { id: 'quests', name: '40 quests', goal: 40, unit: 'quests', art: 'INT', about: 'Your daily quests, added up' },
];
export const PLAN_IDEAS = ['Go for a walk', 'Tea or coffee', 'Eat together', 'Play a sport', 'Explore somewhere new', 'Study together'];

TITLES.push(
  { id: 'fire-keeper', name: 'Keeper of the Fire', about: 'Finished your first phone-free hangout' },
  { id: 'good-company', name: 'Good Company', about: 'Spent 10 phone-free hours with people' },
  { id: 'connector', name: 'Connector', about: 'Finished the 5 days of connection' },
  { id: 'full-circle', name: 'Full Circle', about: 'Kept up with a circle of 5 or more people' },
  { id: 'side-by-side', name: 'Side by Side', about: 'Finished a team quest with a friend' },
);
