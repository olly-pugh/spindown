// The courses: Malham in the Yorkshire Dales, York and the Lake District, all built from OpenStreetMap and open terrain data.
// Each course has segments (speed zones, climbs, the lap), checkpoints for live PR deltas, power-up spots
// and landmarks for on-screen banners.
import { Route } from './route.js';
import { riderParams, stepSpeed, steadySpeed } from './physics.js';
import { HeightGrid } from './heightgrid.js';
import { BIKES, WHEELS } from './content.js';

// ---- Yorkshire Dales: Malham ---------------------------------------------------------------------
//
// A real loop from Malham village (data from scripts/build-dales.mjs: OpenStreetMap roads and features, road
// heights from the Mapzen/AWS terrain tiles): up Cove Road past Malham Cove, across the limestone plateau on
// Henside Road below Malham Tarn, along the lane to Street Gate, then down Malham Rakes back into the village.

/** The first named feature in the data matching `re` (optionally of the given kinds), or null. */
function feature(data, re, kinds = null) {
  return (data.names ?? []).find((n) => re.test(n.n) && (!kinds || kinds.includes(n.k))) ?? null;
}

export function makeDales(data) {
  if (!data?.route) throw new Error('makeDales needs the Malham map data (src/renderer/game3d/data/dales.json)');
  const points = yorkWorldPoints(data.route.points);
  // Road height: the elevation profile from the build (one value per point, decimetres), by distance.
  const cum = [0];
  for (let i = 2; i < points.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]));
  const elev = data.route.elev;
  const elevation = (d) => {
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const f = cum[hi] > cum[lo] ? Math.min(1, Math.max(0, (d - cum[lo]) / (cum[hi] - cum[lo]))) : 0;
    return (elev[lo] + (elev[hi] - elev[lo]) * f) / 10;
  };
  const route = new Route({ id: 'dales', name: 'Malham Cove and Tarn', points, elevation, step: 2 });
  route.version = `malham-${Math.round(route.length)}`;
  const L = route.length;
  const street = (name) => (data.route.streets ?? []).find((s) => s.n === name);
  const cove = street('Cove Road') ?? { from: 0, to: 0.4 * L };
  const rakes = street('Malham Rakes') ?? { from: 0.66 * L, to: 0.97 * L };
  const henside = street('Henside Road') ?? { from: 0.42 * L, to: 0.56 * L };

  // The climb: from the last low point at the foot of Cove Road to the summit of the loop.
  let top = cove.from, topY = -Infinity;
  for (let d = cove.from; d <= cove.to + 400; d += 4) if (route.elevation(d) > topY) [top, topY] = [d, route.elevation(d)];
  let foot = cove.from, footY = Infinity;
  for (let d = cove.from; d < top - 600; d += 4) if (route.elevation(d) <= footY) [foot, footY] = [d, route.elevation(d)];
  const climbLen = top - foot, climbGain = topY - footY;
  // The KOM is the steep heart of it, past the Cove: the 1.6 km with the most height gained.
  let komFrom = foot, best = -Infinity;
  for (let d = foot; d + 1600 <= top; d += 10) {
    const gain = route.elevation(d + 1600) - route.elevation(d);
    if (gain > best) [best, komFrom] = [gain, d];
  }
  const komTo = komFrom + 1600;

  // Where a named feature is nearest the road, and on which side.
  const near = (f) => {
    if (!f) return null;
    const n = route.nearest(f.x, -f.y);
    const p = route.position(n.along);
    const side = (f.x - p.x) * Math.cos(p.heading) + (-f.y - p.z) * Math.sin(p.heading) > 0 ? 'right' : 'left';
    return { at: n.along, side, distance: n.distance };
  };
  const cliff = near(feature(data, /^Malham Cove$/, ['cliff']));
  const tarn = near(feature(data, /^Malham Tarn$/, ['water']));
  const gordale = near(feature(data, /^Gordale Scar$/, ['attraction', 'viewpoint', 'information']));
  const sinks = near(feature(data, /^Water Sinks$/, ['parking']));
  const streetGate = near(feature(data, /^Street Gate$/, ['locality']));
  const landmarks = [
    { at: 0, name: 'Malham', text: 'Malham: the Buck Inn, the beck and the green' },
    { at: komFrom, name: 'Cove Road', text: `Cove Road climb: ${((komTo - komFrom) / 1000).toFixed(1)} km at ${Math.round(best / 16)}%, ${(climbLen / 1000).toFixed(1)} km to the top` },
    cliff && { at: Math.max(foot + 60, cliff.at), name: 'Malham Cove', text: `Malham Cove, the great limestone cliff, on your ${cliff.side}` },
    { at: top, name: 'Top of Cove Road', text: `Top of Cove Road, ${Math.round(topY)} m` },
    sinks && { at: sinks.at, name: 'Water Sinks', text: 'Water Sinks, where the stream from the tarn drops underground' },
    tarn && { at: tarn.at, name: 'Malham Tarn', text: `Malham Tarn up on the moor to your ${tarn.side}` },
    streetGate && { at: streetGate.at, name: 'Street Gate', text: 'Street Gate, on the old Mastiles Lane drove road' },
    { at: rakes.from + 160, name: 'Malham Rakes', text: 'Down Malham Rakes: steep, take care' },
    gordale && { at: gordale.at, name: 'Gordale Scar', text: `Gordale Scar's gorge away to your ${gordale.side}` },
    { at: L - 60, name: 'New Bridge', text: 'Over Malham Beck into the village' },
  ].filter(Boolean).sort((a, b) => a.at - b.at);

  // Speed trap on the flattest 400 m of the plateau.
  let trap = henside.from + 100, flattest = Infinity;
  for (let d = henside.from + 50; d < Math.max(henside.from + 60, rakes.from - 450); d += 20) {
    let s = 0;
    for (let k = 0; k < 400; k += 20) s += Math.abs(route.gradient(d + k));
    if (s < flattest) [flattest, trap] = [s, d];
  }
  // Timed segments: each one a few minutes for a steady rider (about 190 W, 80 kg, on the starter bike).
  // The climb is the steepest bit of Cove Road that fits in about four minutes at that pace, past the Cove.
  const ramp = steepestWithin(route, foot, top, SEGMENT_TARGET.climbSeconds);
  // The top of Malham Rakes: where the road starts its steep drop off the moor after Street Gate.
  const gateAt = streetGate?.at ?? rakes.from + 80;
  let rakesTop = rakes.from + 0.5 * (rakes.to - rakes.from);
  for (let d = gateAt + 200; d < rakes.to - 400; d += 10) {
    if (route.elevation(d) - route.elevation(d + 200) > 16) {
      rakesTop = d;
      break;
    }
  }
  const bridge = street('New Bridge')?.from ?? L - 40;
  const timed = [
    { id: 'cove-ramp', name: 'Cove Road Ramp', kind: 'segment', from: ramp.from, to: ramp.to, about: 'The steepest part of Cove Road, past the Cove' },
    { id: 'tarn-road', name: 'Moor Road to Malham Tarn', kind: 'segment', from: top, to: tarn?.at ?? henside.to - 200, about: 'From the top of Cove Road across the moor to the tarn' },
    { id: 'street-gate', name: 'Street Gate to the Rakes', kind: 'segment', from: gateAt, to: rakesTop, about: 'From Street Gate to the top of Malham Rakes' },
    { id: 'rakes', name: 'Down Malham Rakes', kind: 'segment', from: rakesTop, to: bridge, about: 'The descent off the moor into Malham' },
  ];
  return withCourse(route, {
    world: 'dales',
    title: 'Yorkshire Dales',
    blurb: `Malham: up Cove Road past the Cove, over the moor by Malham Tarn and down Malham Rakes. ${(L / 1000).toFixed(1)} km, ${Math.round(route.climb)} m of climbing.`,
    attribution: data.attribution,
    village: { from: L - 320, to: 140, name: 'Malham' },
    landmarks,
    streets: data.route.streets ?? [],
    climb: { foot, top, gain: climbGain },
    segments: [
      { id: 'village-sprint', name: 'Malham Village Sprint', kind: 'zone', from: 20, to: Math.min(340, komFrom - 40) },
      { id: 'cove', name: 'Cove Road', kind: 'kom', from: komFrom, to: komTo },
      { id: 'moor-trap', name: 'Malham Moor Speed Trap', kind: 'zone', from: trap, to: trap + 400 },
      ...timed,
    ],
  });
}

