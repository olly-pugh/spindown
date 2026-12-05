// The Lake District course: the loop from Keswick over Honister Pass and Newlands Hause, ridden a bit at a time.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as P from '../src/core/world/progression.js';
import { makeLakes } from '../src/core/world/worlds.js';
import { WorldSim } from '../src/core/world/sim.js';

const data = JSON.parse(fs.readFileSync(new URL('../src/renderer/game3d/data/lakes.json', import.meta.url), 'utf8'));

test('lakes: the loop passes the planned places in order and climbs both passes', () => {
  const r = makeLakes(data);
  assert.equal(r.world, 'lakes');
  assert.equal(r.resumable, true);
  assert.ok(r.length > 36000 && r.length < 43000, `${r.length}`);
  const at = data.route.waypoints.map((w) => w.at);
  for (let i = 1; i < at.length; i++) assert.ok(at[i] > at[i - 1], `${data.route.waypoints[i].n} after ${data.route.waypoints[i - 1].n}`);
  const wp = Object.fromEntries(data.route.waypoints.map((w) => [w.n, w.at]));
  // Honister Pass is the top of the ride, Newlands Hause the second climb.
  const elevAt = (d) => r.elevation(d);
  assert.ok(elevAt(wp['Honister Pass']) > 300, `Honister ${elevAt(wp['Honister Pass'])}`);
  assert.ok(elevAt(wp['Newlands Hause']) > 280, `Newlands Hause ${elevAt(wp['Newlands Hause'])}`);
  assert.ok(elevAt(wp.Keswick) < 120 && elevAt(wp.Buttermere) < 150);
  // Climbs and timed segments.
  const ids = r.segments.map((s) => s.id);
  for (const id of ['honister-kom', 'hause-kom', 'honister', 'newlands']) assert.ok(ids.includes(id), id);
  assert.ok(r.landmarks.some((m) => /Cat Bells/.test(m.name)));
  assert.ok(r.landmarks.some((m) => /Buttermere/.test(m.name)));
});

test('lakes: the big lakes are in the scenery', () => {
  const names = data.water.map((w) => w.n).filter(Boolean);
  for (const n of ['Derwent Water', 'Buttermere', 'Crummock Water']) assert.ok(names.includes(n), n);
});

test('lakes: a ride you stop part way through carries on from there next time', () => {
  const route = makeLakes(data);
  const profile = P.newProfile();
  const sim = new WorldSim({ route, profile, mode: 'free', ftp: 230, seed: 4, botCount: 6 });
  for (let i = 0; i < 10 * 60 * 2; i++) sim.step(0.5, { power: 230, cadence: 90 });
  const stopped = profile.resume[route.id];
  assert.ok(stopped > 2000, `stopped at ${stopped}`);
  assert.ok(Math.abs(stopped - (((sim.player.d % route.length) + route.length) % route.length)) < 2);
  // The profile is saved and loaded between rides.
  const saved = P.migrateProfile(JSON.parse(JSON.stringify(profile)));
  assert.equal(saved.resume[route.id], stopped);
  const next = new WorldSim({ route: makeLakes(data), profile: saved, mode: 'free', ftp: 230, seed: 5, botCount: 6, startAt: saved.resume[route.id] });
  const events = next.step(0.1, { power: 200 });
  assert.ok(Math.abs(next.player.d - stopped) < 30, `${next.player.d} vs ${stopped}`);
  assert.ok([...next.events ?? [], ...events].some((e) => e.type === 'banner' && /Carrying on/.test(e.text)) || next.startAt > 1);
  // Other courses do not keep a place.
  assert.equal(Object.keys(saved.resume).length, 1);
});
