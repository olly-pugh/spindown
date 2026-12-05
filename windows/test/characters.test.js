// Characters, a full road on long courses, what they say as you pass, and the commentary line's facts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as P from '../src/core/world/progression.js';
import { CHARACTERS, REGULARS } from '../src/core/world/content.js';
import { makeLakes, makeYork } from '../src/core/world/worlds.js';
import { WorldSim, freeRideBotCount, raceFieldSize, RACE_PRESETS, QUIP_GAP, QUIP_COOLDOWN, BUBBLE } from '../src/core/world/sim.js';
import { FACTS, pickFact, Commentary, areaAt } from '../src/core/world/facts.js';

const lakesData = JSON.parse(fs.readFileSync(new URL('../src/renderer/game3d/data/lakes.json', import.meta.url), 'utf8'));
const yorkData = JSON.parse(fs.readFileSync(new URL('../src/renderer/game3d/data/york.json', import.meta.url), 'utf8'));

const NAMED = ['Jonathan Day', 'Kelly Associates', 'Abraham Lincoln', 'Graham Sunnas', 'The Reverend', 'The Accountant', 'Cough Sod',
  'Botty', 'Noooo', 'Worm Tongue', 'Rory Stewart', 'Boris Johnson'];

test('characters: the named twelve and 30+ more, each in their own kit with things to say', () => {
  const names = CHARACTERS.map((c) => c.name);
  for (const n of NAMED) assert.equal(names.filter((x) => x === n).length, 1, n);
  assert.ok(CHARACTERS.length >= NAMED.length + 30, `${CHARACTERS.length}`);
  assert.equal(new Set(names).size, names.length, 'no duplicate names');
  for (const n of names) assert.ok(!REGULARS.some((r) => r.name === n), `${n} is not also a regular`);
  const jerseys = CHARACTERS.map((c) => c.kit.jersey.id);
  assert.equal(new Set(jerseys).size, jerseys.length);
  for (const c of CHARACTERS) {
    assert.ok(c.quips.passed.length && c.quips.passing.length, c.name);
    assert.ok(['rookie', 'club', 'sportive', 'racer', 'elite', 'pro'].includes(c.tier), c.name);
  }
  // Characters never fill a race grid.
  for (const preset of RACE_PRESETS) assert.equal(raceFieldSize(preset), Math.max(preset.field, REGULARS.filter((x) => !x.power).length));
});

test('density: at least 50 riders on every course; the long Lakes loop full of them, every character among them', () => {
  const lakes = makeLakes(lakesData), york = makeYork(yorkData);
  assert.equal(freeRideBotCount(york.length), 50);
  assert.equal(freeRideBotCount(york.length, 'low'), 50);
  const n = freeRideBotCount(lakes.length);
  assert.ok(n >= 180 && n <= 230, `${n}`);
  assert.ok(freeRideBotCount(lakes.length, 'low') >= 130);
  const sim = new WorldSim({ route: lakes, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 9, botCount: n });
  const bots = sim.riders.filter((r) => !r.isPlayer && !r.pacer && !r.isGhost);
  assert.ok(bots.length >= n, `${bots.length}`);
  const names = new Set(bots.map((b) => b.name));
  for (const c of CHARACTERS) assert.ok(names.has(c.name), c.name);
  // Spread round the loop: no 2 km of road without someone, and company by the start.
  const L = lakes.length;
  const at = bots.map((b) => ((b.d % L) + L) % L).sort((a, b) => a - b);
  let gap = L - at[at.length - 1] + at[0];
  for (let i = 1; i < at.length; i++) gap = Math.max(gap, at[i] - at[i - 1]);
  assert.ok(gap < 2000, `biggest gap ${gap.toFixed(0)} m`);
  assert.ok(at.filter((d) => d < 400).length >= 5);
  // A short course still gets some characters.
  const ys = new WorldSim({ route: york, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 9, botCount: 22 });
  assert.ok(ys.riders.filter((r) => r.character).length >= 5);
});

test('density: 200+ riders step quickly and nobody rides backwards', () => {
  const lakes = makeLakes(lakesData);
  const sim = new WorldSim({ route: lakes, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 3, botCount: freeRideBotCount(lakes.length) });
  const t0 = performance.now();
  for (let i = 0; i < 600; i++) sim.step(0.25, { power: 200, cadence: 90 });
  const ms = (performance.now() - t0) / 600;
  assert.ok(ms < 20, `${ms.toFixed(2)} ms a step`); // (generous: CI runners are slow; ~1-3 ms here)
  for (const r of sim.riders) assert.ok(r.v >= 0 && Number.isFinite(r.d), `${r.name} v=${r.v}`);
  // Someone drafted someone (neighbour search still finds wheels).
  assert.ok(sim.riders.some((r) => r.draft > 0.05));
});

