// Commentary: facts about the places on each course, shown in a line above the bottom of the World view now and
// then. Each stretch of road (named for the landmark you last passed) has several facts, plus general ones for the
// course; they are picked at random, never repeated within a ride, and the profile remembers the recent ones so the
// next ride brings different facts. Plain data and logic, so it is unit tested.

/** Facts by course: `areas` keyed by landmark name (the stretch after that landmark), and `general`. */
export const FACTS = {
  lakes: {
    areas: {
      Keswick: [
        'Keswick is called the home of the pencil: graphite found in Borrowdale in the 1500s made some of the first pencils.',
        'Keswick\'s market charter was granted by Edward I in 1276, and the market still fills the square on Saturdays.',
        'The Moot Hall in Keswick\'s market square was built in 1813, on the site of an older courthouse.',
        'Castlerigg Stone Circle, just east of Keswick, was set up around 3000 BC: one of the oldest stone circles in Britain.',
        'Robert Southey, Poet Laureate from 1813, lived at Greta Hall in Keswick for forty years.',
        'Canon Hardwicke Rawnsley, vicar of Crosthwaite in Keswick, was one of the three founders of the National Trust in 1895.',
      ],
      Portinscale: [
        'The River Derwent flows out of Derwentwater past Portinscale to Bassenthwaite Lake: the only lake in the Lakes with "Lake" in its name.',
        'Beatrix Potter spent summer holidays at Lingholm, just along this lane, and sketched the woods round Derwentwater.',
        'The Tale of Squirrel Nutkin is set on Derwentwater: Owl Island in the book is St Herbert\'s Island.',
      ],
      'Cat Bells': [
        'Cat Bells is only 451 m high, but it is one of the best-loved fell walks in the Lakes.',
        'In The Tale of Mrs. Tiggy-Winkle, the hedgehog washerwoman\'s little door is on the side of Cat Bells.',
        'Cat Bells is thought to take its name from "cat bields": a shelter of the wild cat.',
        'Brandelhow, on the shore below Cat Bells, was the National Trust\'s first property in the Lake District, bought in 1902.',
      ],
      Derwentwater: [
        'Derwentwater is about three miles long and a mile wide, and up to 22 m deep.',
        'St Herbert\'s Island is named after a 7th-century hermit who lived there, a friend of St Cuthbert.',
        'Every few summers a "floating island" of weed rises near Lodore, buoyed up by gas from rotting vegetation.',
        'Robert Southey\'s poem "The Cataract of Lodore" is about the falls on the far shore of Derwentwater.',
      ],
      Grange: [
        'Grange takes its name from a monastic grange: the monks of Furness Abbey farmed Borrowdale in the Middle Ages.',
        'Near Grange the valley squeezes into the Jaws of Borrowdale, between Castle Crag and King\'s How.',
        'The Bowder Stone, just up the road, is a boulder of around 2,000 tonnes balanced on one edge; a ladder takes you on top.',
      ],
      'Castle Crag': [
        'Castle Crag, at 290 m, is the only one of Wainwright\'s 214 fells under 1,000 feet.',
        'Millican Dalton, the self-styled "Professor of Adventure", spent his summers living in a cave on Castle Crag from the 1920s.',
        'The summit of Castle Crag is a war memorial to the men of Borrowdale, given to the National Trust in 1920.',
      ],
      Rosthwaite: [
        'Seathwaite, at the head of Borrowdale, is often called the wettest inhabited place in England, with over 3 m of rain a year.',
        'Borrowdale folk once built a wall to pen in the cuckoo and keep spring for ever, so the story goes. It flew over.',
        'Wordsworth wrote of the Borrowdale yews near Seathwaite as "those fraternal Four of Borrowdale".',
        'Borrowdale graphite, "wad", was so valuable that a 1752 Act of Parliament made stealing it a felony.',
      ],
      Seatoller: [
        'Honister Pass tops out at 356 m, with stretches as steep as 1 in 4 (25%).',
        'The road over Honister is part of the Fred Whitton Challenge, a 180 km Lakeland sportive with Hardknott and Wrynose too.',
      ],
      'Honister Pass': [
        'Honister Pass tops out at 356 m, with stretches as steep as 1 in 4 (25%).',
        'The Fred Whitton Challenge sportive climbs Honister, Newlands and Hardknott in one long day.',
      ],
      'Top of Honister': [
        'Honister Slate Mine is England\'s last working slate mine; green slate has been quarried here since the 18th century.',
        'The via ferrata at Honister follows the old miners\' route up the face of Fleetwith Pike.',
        'Quarrymen once ran sledges of slate down the fellside here by hand, walking them back up afterwards.',
      ],
      'Fleetwith Pike': [
        'The small white cross low on Fleetwith Pike marks where Fanny Mercer died in a fall in 1887.',
        'Alfred Wainwright\'s ashes were scattered on Haystacks, his favourite fell, beside Innominate Tarn.',
      ],
      Gatesgarth: [
        'Alfred Wainwright\'s ashes were scattered on Haystacks, above Gatesgarth, as he asked.',
        'Herdwick sheep are hefted: each flock knows its own patch of open fell and stays on it without fences.',
      ],
      Buttermere: [
        'Buttermere\'s name means "the lake by the dairy pastures".',
        'The path round Buttermere goes through a tunnel cut in the rock at Hassness.',
        'Buttermere and Crummock Water were once a single lake, split by debris washed down from the fells.',
        'Scale Force, near Buttermere, has the longest single drop of any waterfall in the Lake District, around 52 m.',
      ],
      'Buttermere village': [
        'Mary Robinson, the "Maid of Buttermere", daughter of the landlord of the Fish Inn, was famously deceived by a bigamist impostor in 1802.',
        'Buttermere village is tiny: two inns, a church, a farm or two, and a lot of walkers.',
      ],
      'Newlands Hause': [
        'Newlands Hause is 333 m high; Moss Force tumbles down the crags just beside the road.',
        'Goldscope mine in Newlands was worked for copper and lead by German miners brought over in the 1560s.',
      ],
      'Moss Force': [
        'Moss Force drains Buttermere Moss, high on Robinson; after heavy rain you can hear it long before you see it.',
      ],
      'Causey Pike': [
        'Causey Pike\'s knobbly summit ridge, at 637 m, is one of the most recognisable skylines from Keswick.',
        'Little Town, in the Newlands valley, is where Lucie lives in The Tale of Mrs. Tiggy-Winkle.',
      ],
      Stair: [
        'Little Town, just up the valley from Stair, is where Lucie lives in The Tale of Mrs. Tiggy-Winkle.',
        'The Newlands valley\'s mines were worked by the Company of Mines Royal from Elizabethan times.',
      ],
      'Little Braithwaite': [
        'Whinlatter Pass climbs west from Braithwaite into a forest planted by the Forestry Commission from 1919.',
      ],
      Skiddaw: [
        'Skiddaw, 931 m, is made of slate around 500 million years old, among the oldest rock in the Lake District.',
        'In Macaulay\'s poem "The Armada", the warning beacon blazes on Skiddaw to rouse the burghers of Carlisle.',
      ],
    },
    general: [
      'The Lake District became a UNESCO World Heritage Site in 2017.',
      'The Lake District National Park, created in 1951, is the largest national park in England.',
      'England\'s highest mountain, Scafell Pike (978 m), and its deepest lake, Wastwater (nearly 80 m), are both in the Lake District.',
      'Herdwick lambs are born black and turn grey as they get older.',
      'Beatrix Potter bred Herdwick sheep and left 14 farms and over 4,000 acres to the National Trust.',
      'Alfred Wainwright\'s seven Pictorial Guides describe 214 fells, now known as the Wainwrights.',
      'Kendal Mint Cake went up Everest with Hillary and Tenzing in 1953.',
      'Cumberland sausage comes in one long coil, not links, and has protected status.',
      'The Lakes are one of the last strongholds of the red squirrel in England.',
      'Ospreys returned to nest at Bassenthwaite Lake in 2001, the first in the Lake District for over 150 years.',
      'Only one lake in the Lake District has "Lake" in its name: Bassenthwaite Lake. The rest are meres, waters and tarns.',
      'Sticky toffee pudding was made famous in the 1970s by the Sharrow Bay hotel on Ullswater.',
    ],
  },
  york: {
    areas: {
      'York Minster': [
        'York Minster took about 250 years to build, from 1220 to 1472.',
        'The Minster\'s Great East Window is the largest expanse of medieval stained glass in Britain.',
        'Constantine the Great was proclaimed Roman emperor in York in AD 306; his statue stands by the Minster.',
      ],
      'Lendal Bridge': [
        'The Ouse floods so often that the King\'s Arms pub by Ouse Bridge marks the flood heights on its wall.',
      ],
    },
    general: [
      'York\'s city walls are the longest medieval town walls in England, about 3.4 km round.',
      'The Romans founded York as Eboracum in AD 71.',
      'The Vikings called York Jorvik; it was a Viking capital in the 9th and 10th centuries.',
      'The Shambles was a street of butchers; meat hooks still hang from some of its shopfronts.',
      'The KitKat was invented at Rowntree\'s in York in 1935.',
      'Clifford\'s Tower stands on a mound raised by William the Conqueror in 1068.',
      'The National Railway Museum in York is home to Mallard, the fastest steam locomotive: 126 mph in 1938.',
      'Guy Fawkes was born in York in 1570.',
      'Dick Turpin was hanged in York in 1739.',
      'York\'s narrow alleys are known as snickelways.',
    ],
  },
  dales: {
    areas: {
      'Malham Cove': [
        'Malham Cove\'s curved limestone cliff is about 80 m high.',
        'After Storm Desmond in December 2015, a waterfall poured over Malham Cove for the first time in living memory.',
        'Peregrine falcons nest on the face of Malham Cove.',
        'The limestone pavement on top of Malham Cove appears in Harry Potter and the Deathly Hallows.',
      ],
      'Malham Tarn': [
        'Malham Tarn sits at 377 m: a rare upland lake on limestone.',
        'Charles Kingsley stayed at Malham Tarn House, and the area helped inspire The Water-Babies.',
      ],
      'Gordale Scar': [
        'Gordale Scar\'s overhanging cliffs rise about 100 m above the beck.',
        'Janet\'s Foss, near Gordale, is named after Jennet, queen of the fairies, said to live behind the waterfall.',
      ],
    },
    general: [
      'The Pennine Way passes through Malham on its 268-mile route.',
      'Malham Cove was once a waterfall bigger than Niagara, fed by meltwater at the end of the last Ice Age.',
      'The Yorkshire Dales National Park was created in 1954.',
      'Dry-stone walls are built without mortar, the stones held by their own weight and careful fitting.',
    ],
  },
};