// ---- The Lake District: Borrowdale, Honister and Newlands --------------------------------------------
//
// A real loop from Keswick (data from scripts/build-lakes.mjs: OpenStreetMap roads, LIDAR road heights): out to
// Portinscale, the lane past Lingholm and under Cat Bells along Derwentwater, Grange, up Borrowdale through
// Rosthwaite and Seatoller, over Honister Pass, down past Gatesgarth along Buttermere, up from Buttermere village to
// Newlands Hause, down Keskadale and the Newlands valley through Stair and Little Braithwaite, and back over the
// Derwent into Keswick. The fells around it are drawn steeper than life; the road's own gradients are real.

/** The highest point of the road between two distances: {at, y}. */
function summit(route, from, to) {
  let at = from, y = -Infinity;
  for (let d = from; d <= to; d += 5) if (route.elevation(d) > y) [at, y] = [d, route.elevation(d)];
  return { at, y };
}

/** The lowest point of the road between two distances: {at, y}. */
function lowest(route, from, to) {
  let at = from, y = Infinity;
  for (let d = from; d <= to; d += 5) if (route.elevation(d) < y) [at, y] = [d, route.elevation(d)];
  return { at, y };
}

/**
 * Out-and-back spurs in a loop: where the route runs up a bit of road and straight back down it (the data's start at
 * the end of a street, or a junction overshot and returned from). Riders reaching the tip of a spur would turn round
 * on the spot and head back the way they came, so they are cut out. Returns the trimmed points (flat [x, z, ...])
 * and maps between the data's distances and the trimmed loop's: `toRaw(d)` and `fromRaw(d)`.
 */
