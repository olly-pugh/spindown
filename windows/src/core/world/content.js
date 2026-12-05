// Everything there is to unlock and earn in Spindown World: rider tiers, kit, bikes, power-ups,
// achievements and challenges. Plain data so it can be tested and shown in menus.

/** Bot rider tiers by sustainable power-to-weight (W/kg at roughly FTP). */
export const TIERS = [
  { id: 'rookie', name: 'Rookie', short: 'R', color: '#9aa4ad', wkg: [1.6, 2.2] },
  { id: 'club', name: 'Club', short: 'C', color: '#34c759', wkg: [2.2, 2.8] },
  { id: 'sportive', name: 'Sportive', short: 'S', color: '#0a84ff', wkg: [2.8, 3.4] },
  { id: 'racer', name: 'Racer', short: 'Ra', color: '#ff9f0a', wkg: [3.4, 4.1] },
  { id: 'elite', name: 'Elite', short: 'E', color: '#ff453a', wkg: [4.1, 4.9] },
  { id: 'pro', name: 'Pro', short: 'P', color: '#bf5af2', wkg: [4.9, 5.8] },
];

export function tierFor(wkg) {
  for (let i = TIERS.length - 1; i >= 0; i--) if (wkg >= TIERS[i].wkg[0]) return TIERS[i];
  return TIERS[0];
}

/**
 * Jerseys: body, sleeves and accent colours, plus a pattern drawn by the rider model
 * (plain | band | stripes | hoops | sash | dots | halves).
 */
export const JERSEYS = [
  { id: 'classic', name: 'Spindown Classic', level: 1, body: '#1d7f46', sleeve: '#145a32', accent: '#ffffff', pattern: 'band' },
  { id: 'white-rose', name: 'White Rose', level: 2, body: '#f4f4f0', sleeve: '#1f3c88', accent: '#f5c400', pattern: 'band' },
  { id: 'minster', name: 'Minster Stone', level: 3, body: '#d8c7a0', sleeve: '#6e5b3a', accent: '#3b2f1c', pattern: 'hoops' },
  { id: 'dales', name: 'Dales Green', level: 4, body: '#4f7d3a', sleeve: '#2f4d22', accent: '#e9dfc4', pattern: 'sash' },
  { id: 'pillar-box', name: 'Pillar Box', level: 6, body: '#d0021b', sleeve: '#111111', accent: '#ffd400', pattern: 'band' },
  { id: 'tea-time', name: 'Tea Time', level: 8, body: '#8a5a2b', sleeve: '#f1e6d2', accent: '#ffffff', pattern: 'halves' },
  { id: 'racing-green', name: 'Racing Green', level: 10, body: '#00422b', sleeve: '#00422b', accent: '#c9a227', pattern: 'stripes' },
  { id: 'climber', name: 'Climber Spots', level: 12, body: '#ffffff', sleeve: '#ffffff', accent: '#e10600', pattern: 'dots' },
  { id: 'heather', name: 'Moorland Heather', level: 14, body: '#7b4b94', sleeve: '#4a2d5a', accent: '#c7b8d6', pattern: 'hoops' },
  { id: 'midnight', name: 'Midnight', level: 17, body: '#0d1b2a', sleeve: '#0d1b2a', accent: '#5bc0eb', pattern: 'stripes' },
  { id: 'sunset', name: 'Sunset Fade', level: 20, body: '#ff7b25', sleeve: '#c81d77', accent: '#ffd23f', pattern: 'halves' },
  { id: 'laurel', name: 'Laurel (race winner)', level: 1, achievement: 'race-win', body: '#f7f3e3', sleeve: '#1d5c2e', accent: '#d4af37', pattern: 'sash' },
  { id: 'gold', name: 'Gold Standard', level: 30, body: '#d4af37', sleeve: '#8c6d1f', accent: '#111111', pattern: 'band' },
];

export const HELMETS = [
  { id: 'basic', name: 'Road Lid', level: 1, color: '#f2f2f2', aero: 1.0 },
  { id: 'black', name: 'Stealth', level: 2, color: '#1c1c1e', aero: 1.0 },
  { id: 'red', name: 'Post Box', level: 5, color: '#d0021b', aero: 1.0 },
  { id: 'aero', name: 'Aero Shell', level: 9, color: '#ffd400', aero: 0.98 },
  { id: 'green', name: 'Racing Green', level: 13, color: '#00422b', aero: 0.98 },
  { id: 'gold', name: 'Gold Aero', level: 25, color: '#d4af37', aero: 0.97 },
];

/**
 * Bikes. mass in kg; cda and crr are multipliers on the rider default. Each bike has a perk that changes how
 * power-ups work or gives one at the start of a race.
 */