/** How long a fact stays up, and the gap from one appearing to the next (seconds). */
export const FACT_SHOW = 15;
export const FACT_EVERY = [60, 90];
const RECENT_MAX = 60;

/** The landmark you last passed at lap position `pos` (metres), or null. */
export function areaAt(route, pos) {
  const L = route.length;
  const p = ((pos % L) + L) % L;
  let best = null;
  for (const m of route.landmarks ?? []) if (m.at <= p && (!best || m.at >= best.at)) best = m;
  // Before the first landmark: still the last one of the lap before.
  if (!best && route.landmarks?.length) best = route.landmarks.reduce((a, b) => (b.at > a.at ? b : a));
  return best?.name ?? null;
}

/**
 * A fact for this world and stretch of road, avoiding the ids in `recent` (oldest first). Mostly about where you
 * are, sometimes general. Returns {id, text} or null if the world has no facts.
 */
export function pickFact(world, area, recent = [], random = Math.random) {
  const course = FACTS[world];
  if (!course) return null;
  const seen = new Set(recent);
  const local = (course.areas[area] ?? []).map((text, i) => ({ id: `${world}:${area}:${i}`, text }));
  const general = course.general.map((text, i) => ({ id: `${world}:*:${i}`, text }));
  const fresh = (list) => list.filter((f) => !seen.has(f.id) && !recent.some((id) => FACT_TEXT.get(id) === f.text));
  const freshLocal = fresh(local), freshGeneral = fresh(general);
  const pool = freshLocal.length && (random() < 0.75 || !freshGeneral.length) ? freshLocal : freshGeneral;
  if (pool.length) return pool[Math.floor(random() * pool.length)];
  // Everything has been seen lately: the one seen longest ago.
  const all = [...local, ...general];
  if (!all.length) return null;
  const age = (f) => recent.indexOf(f.id);
  return all.reduce((a, b) => (age(b) < age(a) ? b : a));
}