export function trimSpurs(raw) {
  const n = raw.length / 2;
  const cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(raw[i * 2] - raw[i * 2 - 2], raw[i * 2 + 1] - raw[i * 2 - 1]));
  const L = cum[n - 1] + Math.hypot(raw[0] - raw[(n - 1) * 2], raw[1] - raw[(n - 1) * 2 + 1]);
  const at = (d) => {
    d = ((d % L) + L) % L;
    let lo = 0, hi = n - 1;
    if (d >= cum[n - 1]) {
      const f = (d - cum[n - 1]) / Math.max(1e-9, L - cum[n - 1]);
      return [raw[(n - 1) * 2] + (raw[0] - raw[(n - 1) * 2]) * f, raw[(n - 1) * 2 + 1] + (raw[1] - raw[(n - 1) * 2 + 1]) * f];
    }
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const f = cum[hi] > cum[lo] ? (d - cum[lo]) / (cum[hi] - cum[lo]) : 0;
    return [raw[lo * 2] + (raw[hi * 2] - raw[lo * 2]) * f, raw[lo * 2 + 1] + (raw[hi * 2 + 1] - raw[lo * 2 + 1]) * f];
  };
  const same = (d1, d2) => {
    const [ax, az] = at(d1), [bx, bz] = at(d2);
    return Math.hypot(ax - bx, az - bz) < 4;
  };
  // How far either side of a tip the road out and the road back coincide.
  const reach = (tip) => {
    let s = 0;
    for (let k = 2; k < 1500; k += 2) {
      if (same(tip - k, tip + k)) s = k;
      else break;
    }
    return s;
  };
  // The start: the loop's two ends coincide.
  const startCut = reach(0) >= 6 ? reach(0) : 0;
  const cuts = []; // [from, to] raw distances to leave out, mid-loop
  for (let i = 1; i < n - 1; i++) {
    const ax = raw[i * 2] - raw[i * 2 - 2], az = raw[i * 2 + 1] - raw[i * 2 - 1];
    const bx = raw[i * 2 + 2] - raw[i * 2], bz = raw[i * 2 + 3] - raw[i * 2 + 1];
    const c = (ax * bx + az * bz) / Math.max(1e-9, Math.hypot(ax, az) * Math.hypot(bx, bz));
    if (c > -0.8) continue;
    const s = reach(cum[i]);
    if (s < 4 || cum[i] - s <= startCut || cum[i] + s >= L - startCut) continue;
    cuts.push([cum[i] - s, cum[i] + s]);
    while (i < n - 1 && cum[i + 1] < cum[cuts[cuts.length - 1][1]] + s) i++;
  }
  // The trimmed loop: vertex positions with the raw distance each stands for (a cut is a jump in raw distance).
  const pts = [], rawAt = [], newAt = [];
  let nd = 0, last = null;
  const push = (x, z, ...rds) => {
    if (last) nd += Math.hypot(x - last[0], z - last[1]);
    pts.push(x, z);
    for (const rd of rds) {
      rawAt.push(rd);
      newAt.push(nd);
    }
    last = [x, z];
  };
  const first = at(startCut);
  push(first[0], first[1], startCut);
  let ci = 0;
  for (let i = 0; i < n; i++) {
    const d = cum[i];
    if (d <= startCut + 0.5 || d >= L - startCut - 0.5) continue;
    while (ci < cuts.length && d >= cuts[ci][0]) {
      const [x, z] = at(cuts[ci][0]);
      push(x, z, cuts[ci][0], cuts[ci][1]);
      while (i < n && cum[i] <= cuts[ci][1]) i++;
      ci++;
    }
    if (i >= n || cum[i] >= L - startCut - 0.5) break;
    push(raw[i * 2], raw[i * 2 + 1], cum[i]);
  }
  const end = at(L - startCut);
  const total = nd + Math.hypot(end[0] - last[0], end[1] - last[1]);
  rawAt.push(L - startCut);
  newAt.push(total);
  const interp = (xs, ys, v) => {
    if (v <= xs[0]) return ys[0];
    if (v >= xs[xs.length - 1]) return ys[ys.length - 1];
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] <= v) lo = mid;
      else hi = mid;
    }
    return xs[hi] > xs[lo] ? ys[lo] + ((ys[hi] - ys[lo]) * (v - xs[lo])) / (xs[hi] - xs[lo]) : ys[hi];
  };
  return {
    points: pts,
    removed: startCut * 2 + cuts.reduce((a, [f, t]) => a + t - f, 0),
    spurs: [...(startCut ? [[L - startCut, startCut]] : []), ...cuts],
    toRaw: (d) => interp(newAt, rawAt, d),
    fromRaw: (d) => interp(rawAt, newAt, d),
  };
}