export const BIKES = [
  { id: 'tourer', name: 'Steel Tourer', level: 1, color: '#2b5f8a', mass: 10.5, cda: 1.03, crr: 1.05, cobbles: 0.75,
    perk: { id: 'pannier', name: 'Panniers', text: 'Carry two power-ups at once. Smoother on cobbles.' } },
  { id: 'sportive', name: 'Dales Sportive', level: 3, color: '#b03a2e', mass: 8.6, cda: 1.0, crr: 1.0,
    perk: { id: 'longlife', name: 'Long Haul', text: 'Power-ups last 30% longer.' } },
  { id: 'climber', name: 'Fell Climber', level: 7, color: '#e8e8e8', mass: 6.9, cda: 1.0, crr: 1.0,
    perk: { id: 'start-hillhopper', name: 'Mountain Goat', text: 'Start every race with a Hill Hopper.' } },
  { id: 'aero', name: 'Ouse Aero', level: 11, color: '#111111', mass: 7.9, cda: 0.93, crr: 1.0,
    perk: { id: 'draft', name: 'Wheel Sucker', text: 'Drafting saves 15% more.' } },
  { id: 'gravel', name: 'Moor Gravel', level: 15, color: '#6b8e23', mass: 9.1, cda: 1.02, crr: 1.0, cobbles: 0.55,
    perk: { id: 'magnet', name: 'Magnet', text: 'Collect power-ups from further across the road.' } },
  { id: 'sprinter', name: 'Minster Sprinter', level: 19, color: '#d0021b', mass: 7.4, cda: 0.95, crr: 0.98,
    perk: { id: 'start-brew', name: 'Fast Start', text: 'Start every race with a Builder\'s Brew.' } },
  { id: 'gold', name: 'Gold Edition', level: 28, color: '#d4af37', mass: 6.8, cda: 0.92, crr: 0.97,
    perk: { id: 'lucky', name: 'Lucky', text: 'Rarer power-ups turn up more often.' } },
];

export const WHEELS = [
  { id: 'training', name: 'Training Alloy', level: 1, mass: 1.95, cda: 1.0, depth: 0.02 },
  { id: 'climbing', name: 'Light Climbing', level: 5, mass: 1.35, cda: 1.0, depth: 0.025 },
  { id: 'deep45', name: 'Deep 45', level: 8, mass: 1.55, cda: 0.975, depth: 0.045 },
  { id: 'deep65', name: 'Deep 65', level: 16, mass: 1.7, cda: 0.96, depth: 0.065 },
  { id: 'gold', name: 'Gold Deep 55', level: 26, mass: 1.4, cda: 0.965, depth: 0.055 },
];

export const ITEMS = { jersey: JERSEYS, helmet: HELMETS, bike: BIKES, wheels: WHEELS };

/** Power-ups picked up on the road. effect multipliers apply to physics while active. */
export const POWERUPS = [
  { id: 'tailwind', name: 'Tailwind', icon: '🍃', color: '#7fdbff', duration: 20, effect: { cda: 0.72 }, rarity: 1,
    text: 'A gust at your back: 28% less drag for 20 s.' },
  { id: 'hillhopper', name: 'Hill Hopper', icon: '🪶', color: '#ffffff', duration: 20, effect: { mass: -8 }, rarity: 1,
    text: '8 kg lighter for 20 s. Best on a climb.' },
  { id: 'slipstream', name: 'Slipstream', icon: '🌀', color: '#b18cff', duration: 30, effect: { draft: 1.5 }, rarity: 1,
    text: 'Drafting saves 50% more for 30 s.' },
  { id: 'brew', name: "Builder's Brew", icon: '☕', color: '#c8833a', duration: 12, effect: { power: 1.1 }, rarity: 2,
    text: 'A proper cuppa: 10% more power for 12 s.' },
  { id: 'umbrella', name: 'Brolly', icon: '☂️', color: '#ffd400', duration: 25, effect: { shield: true }, rarity: 2,
    text: 'Nobody can draft off you for 25 s.' },
];

