// Screenshot driver (scratch): node shots.cjs spec.json outdir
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
    await page.getByRole('button', { name: /Menu/ }).click();
    await sleep(900);
  };

  // ---- Steps from a JSON spec: {setup: [...steps], steps: [...]} where a step is {js, arg, wait, shot, power, log} ----
  page.on('console', (m) => { if (m.type() === 'error' || /ERROR|shader/i.test(m.text())) console.log('console:', m.text().slice(0, 1500)); });
  const spec = JSON.parse(fs.readFileSync(args[0], 'utf8'));
  const out = path.resolve(args[1] || 'shots');
  fs.mkdirSync(out, { recursive: true });
  await waitFor(() => window.__spindownApp.trainer.state.kind === 'streaming', 30000);
  await W(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'World').click());
  await waitFor(() => !!document.querySelector('.mcard') || [...document.querySelectorAll('button')].some((b) => /Menu/.test(b.textContent)), 120000);
  if (!(await page.locator('.mcard').count())) await W(() => [...document.querySelectorAll('button')].find((b) => /Menu/.test(b.textContent)).click());
  await waitFor(() => !!document.querySelector('.mcard'), 60000);
  if (spec.season) await W((s) => { window.__forceSeason = s; }, spec.season);
  await W((t) => [...document.querySelectorAll('.mcard')].find((b) => b.textContent.includes(t)).click(), spec.card || 'Lake District');
  await waitFor(() => window.__spindownWorld.sim && window.__spindownWorld.scene?.route, 60000);
  await sleep(4000);
  ctl.power = 220;
  for (const s of spec.steps) {
    if (s.power != null) ctl.power = s.power;
    if (s.js) {
      const v = await W(new Function('arg', s.js), s.arg ?? null).catch((e) => `ERR ${e.message}`);
      if (s.log !== false && v !== undefined) console.log(JSON.stringify(v));
    }
    if (s.wait) await sleep(s.wait);
    if (s.shot) { await page.screenshot({ path: path.join(out, `${s.shot}.png`) }); console.log('shot', s.shot); }
  }
  ctl.stop = true;
  await app.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
