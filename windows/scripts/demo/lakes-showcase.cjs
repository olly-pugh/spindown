// Lake District showcase (scratch): the best bits of the Keswick, Honister and Newlands loop and every World feature.
// Bluetooth, so packets go through the real connection, decoding and recording code) and plays a scripted
// session: free ride in York, cameras, a power-up, a speed-zone sprint, the Yorkshire Dales climb and
// descent, then the 30-minute York Grand Prix (start and finish at real speed, the middle sped up) with its
// leaderboard, and the garage and progress screens. Captions explain what the "rider" is doing.
//
//   npm run demo                      watch it live
//   npm run demo -- --record <dir>    also save a video (.webm) of the window
//
// Development and demonstration only: nothing here ships in the installer.
const { _electron: electron } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');

const APP = path.join(__dirname, '..', '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const recordDir = args.includes('--record') ? path.resolve(args[args.indexOf('--record') + 1] || 'demo-video') : null;
const SIZE = { width: 1440, height: 900 };

async function main() {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'spindown-demo-'));
  fs.writeFileSync(path.join(data, 'settings.json'), JSON.stringify({
    onboarded: true, autoConnect: true, trainerID: 'AA:BB:CC:DD:EE:01', trainerName: 'inRide 4F2A', hrmID: 'AA:BB:CC:DD:EE:02', hrmName: 'Polar H9 1A2B3C4D', ftp: 240,
  }));
  if (recordDir) fs.mkdirSync(recordDir, { recursive: true });
  const app = await electron.launch({
    executablePath: require('electron'),
    args: [APP],
    env: { ...process.env, SPINDOWN_USER_DATA: data, SPINDOWN_TEST_PRELOAD: path.join(__dirname, 'simulated-trainer-preload.cjs') },
    recordVideo: recordDir ? { dir: recordDir, size: SIZE } : undefined,
  });
  const page = await app.firstWindow();
  await page.waitForFunction(() => !!window.__spindownApp && !!window.__fake, null, { timeout: 30000 });
  await app.evaluate(({ BrowserWindow }, s) => {
    const w = BrowserWindow.getAllWindows()[0];
    w.unmaximize();
    w.setContentSize(s.width, s.height);
    w.center();
  }, SIZE);

  // ---- The simulated trainer: inRide packets at 1 Hz for a target power, plus heart rate ----
  const { InRideSimulator } = await import(path.join(APP, 'src/core/sensors.js'));
  const { powerForSpeed } = await import(path.join(APP, 'src/core/decoder.js'));
  const speedFor = (watts) => {
    if (watts <= 0) return 0;
    let lo = 0, hi = 95;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (powerForSpeed(mid, 1.75) < watts) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  const sim = new InRideSimulator();
  const ctl = { power: 0, cadence: 90, stop: false };
  let hr = 95;
  const announced = new Set();
  (async () => {
    let next = Date.now();
    while (!ctl.stop) {
      try {
        const p = await page.evaluate(() => window.__fake.take());
        if (p && !announced.has(p.id)) {
          announced.add(p.id);
          const list = await page.evaluate((options) => {
            const f = window.__fake;
            const has = (svc) => (options.filters || []).some((x) => (x.services || []).some((s) => String(s).toLowerCase() === svc));
            const out = [];
            if (!f.inride.gatt.connected && (options.acceptAllDevices || has('e9410100-b434-446b-b5cc-36592fc4c724') || (options.filters || []).some((x) => x.namePrefix && f.inride.name.startsWith(x.namePrefix)))) out.push({ deviceId: f.inride.chooserId, deviceName: f.inride.name });
            if (!f.strap.gatt.connected && (options.acceptAllDevices || has('6157') || has('heart_rate'))) out.push({ deviceId: f.strap.chooserId, deviceName: f.strap.name });
            return out;
          }, p.options);
          if (list.length) {
            await app.evaluate(({ BrowserWindow }, { list, id }) => {
              const wc = BrowserWindow.getAllWindows()[0].webContents;
              wc.emit('select-bluetooth-device', { preventDefault() {} }, list, (chosen) => wc.executeJavaScript(`window.__fake.resolve(${id}, ${JSON.stringify(chosen)})`));
            }, { list, id: p.id });
          } else announced.delete(p.id);
        }
        if (Date.now() >= next) {
          next += 1000;
          if (Date.now() > next + 2000) next = Date.now() + 1000;
          const watts = Math.max(0, (typeof ctl.power === 'function' ? ctl.power() : ctl.power) + (Math.random() - 0.5) * 8);
          hr += ((95 + watts * 0.28) - hr) * 0.06;
          await page.evaluate(({ b, h }) => { window.__fake.powerChar.emit(b); window.__fake.hrChar.emit([0x06, h]); }, { b: sim.nextPacket(speedFor(watts), watts > 20 ? ctl.cadence : 0), h: Math.round(hr) });
        }
      } catch {
        // window busy or closing
      }
      await sleep(100);
    }
  })();

  // ---- Helpers ----
  const W = (fn, arg) => page.evaluate(fn, arg);
  const started = Date.now();
  const caption = (text, sub = '') => (text && console.log(`[${((Date.now() - started) / 1000).toFixed(0)} s] ${text}`), W(([t, s]) => {
    let el = document.getElementById('demo-caption');
    if (!el) {
      el = document.createElement('div');
      el.id = 'demo-caption';
      el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:9999;background:rgba(0,0,0,0.78);color:#fff;padding:10px 20px;border-radius:12px;font:600 19px Segoe UI,system-ui,sans-serif;text-align:center;pointer-events:none;max-width:70%;box-shadow:0 6px 24px rgba(0,0,0,0.4)';
      document.body.appendChild(el);
    }
    el.innerHTML = t ? `${t}${s ? `<div style="font-weight:500;font-size:14px;color:#cfd3da;margin-top:3px">${s}</div>` : ''}` : '';
    el.style.display = t ? 'block' : 'none';
  }, [text, sub]));
  const camera = (c) => W((c) => { window.__spindownWorld.profile.settings.camera = c; }, c);
  const timeScale = (k) => W((k) => { window.__spindownWorld.timeScale = k; }, k);
  const teleport = (fraction, speed = 9) => W(([f, v]) => { const s = window.__spindownWorld.sim; s.player.d = Math.floor(s.player.d / s.route.length) * s.route.length + f * s.route.length; s.player.v = v; s.lapStart = null; }, [fraction, speed]);
  const waitFor = async (fn, ms, arg) => {
    const until = Date.now() + ms;
    while (Date.now() < until) {
      if (await W(fn, arg)) return true;
      await sleep(250);
    }
    return false;
  };
  const menu = async () => {
    await W(() => [...document.querySelectorAll('button')].find((b) => /Menu/.test(b.textContent))?.click());
    await sleep(900);
  };

  // ---- Showcase helpers ----
  const G = (fn, arg) => W(fn, arg);
  const click = (sel, text) => W(([s, t]) => { const el = [...document.querySelectorAll(s)].find((b) => b.textContent.includes(t)); if (el) el.click(); return !!el; }, [sel, text]);
  const L = () => W(() => window.__spindownWorld.sim.route.length);
  const mark = (name) => W((n) => window.__spindownWorld.sim.route.landmarks.find((m) => m.name === n)?.at ?? null, name);
  const segment = (id) => W((i) => { const s = window.__spindownWorld.sim.route.segments.find((x) => x.id === i); return s && { from: s.from, to: s.to, name: s.name }; }, id);
  const goTo = (d, v = 9) => W(([d, v]) => { const s = window.__spindownWorld.sim; s.player.d = Math.floor(s.player.d / s.route.length) * s.route.length + d; s.player.v = v; }, [d, v]);
  const fact = () => W(() => { const c = window.__spindownWorld.commentary; if (c) { c.current = null; c.next = c.clock; } });
  const weather = (time, w) => W(([t, w]) => window.__spindownWorld.scene.setAtmosphere(t, w), [time, w]);
  // Put a named rider just ahead of you, slow (you pass them) or just behind, fast (they pass you).
  const plant = (name, offset, watts) => W(([n, off, w]) => {
    const s = window.__spindownWorld.sim;
    const b = s.riders.find((r) => r.name === n);
    if (!b) return false;
    b.d = s.player.d + off;
    b.v = Math.max(1, s.player.v + (off > 0 ? -3 : 3));
    b.demoPower = b.fixedPower;
    b.fixedPower = w;
    b.quipAt = -1e9;
    s.lastQuipAt = -1e9;
    b.wasAhead = off > 0;
    return true;
  }, [name, offset, watts]);
  const release = (name) => W((n) => { const b = window.__spindownWorld.sim.riders.find((r) => r.name === n); if (b) b.fixedPower = b.demoPower ?? null; }, name);
  const newRide = async (season) => {
    await W((s) => { window.__forceSeason = s; }, season);
    await menu();
    await sleep(800);
    await click('.mcard', 'Lake District');
    await waitFor(() => window.__spindownWorld.sim?.route?.id === 'lakes' && !document.querySelector('.menu-backdrop'), 120000);
    await sleep(2500);
  };

  // ---- Script ----
  await waitFor(() => window.__spindownApp.trainer.state.kind === 'streaming', 30000);
  await W(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'World').click());
  await waitFor(() => !!document.querySelector('.mcard') || [...document.querySelectorAll('button')].some((b) => /Menu/.test(b.textContent)), 120000);
  if (!(await page.locator('.mcard').count())) await menu();
  await waitFor(() => !!document.querySelector('.mcard'), 60000);
  await caption('Spindown World · Lake District showcase', 'Simulated Kinetic trainer and heart-rate strap, through the app\'s real Bluetooth code');
  await sleep(4500);
  await W(() => { window.__forceSeason = 'summer'; });
  await caption('The menu: three real worlds, races, workouts, garage, segments and progress', 'Choosing the Lake District…');
  await sleep(3000);
  await click('.mcard', 'Lake District');
  await waitFor(() => window.__spindownWorld.sim?.route?.id === 'lakes', 120000);
  await waitFor(() => !!window.__spindownWorld.scene?.route, 120000);
  ctl.power = 0;
  await sleep(1500);

  // 1. Keswick: the start, the crowd, the riders, a hello.
  const riders = await W(() => window.__spindownWorld.sim.riders.filter((r) => !r.isPlayer && !r.pacer && !r.isGhost).length);
  await caption('Keswick: the start line by the Moot Hall', `${riders} riders out on the loop today, every one of them riding the same way round`);
  await camera('cinematic');
  await sleep(6000);
  await camera('chase');
  ctl.power = () => 225 + 20 * Math.sin(Date.now() / 7000);
  await caption('Start pedalling and the ride begins', 'The nearest regular says hello: speech bubbles over the riders who have something to say');
  await sleep(9000);
  await caption('Mark Potts: exactly 450 W, everywhere, always', 'He comes past early in a trail of fire');
  await waitFor(() => { const s = window.__spindownWorld.sim; const m = s.riders.find((r) => r.name === 'Mark Potts'); return m && s.relativeD(m) > 25; }, 30000);
  await camera('close');
  await sleep(5000);
  await camera('chase');

  // 2. Derwentwater and Cat Bells: the fells, a fact, a quip.
  await goTo((await mark('Cat Bells')) - 250, 9);
  await caption('Under Cat Bells, above Derwentwater', 'Fells from the real terrain: bracken, moor grass, crags and scree, gullies and becks');
  await camera('aerial');
  await sleep(8000);
  await camera('side');
  await fact();
  await caption('Facts about the area pop up just above the profile', 'A different one each time, never the same twice in a ride');
  await sleep(9000);
  await camera('chase');
  await plant('Rory Stewart', 22, 90);
  await caption('Catching Rory Stewart', 'Characters say something as you pass them…');
  await waitFor(() => window.__spindownWorld.eventLog.some((e) => e.type === 'quip' && e.name === null) || window.__spindownWorld.sim.riders.find((r) => r.name === 'Rory Stewart')?.quip, 15000);
  await sleep(4500);
  await release('Rory Stewart');
  await plant('Boris Johnson', -18, 650);
  await caption('…and as they pass you', 'Forty-odd characters and all the regulars, each with their own lines and kit');
  await sleep(6500);
  await release('Boris Johnson');

  // 3. Grange and the Jaws of Borrowdale.
  await goTo((await mark('Grange')) - 120, 9);
  ctl.power = 230;
  await caption('Grange-in-Borrowdale', 'Slate and whitewashed cottages, oak woods and dry-stone walls');
  await camera('side');
  await sleep(7000);
  await goTo((await mark('Castle Crag')) - 150, 9);
  await camera('cinematic');
  await caption('Castle Crag and the Jaws of Borrowdale');
  await sleep(8000);
  await camera('chase');

  // 4. A speed zone: the Borrowdale Sprint.
  const sprint = await segment('borrowdale-sprint');
  await goTo(sprint.from - 160, 10);
  ctl.power = 280;
  await caption(`Coming up: ${sprint.name}`, 'A timed speed zone with bronze, silver and gold, and your PR');
  await sleep(5500);
  ctl.power = 560;
  await camera('close');
  await caption('Sprint! 560 W');
  await waitFor((n) => window.__spindownWorld.eventLog.some((e) => e.type === 'segment-end' && e.name === n), 60000, sprint.name);
  ctl.power = 220;
  await camera('chase');
  await caption('Medal, PR and XP', 'Every segment keeps your attempts, with the date, power and heart rate');
  await sleep(6000);

  // 5. A power-up.
  const spot = await W(() => { const s = window.__spindownWorld.sim; const at = s.route.wrap(s.player.d); return s.spots.map((x) => x.at).find((a) => a > at + 150) ?? s.spots[0].at; });
  await goTo(spot - 110, 9);
  await caption('Ride through a gift to pick up a power-up');
  await waitFor(() => window.__spindownWorld.sim.player.held.length > 0, 25000);
  await sleep(1200);
  await caption('Power-up collected', 'Space (or a click) uses it: tailwinds, a Builder\'s Brew, the Hill Hopper and more');
  await sleep(2500);
  await page.keyboard.press('Space');
  await sleep(4500);

  // 6. Honister Pass: the King of the Mountain, sped up.
  const kom = await segment('honister-kom');
  await goTo(kom.from - 120, 6);
  ctl.power = 330;
  await caption('Honister Pass: the King of the Mountain', 'The climb\'s own leaderboard on the left: every attempt you\'ve made, live gaps');
  await sleep(7000);
  await camera('side');
  await timeScale(5);
  await caption('Climbing at 330 W, sped up 5×', 'Gradient changes your speed; the trainer does the rest');
  await waitFor((n) => window.__spindownWorld.eventLog.some((e) => e.type === 'segment-end' && e.name === n), 200000, kom.name);
  await timeScale(1);
  ctl.power = 200;
  await camera('chase');
  await caption('Over the top of Honister', 'The slate mine and Honister Crag; Buttermere ahead');
  await sleep(7000);
  await goTo((await mark('Fleetwith Pike')) - 100, 15);
  ctl.power = 120;
  await camera('cinematic');
  await caption('Down to Gatesgarth under Fleetwith Pike', 'Freewheeling: legs stop, speed builds on the descent');
  await sleep(9000);

  // 7. Buttermere in evening light; the pacers.
  await weather('evening', 'fair');
  await goTo((await mark('Buttermere')) - 80, 9);
  ctl.power = 210;
  await camera('aerial');
  await caption('Buttermere in the evening light', 'Morning, midday or evening; fair, overcast or rain');
  await sleep(9000);
  await camera('chase');
  await W(() => { const s = window.__spindownWorld.sim; const p = s.riders.find((r) => r.pacer && r.pacer.watts === 210); if (p) { s.player.d = p.d - 12; s.player.v = p.v; } });
  await caption('The pacers: glowing riders who hold exactly their watts', 'From 150 W to 250 W. Sit with one to ride a steady effort');
  await sleep(9000);

  // 8. Newlands Hause and Moss Force, in the rain.
  await weather('midday', 'rain');
  await goTo((await mark('Moss Force')) - 200, 6);
  ctl.power = 300;
  await caption('Up to Newlands Hause in the rain', 'Moss Force waterfall beside the road');
  await camera('side');
  await sleep(9000);
  await camera('first');
  await caption('Rider\'s-eye camera');
  await sleep(6000);
  await weather('morning', 'fair');
  await camera('chase');

  // 9. Seasons, and carrying on where you stopped.
  await caption('Every ride in the Lakes picks a season…', 'and the Lakes carry on where your last ride stopped');
  await sleep(4000);
  await newRide('autumn');
  ctl.power = 210;
  await caption('Autumn: russet bracken and gold oaks', 'A new ride, carrying on from Newlands');
  await goTo((await mark('Stair')) - 150, 9);
  await camera('aerial');
  await sleep(9000);
  await camera('chase');
  await newRide('winter');
  ctl.power = 210;
  await goTo((await mark('Top of Honister')) - 250, 7);
  await caption('Winter: snow on the tops, frost in the valleys', 'Bare trees, and the fells white above Honister');
  await camera('cinematic');
  await sleep(11000);
  await camera('chase');

  // 10. Back into Keswick, then the menus.
  await goTo((await L()) - 600, 9);
  await caption('Back over the Derwent into Keswick', 'A full lap: 41 km and about 900 m of climbing');
  await sleep(8000);
  await menu();
  await click('button', 'Segments');
  await caption('Segments: every timed stretch, with each attempt dated', 'Time, power and heart rate for each one');
  await sleep(7000);
  await page.keyboard.press('Escape');
  await sleep(600);
  if (!(await page.locator('.mcard').count())) await menu();
  await click('button', 'Progress');
  await caption('Progress: level, challenges, achievements, PRs and medals');
  await sleep(7000);
  await page.keyboard.press('Escape');
  await sleep(600);
  if (!(await page.locator('.mcard').count())) await menu();
  await click('button', 'Garage');
  await caption('The garage: jerseys, helmets, wheels and bikes unlock as you level up');
  await sleep(7000);
  await click('button', 'Done');
  await sleep(500);
  await W(() => { const m = document.querySelector('.menu-backdrop'); if (m) [...document.querySelectorAll('button')].find((b) => /Close|✕/.test(b.textContent))?.click(); });
  ctl.power = () => 215 + 20 * Math.sin(Date.now() / 8000);
  await caption('That\'s the tour', 'The rider keeps going at about 210 W: change cameras or explore. Close the window to stop.');
  await sleep(9000);
  await caption('');
  await new Promise((r) => app.on('close', r));
  ctl.stop = true;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