/** Achievements. `xp` is awarded once. */
export const ACHIEVEMENTS = [
  { id: 'first-km', name: 'First Pedal', text: 'Ride your first kilometre.', xp: 50 },
  { id: 'ten-km', name: 'Getting Going', text: 'Ride 10 km in total.', xp: 100 },
  { id: 'hundred-km', name: 'Century', text: 'Ride 100 km in total.', xp: 400 },
  { id: 'thousand-km', name: 'Mile Muncher', text: 'Ride 1,000 km in total.', xp: 1500 },
  { id: 'hour', name: 'Power Hour', text: 'Ride for an hour in one go.', xp: 300 },
  { id: 'everest-lite', name: 'Fell Runner', text: 'Climb 1,000 m in total.', xp: 300 },
  { id: 'speed-50', name: 'Half Ton', text: 'Hit 50 km/h.', xp: 100 },
  { id: 'speed-65', name: 'Ton Up', text: 'Hit 65 km/h.', xp: 250 },
  { id: 'york-lap', name: 'Minster Tour', text: 'Ride a full lap of York.', xp: 150 },
  { id: 'dales-lap', name: 'Dales Explorer', text: 'Ride a full lap of the Dales.', xp: 200 },
  { id: 'lakes-lap', name: 'Honister and Newlands', text: 'Ride the whole Lake District loop, over Honister Pass and Newlands Hause.', xp: 400 },
  { id: 'race-finish', name: 'Race Day', text: 'Finish a race.', xp: 150 },
  { id: 'race-podium', name: 'Podium', text: 'Finish a race in the top three.', xp: 300 },
  { id: 'race-win', name: 'Winner', text: 'Win a race. Unlocks the Laurel jersey.', xp: 500 },
  { id: 'gold-zone', name: 'Speed Demon', text: 'Earn gold in a speed zone.', xp: 200 },
  { id: 'gold-kom', name: 'King of the Fell', text: 'Earn gold on a climb.', xp: 250 },
  { id: 'all-zones', name: 'Full House', text: 'Earn a medal in every zone on a route.', xp: 300 },
  { id: 'draft-5', name: 'Wheel Sucker', text: 'Spend 5 minutes drafting.', xp: 150 },
  { id: 'powerups-10', name: 'Collector', text: 'Use 10 power-ups.', xp: 150 },
  { id: 'pr', name: 'Personal Best', text: 'Set a new PR on a segment.', xp: 100 },
  { id: 'ghost', name: 'Ghost Buster', text: 'Beat your own ghost to the line.', xp: 200 },
  { id: 'overtake-50', name: 'Through the Field', text: 'Overtake 50 riders.', xp: 200 },
  { id: 'level-10', name: 'Regular', text: 'Reach level 10.', xp: 0 },
  { id: 'level-20', name: 'Veteran', text: 'Reach level 20.', xp: 0 },
  { id: 'level-30', name: 'Legend', text: 'Reach level 30.', xp: 0 },
  { id: 'early-bird', name: 'Early Bird', text: 'Ride before 7 am.', xp: 100 },
  { id: 'streak-3', name: 'Habit', text: 'Ride on three days in a row.', xp: 250 },
];

/**
 * Challenges: three are active at a time; finishing one replaces it. `metric` is what counts, `goal` how much.
 */
export const CHALLENGES = [
  { id: 'ride-10', name: 'Ride 10 km', metric: 'distance', goal: 10000, xp: 250 },
  { id: 'ride-25', name: 'Ride 25 km', metric: 'distance', goal: 25000, xp: 500 },
  { id: 'climb-150', name: 'Climb 150 m', metric: 'climb', goal: 150, xp: 250 },
  { id: 'climb-400', name: 'Climb 400 m', metric: 'climb', goal: 400, xp: 500 },
  { id: 'powerups-3', name: 'Use 3 power-ups', metric: 'powerupsUsed', goal: 3, xp: 200 },
  { id: 'draft-3', name: 'Draft for 3 minutes', metric: 'draftTime', goal: 180, xp: 200 },
  { id: 'medals-3', name: 'Win 3 zone medals', metric: 'medals', goal: 3, xp: 300 },
  { id: 'overtake-15', name: 'Overtake 15 riders', metric: 'overtakes', goal: 15, xp: 250 },
  { id: 'race-1', name: 'Finish a race', metric: 'races', goal: 1, xp: 400 },
  { id: 'time-30', name: 'Ride for 30 minutes', metric: 'time', goal: 1800, xp: 300 },
];

/** XP needed to reach level n (level 1 at 0 XP). Gentle at first: level 2 after about 20 km. */
export function xpForLevel(n) {
  if (n <= 1) return 0;
  return Math.round((500 * (n - 1) ** 1.45) / 10) * 10;
}

export const MAX_LEVEL = 30;

export function levelFor(xp) {
  let n = 1;
  while (n < MAX_LEVEL && xp >= xpForLevel(n + 1)) n++;
  return n;
}

/** XP rates while riding. */
export const XP_RATES = {
  perKm: 20,
  perMinute: 2,
  perMetreClimbed: 0.5,
  medal: { bronze: 25, silver: 50, gold: 100 },
  pr: 50,
  race: { finish: 150, place: [400, 250, 150] },
};

/**
 * The regulars: named riders who fill most of every ride and race. `tier` is where they ride in free ride;
 * in races the field is set around your level, but Og Pog is always the strongest rider there.
 */