export function makeLakes(data) {
  if (!data?.route) throw new Error('makeLakes needs the Lake District map data (src/renderer/game3d/data/lakes.json)');
  // The data's loop starts at the end of a short spur in Keswick (out and back along the same street) and overshoots
  // the Newlands junction in Buttermere: cut the spurs out, so nobody turns round on the spot and rides head-on.
  const raw = yorkWorldPoints(data.route.points);
  const trim = trimSpurs(raw);
  const points = trim.points;
  const cum = [0];
  for (let i = 2; i < raw.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(raw[i] - raw[i - 2], raw[i + 1] - raw[i - 1]));
  const elev = data.route.elev;
  const rawElevation = (d) => {
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const f = cum[hi] > cum[lo] ? Math.min(1, Math.max(0, (d - cum[lo]) / (cum[hi] - cum[lo]))) : 0;
    return (elev[lo] + (elev[hi] - elev[lo]) * f) / 10;
  };
  const elevation = (d) => rawElevation(trim.toRaw(d));
  const route = new Route({ id: 'lakes', name: 'Honister and Newlands', points, elevation, step: 2 });
  // Where the data's distances (waypoints, streets, the stretches ridden twice) are now on the trimmed loop.
  const shift = (d) => Math.max(0, Math.min(route.length, trim.fromRaw(d)));
  route.fromData = shift; // a distance in the data (waypoints, streets) on this loop
  route.overlap = (data.route.overlap ?? []).map(([f, t]) => [shift(f), shift(t)]).filter(([f, t]) => t - f > 4);
  route.version = `lakes-${Math.round(route.length)}`;
  // Ridden a bit at a time: each free ride carries on from where the last one stopped.
  route.resumable = true;
  const L = route.length;
  const wp = (name, fb) => { const w = data.route.waypoints?.find((x) => x.n === name); return w ? shift(w.at) : fb * L; };

  // The two passes: Honister (the highest point of the loop, from its foot in Seatoller) and Newlands Hause.
  const seatoller = wp('Seatoller', 0.39);
  const honister = summit(route, seatoller, wp('Gatesgarth', 0.54));
  const honFoot = lowest(route, wp('Rosthwaite', 0.34), honister.at - 500);
  const buttermere = wp('Buttermere', 0.66);
  const hause = summit(route, buttermere, wp('Keskadale', 0.75) + 400);
  const hauseFoot = lowest(route, buttermere - 300, hause.at - 300);
  const komOf = (foot, top, len) => {
    let from = foot.at, best = -Infinity;
    for (let d = foot.at; d + len <= top.at; d += 10) {
      const gain = route.elevation(d + len) - route.elevation(d);
      if (gain > best) [best, from] = [gain, d];
    }
    return { from, to: from + len, grade: best / len };
  };
  const honKom = komOf(honFoot, honister, Math.min(1500, honister.at - honFoot.at - 20));
  const hauseKom = komOf(hauseFoot, hause, Math.min(1200, hause.at - hauseFoot.at - 20));

  const feature = (re, kinds = null) => (data.names ?? []).find((n) => re.test(n.n) && (!kinds || kinds.includes(n.k))) ?? null;
  const near = (f, max = 2500) => {
    if (!f) return null;
    const n = route.nearest(f.x, -f.y);
    if (n.distance > max) return null;
    const p = route.position(n.along);
    const side = (f.x - p.x) * Math.cos(p.heading) + (-f.y - p.z) * Math.sin(p.heading) > 0 ? 'right' : 'left';
    return { at: n.along, side, distance: n.distance };
  };
  const catbells = near(feature(/^Cat ?Bells$/, ['peak', 'hill']));
  const derwent = near(feature(/^Derwent ?[Ww]ater$/, ['water']), 1500);
  const castleCrag = near(feature(/^Castle Crag$/, ['peak', 'hill']));
  const fleetwith = near(feature(/^Fleetwith Pike$/, ['peak', 'hill']), 3000);
  const buttermereLake = near(feature(/^Buttermere$/, ['water']), 1500);
  const mossForce = near(feature(/^Moss Force$/, ['waterfall']), 1500);
  const causey = near(feature(/^Causey Pike$/, ['peak', 'hill']), 3000);
  const skiddaw = near(feature(/^Skiddaw$/, ['peak', 'hill']), 9000);
  const pct = (g) => Math.round(g * 100);
  const landmarks = [
    { at: 0, name: 'Keswick', text: 'Keswick: out past the Moot Hall to the Derwent' },
    { at: wp('Lingholm', 0.08) - 300, name: 'Portinscale', text: 'Portinscale, then the lane past Nichol End and Lingholm' },
    catbells && { at: catbells.at, name: 'Cat Bells', text: `Cat Bells rising steeply on your ${catbells.side}` },
    derwent && { at: wp('Manesty', 0.17), name: 'Derwentwater', text: 'Derwentwater below, and Borrowdale ahead' },
    { at: wp('Grange', 0.2), name: 'Grange', text: 'Grange-in-Borrowdale and its double-arched bridge' },
    castleCrag && { at: castleCrag.at, name: 'Castle Crag', text: `Castle Crag guarding the Jaws of Borrowdale on your ${castleCrag.side}` },
    { at: wp('Rosthwaite', 0.31), name: 'Rosthwaite', text: 'Rosthwaite: whitewashed farms under the fells' },
    { at: seatoller, name: 'Seatoller', text: 'Seatoller: the foot of Honister Pass' },
    { at: honKom.from, name: 'Honister Pass', text: `Honister Pass: ${(honKom.to - honKom.from) / 1000 > 0.95 ? ((honKom.to - honKom.from) / 1000).toFixed(1) + ' km' : Math.round(honKom.to - honKom.from) + ' m'} at ${pct(honKom.grade)}%. Hold on.` },
    { at: honister.at, name: 'Top of Honister', text: `Top of Honister Pass, ${Math.round(honister.y)} m: the slate mine and Honister Crag` },
    fleetwith && { at: Math.max(honister.at + 300, fleetwith.at), name: 'Fleetwith Pike', text: `Fleetwith Pike's great edge on your ${fleetwith.side}` },
    { at: wp('Gatesgarth', 0.55), name: 'Gatesgarth', text: 'Gatesgarth: Haystacks and High Crag above Buttermere' },
    buttermereLake && { at: buttermereLake.at, name: 'Buttermere', text: `Buttermere on your ${buttermereLake.side}, with its lakeside pines` },
    { at: buttermere, name: 'Buttermere village', text: 'Buttermere village: now up to Newlands Hause' },
    { at: hauseKom.from, name: 'Newlands Hause', text: `Newlands Hause: ${Math.round(hauseKom.to - hauseKom.from)} m at ${pct(hauseKom.grade)}%` },
    mossForce && { at: mossForce.at, name: 'Moss Force', text: `Moss Force waterfall on your ${mossForce.side}` },
    { at: hause.at, name: 'Newlands Hause', text: `Newlands Hause, ${Math.round(hause.y)} m: down Keskadale into the Newlands valley` },
    causey && { at: causey.at, name: 'Causey Pike', text: `Causey Pike's knobbly summit on your ${causey.side}` },
    { at: wp('Stair', 0.85), name: 'Stair', text: 'Stair, in the Newlands valley' },
    { at: wp('Little Braithwaite', 0.88), name: 'Little Braithwaite', text: 'Little Braithwaite and Ullock' },
    skiddaw && { at: wp('Ullock', 0.92) + 200, name: 'Skiddaw', text: 'Skiddaw ahead above Keswick' },
    { at: L - 900, name: 'Keswick', text: 'Over the Derwent and back into Keswick' },
  ].filter(Boolean).sort((a, b) => a.at - b.at);

  // A flat speed trap by Buttermere and a fast run through Borrowdale.
  const flattest = (from, to, len) => {
    let best = from, bestS = Infinity;
    for (let d = from; d + len <= to; d += 20) {
      let s = 0;
      for (let k = 0; k < len; k += 20) s += Math.abs(route.gradient(d + k));
      if (s < bestS) [bestS, best] = [s, d];
    }
    return best;
  };
  const trap = flattest(wp('Gatesgarth', 0.55) + 200, buttermere - 300, 400);
  const borrowdale = flattest(wp('Grange', 0.2) + 200, seatoller - 200, 500);
  const timed = [
    { id: 'catbells-road', name: 'Under Cat Bells', kind: 'segment', from: wp('Hawes End', 0.11), to: wp('Grange', 0.2), about: 'The lane along the foot of Cat Bells above Derwentwater, to Grange' },
    { id: 'honister', name: 'Honister Pass', kind: 'segment', from: honFoot.at, to: honister.at, about: 'From Seatoller to the top of the pass' },
    { id: 'honister-descent', name: 'Down to Gatesgarth', kind: 'segment', from: honister.at, to: wp('Gatesgarth', 0.55), about: 'The descent of Honister to the head of Buttermere' },
    { id: 'newlands', name: 'Newlands Hause', kind: 'segment', from: hauseFoot.at, to: hause.at, about: 'From Buttermere village to the top of the Hause' },
    { id: 'keskadale', name: 'Down Keskadale', kind: 'segment', from: hause.at, to: wp('Stair', 0.85), about: 'From the Hause down Keskadale and the Newlands valley to Stair' },
  ];
  return withCourse(route, {
    world: 'lakes',
    title: 'Lake District',
    blurb: `Keswick, Derwentwater and Borrowdale, over Honister Pass, along Buttermere and back over Newlands Hause. ${(L / 1000).toFixed(1)} km, ${Math.round(route.climb)} m of climbing. Each ride picks a season, and you carry on where you left off.`,
    attribution: data.attribution,
    village: { from: L - 500, to: 300, name: 'Keswick' },
    landmarks,
    streets: (data.route.streets ?? []).map((x) => ({ ...x, from: shift(x.from), to: shift(x.to) })).filter((x) => x.to - x.from > 1),
    climb: { foot: honFoot.at, top: honister.at, gain: honister.y - honFoot.y },
    segments: [
      { id: 'honister-kom', name: 'Honister Pass', kind: 'kom', from: honKom.from, to: honKom.to },
      { id: 'hause-kom', name: 'Newlands Hause', kind: 'kom', from: hauseKom.from, to: hauseKom.to },
      { id: 'buttermere-trap', name: 'Buttermere Speed Trap', kind: 'zone', from: trap, to: trap + 400 },
      { id: 'borrowdale-sprint', name: 'Borrowdale Sprint', kind: 'zone', from: borrowdale, to: borrowdale + 500 },
      ...timed,
    ],
  });
}

