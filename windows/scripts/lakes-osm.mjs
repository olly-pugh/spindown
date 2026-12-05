// OpenStreetMap for the Lake District build, from the main OSM API (api.openstreetmap.org /map) in small tiles,
// converted to the shape of an Overpass `out geom` answer so build-lakes.mjs can use it like the Dales build uses
// Overpass. Used when the Overpass servers cannot be reached. Each tile is cached under cacheDir/osm-api/, and
// the requests are made one at a time with a pause between them (the API's usage policy).
// Map data © OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import path from 'node:path';

const API = 'https://api.openstreetmap.org/api/0.6/map.json';
const USER_AGENT = 'spindown-map-build/1.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tile(box, dir) {
  const key = [box.s, box.w, box.n, box.e].map((v) => v.toFixed(4)).join('_');
  const file = path.join(dir, `${key}.json`);
  if (fs.existsSync(file)) return [JSON.parse(fs.readFileSync(file, 'utf8'))];
  const url = `${API}?bbox=${box.w},${box.s},${box.e},${box.n}`;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(300_000) });
      if (res.status === 400) {
        // Too many nodes: split in four.
        const mlat = (box.s + box.n) / 2, mlon = (box.w + box.e) / 2;
        const parts = [];
        for (const b of [{ s: box.s, n: mlat, w: box.w, e: mlon }, { s: box.s, n: mlat, w: mlon, e: box.e }, { s: mlat, n: box.n, w: box.w, e: mlon }, { s: mlat, n: box.n, w: mlon, e: box.e }]) parts.push(...(await tile(b, dir)));
        return parts;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const json = JSON.parse(text);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, text);
      console.log(`OSM tile ${key}: ${json.elements.length} elements`);
      await sleep(1500);
      return [json];
    } catch (err) {
      if (attempt >= 4) throw new Error(`OSM API ${key}: ${err.message}`);
      await sleep(5000 * (attempt + 1));
    }
  }
}

/** Fetches `box` in tiles of about `size` degrees and returns {elements} like Overpass `out geom`. */
export async function osmApi(box, cacheDir, size = 0.03) {
  const dir = path.join(cacheDir, 'osm-api');
  const answers = [];
  for (let s = box.s; s < box.n - 1e-9; s += size) {
    for (let w = box.w; w < box.e - 1e-9; w += size * 1.4) {
      answers.push(...(await tile({ s: +s.toFixed(4), w: +w.toFixed(4), n: +Math.min(box.n, s + size).toFixed(4), e: +Math.min(box.e, w + size * 1.4).toFixed(4) }, dir)));
    }
  }
  const nodes = new Map(), ways = new Map(), rels = new Map();
  for (const a of answers) {
    for (const e of a.elements) {
      if (e.type === 'node') nodes.set(e.id, e);
      else if (e.type === 'way') ways.set(e.id, e);
      else if (e.type === 'relation') rels.set(e.id, e);
    }
  }
  const geomOf = (w) => w.nodes.map((id) => nodes.get(id)).map((n) => (n ? { lat: n.lat, lon: n.lon } : null));
  const elements = [];
  for (const n of nodes.values()) if (n.tags) elements.push({ type: 'node', id: n.id, lat: n.lat, lon: n.lon, tags: n.tags });
  for (const w of ways.values()) {
    const geometry = geomOf(w);
    if (geometry.some((g) => !g)) {
      // A way crossing the edge of the fetched area: keep the known part (it lies outside the box anyway).
      const keep = w.nodes.filter((id) => nodes.has(id));
      if (keep.length < 2) continue;
      elements.push({ type: 'way', id: w.id, nodes: keep, geometry: keep.map((id) => ({ lat: nodes.get(id).lat, lon: nodes.get(id).lon })), tags: w.tags ?? {} });
    } else elements.push({ type: 'way', id: w.id, nodes: w.nodes, geometry, tags: w.tags ?? {} });
  }
  for (const r of rels.values()) {
    const members = (r.members ?? []).map((m) => {
      if (m.type !== 'way') return { type: m.type, ref: m.ref, role: m.role };
      const w = ways.get(m.ref);
      return { type: 'way', ref: m.ref, role: m.role, geometry: w && !geomOf(w).some((g) => !g) ? geomOf(w) : undefined };
    });
    let minlat = Infinity, maxlat = -Infinity, minlon = Infinity, maxlon = -Infinity;
    for (const m of members) for (const g of m.geometry ?? []) [minlat, maxlat, minlon, maxlon] = [Math.min(minlat, g.lat), Math.max(maxlat, g.lat), Math.min(minlon, g.lon), Math.max(maxlon, g.lon)];
    elements.push({ type: 'relation', id: r.id, members, tags: r.tags ?? {}, bounds: Number.isFinite(minlat) ? { minlat, maxlat, minlon, maxlon } : undefined });
  }
  return { elements };
}