export const REGULARS = [
  { name: 'Og Pog', tier: 'pro', mass: 70, fastest: true,
    quips: { passed: ['Og Pog lets you have that one.', 'Enjoy it. It will not happen again.'], passing: ['Og Pog. Coming through.', 'Pog pog pog pog pog!'] } },
  { name: 'Pootle', tier: 'rookie', mass: 74 },
  { name: 'Tashtotstical', tier: 'sportive', mass: 72 },
  { name: 'Eggy', tier: 'club', mass: 78 },
  { name: 'Moggis', tier: 'club', mass: 66 },
  { name: 'Bippy', tier: 'sportive', mass: 63 },
  { name: 'Wheezy', tier: 'rookie', mass: 84 },
  { name: 'Big Al', tier: 'racer', mass: 102 },
  { name: 'Ness Noss', tier: 'sportive', mass: 69 },
  { name: 'Grandma', tier: 'elite', mass: 61 },
  { name: 'The Big One', tier: 'club', mass: 118 },
  { name: 'Mark Lightfoot', tier: 'elite', mass: 60 },
  { name: 'Stone Thrower', tier: 'racer', mass: 81 },
  { name: 'Wot Worrit', tier: 'club', mass: 76 },
  { name: 'N**i Terry', tier: 'sportive', mass: 88 },
  { name: 'Bobby Davro', tier: 'club', mass: 80 },
  { name: 'Taggart', tier: 'racer', mass: 79 },
  { name: 'Magnum PI', tier: 'sportive', mass: 85 },
  { name: 'Barrel Rider', tier: 'club', mass: 116, build: 'broad',
    kit: regularKit('barrel', '#7b4a22', '#4e2d12', '#2a2522', 'hoops', '#3b2a1a', 'tourer', '#6b4423') },
  { name: 'Deev', tier: 'racer', mass: 71, kit: regularKit('deev', '#0f6e74', '#0a1f26', '#6ff2e8', 'stripes', '#0a1f26', 'aero', '#0f6e74') },
  { name: 'Roggus McPoggus', tier: 'elite', mass: 67, kit: regularKit('roggus', '#5b2a86', '#2d1446', '#9be34a', 'sash', '#9be34a', 'climber', '#5b2a86') },
  { name: 'Bobby', tier: 'rookie', mass: 79, kit: regularKit('bobby', '#7cc4f2', '#2c6aa0', '#ffffff', 'band', '#2c6aa0', 'sportive', '#2c6aa0') },
  { name: 'Big Bird', tier: 'sportive', mass: 99, build: 'tall',
    kit: regularKit('big-bird', '#ffd60a', '#f2b705', '#ff7a00', 'plain', '#ffd60a', 'gravel', '#ff8c00') },
  { name: 'Mimi', tier: 'sportive', mass: 56, body: 'f', kit: regularKit('mimi', '#f7a1c4', '#ffffff', '#c2185b', 'dots', '#ffffff', 'climber', '#f7a1c4') },
  { name: 'The Wheezhog', tier: 'rookie', mass: 94, kit: regularKit('wheezhog', '#c98b6b', '#6d4a3a', '#f3c6b0', 'halves', '#6d4a3a', 'tourer', '#5b3b2a') },
  // Mark Potts rides at exactly 450 W everywhere, uphill and down, races and free rides, leaving a trail of fire.
  { name: 'Mark Potts', tier: 'racer', mass: 82, power: 450, flames: true,
    quips: { passed: ['How? HOW? I\'m doing 450!'], passing: ['Four hundred and fifty watts. Always.', 'Mind the flames!', 'Is it hot in here or is it me?'] },
    kit: regularKit('potts', '#121212', '#c81d0e', '#ff8a00', 'halves', '#d0021b', 'sprinter', '#ff4500') },
];

/**
 * What the regulars say (the same `quips` as the characters: `passed` as you go past them, `passing` as they go
 * past you, `chat` while riding along with you). Og Pog and Mark Potts have their own above.
 */