// ---- York ------------------------------------------------------------------------------------------

/** York data (x east, y north in metres) to world points (x east, z south). */
export function yorkWorldPoints(flat) {
  const out = new Array(flat.length);
  for (let i = 0; i < flat.length; i += 2) {
    out[i] = flat[i];
    out[i + 1] = -flat[i + 1];
  }
  return out;
}

export function makeYork(data) {
  const points = yorkWorldPoints(data.route.points);
  // York's real relief (from LIDAR, see scripts/build-york-terrain.mjs): street level by the Ouse is the
  // game's 12 m and the ground rises gently away from the river (the Minster stands ~6 m higher). Bridges over
  // the Ouse get a gentle hump.
  const relief = data.relief ? new HeightGrid(data.relief) : null;
  const base = (x, z) => 12 + (relief ? relief.at(x, -z) : 0);
  const bridges = ['lendalBridge', 'skeldergateBridge'].map((k) => data.landmarks?.[k]).filter(Boolean).map((b) => ({ x: b.x, z: -b.y }));
  const elevation = (_d, x, z) => {
    let h = base(x, z);
    for (const b of bridges) {
      const r = Math.hypot(x - b.x, z - b.z);
      if (r < 70) h += 3.2 * (0.5 + 0.5 * Math.cos((Math.PI * r) / 70));
    }
    return h;
  };
  const route = new Route({ id: 'york', name: data.route.name ?? 'York Inner Ring', points, elevation, step: 2 });
  const L = route.length;
  const near = (lm) => (lm ? route.nearest(lm.x, -lm.y).along : null);
  const marks = [
    { at: 0, name: 'Start / finish', text: 'York — the inner ring' },
    { at: near(data.landmarks?.minster), name: 'York Minster', text: 'York Minster on your left' },
    { at: near(data.landmarks?.lendalBridge), name: 'Lendal Bridge', text: 'Over the Ouse on Lendal Bridge' },
    { at: near(data.landmarks?.skeldergateBridge), name: 'Skeldergate Bridge', text: 'Skeldergate Bridge' },
    { at: near(data.landmarks?.cliffordsTower), name: "Clifford's Tower", text: "Clifford's Tower up on its mound" },
  ].filter((m) => m.at != null);
  // Timed segments between York's bars (the gates in the walls), placed from where the real streets meet.
  const runs = streetRuns(route, data.roads ?? [], data.route.streets ?? []);
  const startOf = (n, fb) => runs.find((r) => r.n === n)?.from ?? fb;
  const endOf = (n, fb) => runs.find((r) => r.n === n)?.to ?? fb;
  const monkBar = endOf("St. Maurice's Road", 0.958 * L);
  const boothamBar = endOf('Gillygate', 0.11 * L);
  const micklegateBar = endOf('Queen Street', 0.358 * L);
  const tower = near(data.landmarks?.cliffordsTower) ?? 0.553 * L;
  const timed = [
    { id: 'monk-bootham', name: 'Monk Bar to Bootham Bar', kind: 'segment', from: monkBar, to: L + boothamBar, about: "Lord Mayor's Walk and Gillygate, under the walls by the Minster" },
    { id: 'lendal-micklegate', name: 'Lendal Bridge to Micklegate Bar', kind: 'segment', from: startOf('Lendal Bridge', 0.19 * L), to: micklegateBar, about: 'Over the Ouse and up Station Road to the walls' },
    { id: 'micklegate-tower', name: "Micklegate Bar to Clifford's Tower", kind: 'segment', from: micklegateBar, to: tower + 100, about: "Down Nunnery Lane and over Skeldergate Bridge to the castle" },
    { id: 'fishergate-monk', name: 'Fishergate Bar to Monk Bar', kind: 'segment', from: startOf('Paragon Street', 0.618 * L), to: monkBar, about: 'Foss Islands Road round to Monk Bar' },
  ];
  return withCourse(route, {
    world: 'york',
    title: 'York',
    blurb: "Real streets: the city walls, the Minster, the Ouse bridges and Clifford's Tower.",
    landmarks: marks.sort((a, b) => a.at - b.at),
    streets: data.route.streets ?? [],
    baseElevation: base,
    segments: [
      { id: 'walls-sprint', name: 'City Walls Sprint', kind: 'zone', from: 0.12 * L, to: 0.12 * L + 400 },
      { id: 'ouse-sprint', name: 'Ouse Speed Trap', kind: 'zone', from: 0.45 * L, to: 0.45 * L + 350 },
      { id: 'tower-sprint', name: 'Tower Dash', kind: 'zone', from: 0.72 * L, to: 0.72 * L + 300 },
      ...timed,
    ],
  });
}