test('company: wherever you are on the Lakes loop the road round you fills up, and everyone rides forwards', () => {
  const lakes = makeLakes(lakesData);
  const L = lakes.length;
  const sim = new WorldSim({ route: lakes, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 5, botCount: freeRideBotCount(lakes.length, 'low') });
  const bots = () => sim.riders.filter((r) => !r.isPlayer && !r.pacer && !r.isGhost && r.fixedPower == null);
  const inBubble = () => bots().filter((b) => { const d = sim.relativeD(b); return d > BUBBLE[0] && d < BUBBLE[1]; }).length;
  for (const jump of [0.3, 0.62, 0.85]) {
    // A jump along the course (as a demo or a carry-on start does), then a minute's riding.
    sim.player.d = Math.floor(sim.player.d / L) * L + jump * L;
    const last = new Map(sim.riders.map((r) => [r, r.d]));
    for (let i = 0; i < 240; i++) {
      sim.step(0.25, { power: 200, cadence: 90 });
      for (const r of sim.riders) {
        assert.ok(r.v >= 0, `${r.name} v=${r.v}`);
        // Riders only ever move forwards, except when moved out of sight to keep you company (far from you).
        const prev = last.get(r);
        if (r.d < prev - 0.001) assert.ok(Math.abs(sim.relativeD(r)) >= 1000, `${r.name} went backwards near you`);
        last.set(r, r.d);
      }
    }
    assert.ok(inBubble() >= 40, `only ${inBubble()} riders round you at ${(jump * L / 1000).toFixed(1)} km`);
    // Nobody pops into view: everyone moved lands outside what is drawn.
  }
});

test('quips: every named rider (the regulars too) has lines, and one riding along with you chats', () => {
  for (const r of REGULARS) assert.ok(r.quips?.passed?.length && r.quips?.passing?.length, r.name);
  const lakes = makeLakes(lakesData);
  const sim = new WorldSim({ route: lakes, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 2, botCount: 0, pacers: false });
  sim.riders = [sim.player];
  const gran = sim.makeBot(2.6, 0.7, REGULARS.find((r) => r.name === 'Grandma'));
  sim.riders.push(gran);
  sim.player.d = 2000;
  gran.d = 2006;
  gran.fixedPower = 200; // the same watts as you, so she stays alongside
  const quips = [];
  for (let i = 0; i < 80; i++) {
    sim.player.d = gran.d - 6; // keep her just ahead
    sim.lastPlayerD = null;
    for (const e of sim.step(0.5, { power: 200, cadence: 90 })) if (e.type === 'quip') quips.push(e);
  }
  assert.ok(quips.some((q) => q.rider === 'Grandma' && q.kind === 'chat'), JSON.stringify(quips));
  // Setting off: the nearest named rider says hello straight away.
  const s2 = new WorldSim({ route: lakes, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 4, botCount: 50 });
  const first = [];
  for (let i = 0; i < 4; i++) for (const e of s2.step(0.5, { power: 200, cadence: 90 })) if (e.type === 'quip') first.push(e);
  assert.ok(first.length >= 1, 'a hello on setting off');
});