const REGULAR_QUIPS = {
  'Pootle': { passed: ['No rush. I\'m pootling.', 'I\'ll see you at the café. Eventually.'], passing: ['Pootle power!', 'Just pootling past.'], chat: ['Lovely day for a pootle.'] },
  'Tashtotstical': { passed: ['Tash says you\'re cheating.', 'Not tashtastic, that.'], passing: ['Tash out, coming through!', 'Tashtotstically fast.'], chat: ['Grooming the tash on the move.'] },
  'Eggy': { passed: ['Eggy\'s just warming up.', 'Cracked. Completely cracked.'], passing: ['Egg-cellent pace, this.', 'Eggy on your left!'], chat: ['Who\'s for a fry-up after?'] },
  'Moggis': { passed: ['Moggis is having a cat nap.', 'Nine lives, one pair of legs.'], passing: ['Purr-fect line.', 'Moggis on the prowl!'], chat: ['Feeling quite feline today.'] },
  'Bippy': { passed: ['Bip bip! Off you go.', 'Bippy\'s on a recovery ride.'], passing: ['Bip bip, coming through!', 'Bippy\'s off!'], chat: ['Bip?'] },
  'Wheezy': { passed: ['*wheeze* Go on... *wheeze*', 'Just... need... a minute.'], passing: ['*wheeze* Still got it!', 'Wheezy\'s on form!'], chat: ['Is this a hill or am I dying?'] },
  'Big Al': { passed: ['Big Al lets the little ones go.', 'Al\'s saving it for the sprint.'], passing: ['Big Al. Big watts.', 'Make way for Big Al!'], chat: ['Big legs, big lunch.'] },
  'Ness Noss': { passed: ['Ness Noss says fair play.', 'Noss bad, noss bad at all.'], passing: ['Ness Noss on a mission!', 'Noss stopping me now!'], chat: ['Ness Noss, nice and steady.'] },
  'Grandma': { passed: ['Go on, love. I\'ll catch you up.', 'You\'ll want a jumper on for the descent.'], passing: ['Grandma coming through, dear!', 'Have you eaten? You look peaky.'], chat: ['I\'ve got a flapjack in my back pocket, love.', 'In my day we rode up here on a Raleigh.'] },
  'The Big One': { passed: ['The Big One is merely resting.', 'Gravity is not my friend.'], passing: ['The Big One cometh!', 'Downhill is my kingdom!'], chat: ['Momentum is a beautiful thing.'] },
  'Mark Lightfoot': { passed: ['Light of foot, heavy of heart.', 'Lightfoot takes the long view.'], passing: ['Light on the pedals!', 'Lightfoot, lightning feet.'], chat: ['Feather-light today.'] },
  'Stone Thrower': { passed: ['Not throwing stones. Honest.', 'Stone the crows, you\'re quick.'], passing: ['Stone Thrower, rolling on!', 'Rock solid, me.'], chat: ['Grand bit of slate round here.'] },
  'Wot Worrit': { passed: ['Wot? Worrit? Oh, it was you.', 'Wot worrit that just went past?'], passing: ['Wot worrit? It was me!', 'Worrit you wanted?'], chat: ['Wot\'s that fell called?'] },
  'N**i Terry': { passed: ['Terry\'s taking it easy today.', 'On you go, then.'], passing: ['Terry coming through!', 'Keep up!'], chat: ['Nice day for it.'] },
  'Bobby Davro': { passed: ['That was my impression of a slow cyclist.', 'Do you want to see my Bradley Wiggins?'], passing: ['Davro! Davro!', 'Here\'s my impression of a fast cyclist.'], chat: ['Have you heard the one about the bike and the fell?'] },
  'Taggart': { passed: ['There\'s been a murder. Of my legs.', 'Ye\'ll be hearing from me.'], passing: ['There\'s been a murder!', 'Taggart. On the case.'], chat: ['Something suspicious about this gradient.'] },
  'Magnum PI': { passed: ['The moustache needs a rest.', 'Not exactly Hawaii, is it?'], passing: ['Magnum, coming through.', 'I know what you\'re thinking.'], chat: ['Bit nippier than Honolulu.'] },
  'Barrel Rider': { passed: ['A barrel goes at its own pace.', 'Rolling, rolling, rolling.'], passing: ['Barrel coming through!', 'Watch me roll!'], chat: ['Round is a shape.'] },
  'Deev': { passed: ['Deev\'s on a rest day.', 'Fair play, Deev salutes you.'], passing: ['Deev deev deev!', 'Teal team, coming through!'], chat: ['Deev\'s got the legs today.'] },
  'Roggus McPoggus': { passed: ['A Poggus never panics.', 'Og Pog\'s cousin lets you through.'], passing: ['Roggus McPoggus! Pog!', 'Cousin of Og, coming through.'], chat: ['Have you seen Og Pog? Fast, isn\'t he.'] },
  'Bobby': { passed: ['Bobby\'s not bothered.', 'Go on, I\'m enjoying the view.'], passing: ['Bobby on your right!', 'Bobby dazzler!'], chat: ['Lovely bit of road, this.'] },
  'Big Bird': { passed: ['Big Bird is having a sit-down.', 'Can you tell me how to get to Keswick?'], passing: ['Big Bird, big strides!', 'Mind the feathers!'], chat: ['Tall bike, tall tales.'] },
  'Mimi': { passed: ['Mimi\'s saving herself for the climb.', 'Off you pop!'], passing: ['Mimi, coming through!', 'Pink and fast!'], chat: ['Isn\'t it gorgeous up here?'] },
  'The Wheezhog': { passed: ['*snuffle* Fair enough.', 'Wheezhog needs a mud bath.'], passing: ['Wheezhog charging!', '*snort* Coming through!'], chat: ['*contented snuffling*'] },
};
for (const r of REGULARS) if (!r.quips && REGULAR_QUIPS[r.name]) r.quips = REGULAR_QUIPS[r.name];

/** A regular's own kit (not in the Garage): jersey colours and pattern, helmet colour, a bike model in their colour. */
function regularKit(id, body, sleeve, accent, pattern, helmet, bike, bikeColour) {
  return {
    jersey: { id: `reg-${id}`, name: id, body, sleeve, accent, pattern },
    helmet: { id: `reg-${id}`, name: id, color: helmet, aero: 1 },
    bike: { ...BIKES.find((b) => b.id === bike), color: bikeColour },
  };
}

/**
 * Pacers: riders who hold exactly these watts all the way round, drawn as glowing ghosts in their own colour and
 * labelled with their power, for you to sit with. Cool colours for the easy ones, hot for the hard ones.
 */