/** Common course furniture: the lap segment, checkpoints every 500 m, power-up spots and zone thresholds. */
function withCourse(route, course) {
  const L = route.length;
  route.course = course;
  route.world = course.world;
  route.title = course.title;
  route.blurb = course.blurb;
  route.landmarks = course.landmarks;
  route.segments = [{ id: 'lap', name: `${course.title} lap`, kind: 'lap', from: 0, to: L }, ...course.segments.map((s) => ({ ...s, ...(s.kind === 'segment' ? {} : medalThresholds(route, s)) }))]
    .map((s) => ({ ...s, length: s.to - s.from, grade: (route.elevation(s.to) - route.elevation(s.from)) / (s.to - s.from) }));
  route.zones = route.segments.filter((s) => s.kind === 'zone' || s.kind === 'kom');
  route.checkpoints = [];
  for (let d = 500; d < L - 100; d += 500) route.checkpoints.push(d);
  route.powerupSpots = [];
  for (let d = 350; d < L - 150; d += 1100) route.powerupSpots.push(d);
  return route;
}

/**
 * Medal times for a zone: the time a rider at a given power would take (gold ~4.5 W/kg-ish effort, silver ~3.5,
 * bronze ~2.6 for a 75 kg rider), worked out by riding the zone with the physics model. Stored as seconds.
 */