test('quips: a character speaks as you pass them and as they pass you, not too often and not the same line twice', () => {
  const lakes = makeLakes(lakesData);
  const sim = new WorldSim({ route: lakes, profile: P.newProfile(), mode: 'free', ftp: 200, seed: 1, botCount: 0, pacers: false });
  const make = (name) => {
    const ch = CHARACTERS.find((c) => c.name === name);
    const b = sim.makeBot(2.5, 0.7, ch);
    sim.riders.push(b);
    return b;
  };
  sim.riders = [sim.player];
  sim.greeted = true; // (the hello on setting off has its own test)
  const boris = make('Boris Johnson');
  const lincoln = make('Abraham Lincoln');
  const quips = [];
  const run = (steps, power = 250) => {
    for (let i = 0; i < steps; i++) for (const e of sim.step(0.5, { power, cadence: 90 })) if (e.type === 'quip') quips.push({ ...e, t: sim.time });
    sim.events.length = 0;
  };
  // Boris just ahead, much slower: you pass him.
  sim.player.d = 1000;
  boris.d = 1004;
  boris.v = 2;
  boris.fixedPower = 40;
  lincoln.d = 30000;
  run(20);
  assert.equal(quips.length, 1, JSON.stringify(quips));
  assert.equal(quips[0].rider, 'Boris Johnson');
  assert.equal(quips[0].kind, 'passed');
  assert.ok(CHARACTERS.find((c) => c.name === 'Boris Johnson').quips.passed.includes(quips[0].text));
  assert.equal(boris.quip.text, quips[0].text);
  // Lincoln comes past you within the gap: he waits; Boris cannot speak again within his cooldown.
  lincoln.d = sim.player.d - 3;
  lincoln.v = 15;
  lincoln.fixedPower = 900;
  run(30, 120);
  const lin = quips.filter((q) => q.rider === 'Abraham Lincoln');
  assert.equal(lin.length, 1);
  assert.equal(lin[0].kind, 'passing');
  assert.ok(lin[0].t - quips[0].t >= QUIP_GAP);
  // Repeated passes: never more often than the cooldown, never the same line twice running.
  quips.length = 0;
  boris.fixedPower = null;
  for (let k = 0; k < 12; k++) {
    boris.d = sim.player.d + 3;
    boris.v = 1;
    boris.fixedPower = 30;
    run(80);
  }
  const b = quips.filter((q) => q.rider === 'Boris Johnson');
  assert.ok(b.length >= 4, `${b.length}`);
  for (let i = 1; i < b.length; i++) {
    assert.ok(b[i].t - b[i - 1].t >= QUIP_COOLDOWN, 'cooldown');
    assert.notEqual(b[i].text, b[i - 1].text, 'same line twice');
  }
  // Teleporting past people says nothing.
  quips.length = 0;
  lincoln.d = sim.player.d + 5;
  lincoln.quipAt = -1e9;
  sim.lastQuipAt = -1e9;
  sim.player.d += 50;
  run(2);
  assert.equal(quips.length, 0);
});

test('facts: every Lakes stretch has its own facts, and the commentary never repeats within a ride or straight away next ride', () => {
  const lakes = makeLakes(lakesData);
  const areas = new Set(lakes.landmarks.map((m) => m.name));
  for (const a of areas) assert.ok(FACTS.lakes.areas[a]?.length, `facts for ${a}`);
  assert.equal(areaAt(lakes, 10), 'Keswick');
  assert.equal(areaAt(lakes, lakes.landmarks.find((m) => m.name === 'Cat Bells').at + 50), 'Cat Bells');

  const profile = P.newProfile();
  const ride = (seed) => {
    let s = seed;
    const random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const c = new Commentary({ world: 'lakes', profile, random });
    const shown = [];
    // Two hours round the loop at ~25 km/h.
    for (let t = 0; t < 7200; t += 1) {
      const f = c.update(1, areaAt(lakes, t * 7));
      if (f && f.shownAt === c.clock) shown.push(f);
    }
    return shown;
  };
  const first = ride(7);
  assert.ok(first.length >= 70 && first.length <= 120, `${first.length} facts in two hours`);
  // Long rides run through the pool; but no fact twice within the first 40 shown.
  const ids = first.slice(0, 40).map((f) => f.text);
  assert.equal(new Set(ids).size, ids.length);
  const second = ride(7); // same random sequence: still different facts, as the profile remembers
  assert.notEqual(second[0].text, first[0].text);
  // Same place, different rides: a choice of facts, not the same one every time.
  const atCatBells = new Set();
  for (let k = 0; k < 20; k++) atCatBells.add(pickFact('lakes', 'Cat Bells', profile.factsSeen.slice(-k), Math.random)?.text);
  assert.ok(atCatBells.size >= 3);
  // Saved and loaded with the profile.
  const back = P.migrateProfile(JSON.parse(P.serialiseProfile(profile)));
  assert.deepEqual(back.factsSeen, profile.factsSeen);
  assert.ok(back.factsSeen.length <= 60);
});

test('facts: hold keeps a fact back while a landmark is announced; York and the Dales have facts too', () => {
  const c = new Commentary({ world: 'york', profile: P.newProfile(), random: () => 0.5 });
  for (let t = 0; t < 25; t++) c.update(1, 'York Minster');
  c.hold(20);
  for (let t = 0; t < 15; t++) assert.equal(c.update(1, 'York Minster'), null);
  for (let t = 0; t < 10; t++) c.update(1, 'York Minster');
  assert.ok(c.current?.text);
  assert.ok(FACTS.dales.general.length && FACTS.york.general.length);
  assert.ok(pickFact('dales', 'Malham Cove', [], () => 0.1).text);
});