export const PACERS = [
  { watts: 150, color: '#3ddc84' },
  { watts: 160, color: '#1fc8b4' },
  { watts: 170, color: '#3fd0ff' },
  { watts: 180, color: '#4a86ff' },
  { watts: 190, color: '#7d6bff' },
  { watts: 200, color: '#b45cff' },
  { watts: 210, color: '#ff5ce1' },
  { watts: 220, color: '#ff4d7d' },
  { watts: 230, color: '#ff5a2e' },
  { watts: 240, color: '#ff9f1c' },
  { watts: 250, color: '#ffe03a' },
];

export const BOT_FIRST = ['Alf', 'Bea', 'Cyril', 'Dot', 'Ernie', 'Flo', 'Gerald', 'Hattie', 'Ivor', 'Joan', 'Ken', 'Lil', 'Mavis', 'Norm',
  'Olive', 'Percy', 'Queenie', 'Reg', 'Sid', 'Thelma', 'Una', 'Vic', 'Winnie', 'Wilf', 'Yvonne', 'Arthur', 'Edith', 'Stan', 'Mabel', 'Bert',
  'Priya', 'Tomasz', 'Aisha', 'Kofi', 'Mei', 'Dev', 'Niamh', 'Rhys', 'Ewan', 'Sofia'];
export const BOT_LAST = ['Ackroyd', 'Bairstow', 'Cawthorne', 'Dawson', 'Ellerby', 'Fawcett', 'Gaunt', 'Holroyd', 'Illingworth', 'Jagger',
  'Kitching', 'Lister', 'Metcalfe', 'Nettleton', 'Oldroyd', 'Pickersgill', 'Rawnsley', 'Sowerby', 'Thackray', 'Umpleby', 'Varley', 'Waddington',
  'Wainwright', 'Yeadon', 'Booth', 'Hirst', 'Whiteley', 'Sutcliffe'];

/**
 * Characters: extra named riders who fill free rides (every one of them on the long Lake District loop), each in
 * kit of their own. They are not regulars, so they never fill a race grid. `quips` are what they say as you go
 * past them (`passed`) or they go past you (`passing`), shown in a speech bubble over their name.
 */
