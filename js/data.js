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
  { id: '90', focus: 90, rest: 20, name: 'Raid', about: '90 / 20' },
];

export const LEAVE_REASONS = ['Phone', 'Got tired', 'Interrupted', 'Lost interest', 'Other'];

export const LOOT = [
  { name: 'Small gold pouch', min: 10, max: 20 },
  { name: 'Gold pouch', min: 20, max: 30 },
  { name: 'Heavy gold pouch', min: 30, max: 45 },
];

export const REVIEW_PROMPTS = [
  { id: 'good', q: 'What went well today?' },
  { id: 'bad', q: "What didn't go well?" },
  { id: 'next', q: 'What will you do better tomorrow?' },
];