const MEDAL_POWER = { gold: 340, silver: 265, bronze: 195 };

function medalThresholds(route, seg) {
  const p = riderParams();
  const medals = {};
  for (const [medal, power] of Object.entries(MEDAL_POWER)) {
    let v = steadySpeed(power, route.gradient(seg.from - 30), p);
    let d = seg.from, t = 0;
    const dt = 0.25;
    while (d < seg.to && t < 3600) {
      v = stepSpeed(v, power, route.gradient(d), dt, p);
      d += v * dt;
      t += dt;
    }
    medals[medal] = Math.round(t * 10) / 10;
  }
  return { medals };
}

// ---- Timed segments ---------------------------------------------------------------------------------

/** The rider the timed segments are sized for: steady ~190 W, 80 kg, on the starter bike and wheels. */
export const SEGMENT_TARGET = { power: 190, mass: 80, maxSeconds: 300, climbSeconds: 240 };

/** Physics parameters for the segment reference rider (or another weight). */
export function referenceParams(mass = SEGMENT_TARGET.mass) {
  return riderParams({ riderMass: mass, bike: BIKES[0], wheels: WHEELS[0] });
}

/** Seconds to ride from `from` to `to` at a steady power, by the game's own physics (arriving at speed). */
export function rideTime(route, from, to, power = SEGMENT_TARGET.power, p = referenceParams(), dt = 0.1) {
  let v = steadySpeed(power, route.gradient(from - 30), p), d = from, t = 0;
  while (d < to && t < 7200) {
    v = stepSpeed(v, power, route.gradient(d), dt, p);
    const step = v * dt;
    if (d + step >= to) return t + (to - d) / Math.max(0.01, v);
    d += step;
    t += dt;
  }
  return t;
}