/** Fact id -> text, so the same fact listed under two stretches counts as seen under either. */
const FACT_TEXT = new Map();
for (const [world, course] of Object.entries(FACTS)) {
  for (const [area, list] of Object.entries(course.areas)) list.forEach((text, i) => FACT_TEXT.set(`${world}:${area}:${i}`, text));
  course.general.forEach((text, i) => FACT_TEXT.set(`${world}:*:${i}`, text));
}

/**
 * The commentary line for one ride: update(dt, area) every frame; `current` is the fact on show ({id, text,
 * age, until}) or null. The first fact comes after 20-40 s, then one every 60-90 s for FACT_SHOW seconds.
 * hold(s) keeps a new fact back for s seconds (while a landmark banner is up). Shown ids are added to
 * profile.factsSeen (most recent last), so the next ride prefers others.
 */
export class Commentary {
  constructor({ world, profile, random = Math.random }) {
    this.world = world;
    this.profile = profile;
    this.random = random;
    this.clock = 0;
    this.next = 20 + random() * 20;
    this.current = null;
  }

  hold(seconds) {
    if (!this.current) this.next = Math.max(this.next, this.clock + seconds);
  }

  update(dt, area) {
    this.clock += dt;
    if (this.current && this.clock >= this.current.until) this.current = null;
    if (this.current || this.clock < this.next) return this.current;
    const seen = (this.profile.factsSeen ??= []);
    const fact = pickFact(this.world, area, seen, this.random);
    this.next = this.clock + FACT_EVERY[0] + this.random() * (FACT_EVERY[1] - FACT_EVERY[0]);
    if (!fact) return null;
    const i = seen.indexOf(fact.id);
    if (i >= 0) seen.splice(i, 1);
    seen.push(fact.id);
    if (seen.length > RECENT_MAX) seen.splice(0, seen.length - RECENT_MAX);
    this.current = { ...fact, shownAt: this.clock, until: this.clock + FACT_SHOW };
    return this.current;
  }
}