export const CHARACTERS = [
  character('Jonathan Day', 'sportive', 78, ['#f2a900', '#1b1b1b', '#ffffff', 'band', '#1b1b1b', 'sportive', '#f2a900'],
    ['Every dog has its day. Today was not mine.', 'Not my Day, this.'],
    ['Lovely Day for it!', 'Seize the Day!', 'It\'s Day time!']),
  character('Kelly Associates', 'club', 83, ['#1f3a5f', '#d9dde3', '#c9a227', 'stripes', '#1f3a5f', 'tourer', '#1f3a5f'],
    ['I\'ll have my associates call your associates.', 'This overtake has been noted for the quarterly review.'],
    ['Kelly Associates: moving forward, proactively.', 'Let\'s circle back. Oh wait, I\'m ahead.', 'Invoice to follow.']),
  character('Abraham Lincoln', 'sportive', 82, ['#1a1a1a', '#1a1a1a', '#b22234', 'band', '#1a1a1a', 'tourer', '#3c3b6e'],
    ['Four score and seven seconds ago, I was ahead of you.', 'A rider divided against himself cannot climb.'],
    ['With malice toward none: see you at the top!', 'Government of the peloton, by the peloton, for the peloton!'], { build: 'tall' }),
  character('Graham Sunnas', 'racer', 74, ['#ffcc00', '#ff6a00', '#ffffff', 'halves', '#ff6a00', 'aero', '#ff6a00'],
    ['Clouds over Sunnas today.', 'Graham Sunnas has been eclipsed.'],
    ['Sunnas out, guns out!', 'Here comes the Sunnas, do do do do.']),
  character('The Reverend', 'club', 80, ['#111111', '#111111', '#ffffff', 'band', '#111111', 'tourer', '#111111'],
    ['The last shall be first. Eventually.', 'Bless you, my child. Now slow down.'],
    ['Hallelujah! Downhill!', 'The Lord giveth watts.', 'Pray for your legs.']),
  character('The Accountant', 'club', 76, ['#6e7378', '#3b3f44', '#ffffff', 'stripes', '#3b3f44', 'sportive', '#3b3f44'],
    ['That overtake has been logged as a liability.', 'I\'ve done the sums. Your watts don\'t add up.'],
    ['Passed you. Tax deductible.', 'Balancing the books and the bike.', 'Your split is in the red.']),
  character('Cough Sod', 'rookie', 88, ['#8a9a5b', '#4b5320', '#e8e0c8', 'hoops', '#4b5320', 'tourer', '#4b5320'],
    ['*cough* ...you... *cough* ...sod!', '*cough cough* I was letting you by.'],
    ['*COUGH!* Sorry. Not sorry.', '*hack* On your right! *cough*']),
  character('Botty', 'sportive', 72, ['#ff8fab', '#c9184a', '#ffffff', 'dots', '#c9184a', 'climber', '#ff8fab'],
    ['My botty\'s gone numb.', 'Oi! Mind my botty!'],
    ['Botty out of the saddle!', 'Watch my botty go!']),
  character('Noooo', 'rookie', 70, ['#6a4c93', '#2d1e46', '#ffd400', 'sash', '#2d1e46', 'sportive', '#6a4c93'],
    ['Noooooooooo!', 'Nooo... no... NOOOO!'],
    ['Noooo... wait, yes!', 'Nooo way!']),
  character('Worm Tongue', 'sportive', 64, ['#3d3b30', '#14130f', '#7d8f2a', 'sash', '#14130f', 'climber', '#3d3b30'],
    ['Hssss... your legs are weak. It is only a matter of time.', 'Go on, master. Wormy will be right behind you. Always.'],
    ['Your saddle is too high, master... hsss.', 'Rest a while, master. Let Wormy go on ahead.']),
  character('Rory Stewart', 'sportive', 70, ['#5b6b3a', '#3c4a26', '#d8c89a', 'hoops', '#3c4a26', 'tourer', '#5b6b3a'],
    ['I would normally walk this.', 'Penrith and The Border will never let me hear the end of this.'],
    ['I walked across Cumbria once. This is much quicker.', 'Lovely bit of the county, this. Do keep up.']),
  character('Boris Johnson', 'rookie', 95, ['#1e4fa1', '#c8102e', '#ffffff', 'band', '#1e4fa1', 'tourer', '#1e4fa1'],
    ['Cripes! Overtaken by a whippersnapper!', 'Crikey. Whiff-whaff!'],
    ['Get Honister done!', 'Cripes, out of the way, chaps!'], { build: 'broad' }),
  character('Mint Cake Martin', 'racer', 68, ['#ffffff', '#4fb286', '#0b6e4f', 'band', '#4fb286', 'aero', '#4fb286'],
    ['Out of mint cake. All is lost.'], ['Kendal Mint Cake: pure sugar, no regrets!']),
  character('Herdwick Harry', 'club', 86, ['#9aa0a6', '#2b2b2b', '#e8e8e8', 'plain', '#2b2b2b', 'gravel', '#555555'],
    ['Baaa. Fair enough.'], ['Baaaa! Coming through!', 'Hefted to the road, me.']),
  character('Wainwright\'s Nephew', 'sportive', 71, ['#7c5c3b', '#4b3621', '#e9dcc5', 'hoops', '#4b3621', 'tourer', '#7c5c3b'],
    ['Uncle Alfred would have walked it.'], ['No such thing as bad weather, only unsuitable clothing!']),
  character('Sticky Toffee Sue', 'club', 66, ['#8b4513', '#d2a679', '#fff3e0', 'halves', '#8b4513', 'sportive', '#8b4513'], ['Pudding stop. Back in a bit.'], ['Custard power!'], { body: 'f' }),
  character('Kendal Ken', 'club', 80, ['#c1121f', '#fdf0d5', '#003049', 'stripes', '#003049', 'sportive', '#c1121f'], ['Steady, steady.'], ['Kendal Ken never stops for lunch.']),
  character('Two Pints Tarquin', 'rookie', 92, ['#b5651d', '#f5deb3', '#ffffff', 'band', '#f5deb3', 'tourer', '#b5651d'], ['Only had two, officer.'], ['Last orders! Out of my way!']),
  character('Drizzle Dave', 'club', 77, ['#5c6b73', '#253237', '#9db4c0', 'plain', '#253237', 'gravel', '#5c6b73'], ['It\'s not raining, it\'s just Lakeland mist.'], ['Spitting, that. Barely counts.']),
  character('Cumberland Sausage Steve', 'sportive', 90, ['#7f2a1d', '#c97b63', '#ffe8d6', 'hoops', '#7f2a1d', 'tourer', '#7f2a1d'], ['Coiled like a sausage, me.'], ['One long coil of power!']),
  character('Fell Pony Fiona', 'racer', 60, ['#2f2f2f', '#8c6d46', '#f1e3c6', 'sash', '#2f2f2f', 'climber', '#8c6d46'], ['Neigh bother.'], ['Giddy up!'], { body: 'f' }),
  character('Scafell Spike', 'elite', 62, ['#3a86ff', '#023e8a', '#ffffff', 'stripes', '#023e8a', 'climber', '#3a86ff'], ['I\'m saving myself for Scafell.'], ['Highest thing in England, me.']),
  character('Dry Stone Derek', 'club', 89, ['#8d8d8d', '#5a5a5a', '#d6d6d6', 'halves', '#5a5a5a', 'tourer', '#8d8d8d'], ['No mortar, no problem.'], ['Built like a wall. Moves like one too.']),
  character('Midge Bite Mandy', 'sportive', 59, ['#2d6a4f', '#081c15', '#b7e4c7', 'dots', '#081c15', 'sportive', '#2d6a4f'], ['Keep moving or the midges win!'], ['Can\'t stop! Midges!'], { body: 'f' }),
  character('Pencil Museum Pete', 'rookie', 73, ['#ffd60a', '#000000', '#ff8fa3', 'stripes', '#000000', 'tourer', '#ffd60a'], ['Not as sharp as I was.'], ['Sharper than I look!']),
  character('Hardknott Hilary', 'elite', 57, ['#d00000', '#370617', '#ffba08', 'sash', '#370617', 'climber', '#d00000'], ['Call this a hill?'], ['Thirty percent? Pah.'], { body: 'f' }),
  character('Tea Shop Terry', 'rookie', 84, ['#e9c46a', '#264653', '#ffffff', 'band', '#264653', 'tourer', '#e9c46a'], ['Is there a tea shop at the top?'], ['Scone emergency, coming through!']),
  character('Quarry Barry', 'racer', 85, ['#495057', '#212529', '#74c69d', 'hoops', '#212529', 'gravel', '#495057'], ['Slate expectations.'], ['Rock solid, me.']),
  character('Lycra Lionel', 'sportive', 79, ['#ff00a8', '#00e5ff', '#fff200', 'halves', '#00e5ff', 'aero', '#ff00a8'], ['Ooh, steady on.'], ['Feel the Lycra!']),
  character('Damp Socks Doreen', 'club', 67, ['#457b9d', '#1d3557', '#f1faee', 'dots', '#1d3557', 'sportive', '#457b9d'], ['Squelch. Squelch.'], ['Squelch, squelch, squelch!'], { body: 'f' }),
  character('Kissing Gate Keith', 'rookie', 81, ['#e76f51', '#264653', '#ffffff', 'band', '#264653', 'tourer', '#e76f51'], ['After you. I insist.'], ['Mwah!']),
  character('Cattle Grid Colin', 'club', 83, ['#6c757d', '#343a40', '#ffc300', 'stripes', '#343a40', 'gravel', '#6c757d'], ['Brrrrrrrr.'], ['Love a cattle grid!']),
  character('Soggy Bottom Simon', 'rookie', 87, ['#a3b18a', '#3a5a40', '#dad7cd', 'hoops', '#3a5a40', 'tourer', '#a3b18a'], ['No mudguards. Big mistake.'], ['Spray coming, sorry!']),
  character('Wild Swimmer Wendy', 'racer', 61, ['#00b4d8', '#03045e', '#caf0f8', 'sash', '#03045e', 'climber', '#00b4d8'], ['See you in Buttermere, it\'s bracing!'], ['Last one in the lake is a soggy flapjack!'], { body: 'f' }),
  character('Tupperware Trev', 'club', 82, ['#90e0ef', '#0077b6', '#ffffff', 'plain', '#0077b6', 'sportive', '#90e0ef'], ['Sandwich break.'], ['Packed lunch power!']),
  character('Gilet Gerald', 'sportive', 75, ['#f77f00', '#003049', '#fcbf49', 'band', '#003049', 'sportive', '#f77f00'], ['Gilet on, gilet off, gilet on...'], ['The gilet makes me faster.']),
  character('Flapjack Frank', 'club', 88, ['#bc6c25', '#606c38', '#fefae0', 'halves', '#606c38', 'tourer', '#bc6c25'], ['Crumbs everywhere.'], ['Oats! OATS!']),
  character('Cagoule Carol', 'rookie', 69, ['#ff006e', '#3a0ca3', '#ffbe0b', 'plain', '#3a0ca3', 'tourer', '#ff006e'], ['Rustle rustle.'], ['Rustle rustle rustle!'], { body: 'f' }),
  character('Saddle Sore Sid', 'rookie', 90, ['#9c6644', '#7f5539', '#ede0d4', 'stripes', '#7f5539', 'tourer', '#9c6644'], ['Ow.'], ['Standing up is easier!']),
  character('Sheepdog Shep', 'racer', 66, ['#000000', '#ffffff', '#000000', 'halves', '#ffffff', 'climber', '#000000'], ['Come by, come by...'], ['Rounding you up!']),
  character('Ordnance Survey Owen', 'sportive', 74, ['#f7d002', '#e1251b', '#ffffff', 'band', '#e1251b', 'gravel', '#f7d002'], ['According to the map, I\'m ahead.'], ['Contour lines very close together here!']),
  character('Rum Butter Rita', 'club', 64, ['#d4a373', '#7f4f24', '#faedcd', 'dots', '#7f4f24', 'sportive', '#d4a373'], ['A bit too much rum butter.'], ['Rum butter: race fuel!'], { body: 'f' }),
  character('Bonk Bonk Brian', 'club', 82, ['#4cc9f0', '#3a0ca3', '#f72585', 'sash', '#3a0ca3', 'sportive', '#4cc9f0'], ['I need a gel. Or three.'], ['Got my second wind. Or my third.']),
  character('Puncture Pauline', 'sportive', 60, ['#ffadad', '#9d0208', '#ffffff', 'stripes', '#9d0208', 'sportive', '#ffadad'], ['Is that hiss my tyre?'], ['Fresh tubes, fresh legs!'], { body: 'f' }),
];

function character(name, tier, mass, kit, passed, passing, extra = {}) {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return { name, tier, mass, kit: regularKit(`char-${id}`, ...kit), quips: { passed, passing }, character: true, ...extra };
}