/**
 * The stretch between `lo` and `hi` that gains the most height while taking no more than `seconds` at the
 * reference pace (worked out from steady speeds on 10 m cells, which is close to riding it).
 */
function steepestWithin(route, lo, hi, seconds) {
  const p = referenceParams();
  const cell = 10;
  const n = Math.max(1, Math.floor((hi - lo) / cell));
  const cost = [];
  for (let i = 0; i < n; i++) cost.push(cell / Math.max(0.3, steadySpeed(SEGMENT_TARGET.power, route.gradient(lo + (i + 0.5) * cell), p)));
  let best = { from: lo, to: Math.min(hi, lo + 400), gain: -Infinity };
  let j = 0, t = 0;
  for (let i = 0; i < n; i++) {
    while (j < n && t + cost[j] <= seconds) t += cost[j++];
    const from = lo + i * cell, to = lo + j * cell;
    const gain = route.elevation(to) - route.elevation(from);
    if (to - from >= 200 && gain > best.gain) best = { from, to, gain };
    t -= cost[i];
    if (j === i) j++;
    if (t < 0) t = 0;
  }
  return best;
}

/**
 * Where each named street runs along the route: [{n, from, to}] in order, from the OpenStreetMap roads
 * (each route point takes the name of the nearest listed street within 12 m).
 */
function streetRuns(route, roads, names) {
  const wanted = new Set(names);
  const segs = [];
  for (const road of roads) {
    if (!wanted.has(road.n)) continue;
    for (let i = 0; i + 3 < road.p.length; i += 2) segs.push([road.p[i], -road.p[i + 1], road.p[i + 2], -road.p[i + 3], road.n]);
  }
  const runs = [];
  for (let d = 0; d < route.length; d += 10) {
    const p = route.rawPoint(d);
    let name = null, bd = 12;
    for (const [ax, az, bx, bz, n] of segs) {
      const dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz || 1)));
      const dd = Math.hypot(p.x - ax - t * dx, p.z - az - t * dz);
      if (dd < bd) [bd, name] = [dd, n];
    }
    const last = runs[runs.length - 1];
    if (last && last.n === name) last.to = d + 10;
    else runs.push({ n: name, from: d, to: d + 10 });
  }
  return runs.filter((r) => r.n);
}

/** Medal for a time through a zone, or null. */
export function medalFor(seg, time) {
  if (!seg.medals) return null;
  if (time <= seg.medals.gold) return 'gold';
  if (time <= seg.medals.silver) return 'silver';
  if (time <= seg.medals.bronze) return 'bronze';
  return null;
}
