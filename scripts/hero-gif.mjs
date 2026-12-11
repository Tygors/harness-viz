/**
 * Capture the 5.4 harness lesson as the README hero GIF, for both locales.
 *
 * Usage: npm run build && npm run preview -- --port 4173
 *        node scripts/hero-gif.mjs
 * Env: SHOT_BASE (default http://localhost:4173/harness-viz)
 *      GIF_FPS (default 8) · GIF_STEP (source frames per capture, default 4)
 *      GIF_WIDTH (default 960)
 */

import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const BASE = process.env.SHOT_BASE ?? 'http://localhost:4173/harness-viz';
const FPS = Number(process.env.GIF_FPS ?? 8);
const STEP = Number(process.env.GIF_STEP ?? 4);
const WIDTH = Number(process.env.GIF_WIDTH ?? 960);
const W = 1600;
const H = 900;
const LAST_FRAME = 285; // last stable frame of 5.4 harness
const TMP = '/tmp/hv-hero';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function launchChrome(port) {
  return spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${W},${H}`,
      `--remote-debugging-port=${port}`,
      `--user-data-dir=/tmp/hv-hero-chrome-${port}`,
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
}

async function connect(port) {
  let target;
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try {
      const list = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json());
      target = list.find((t) => t.type === 'page');
      if (target) break;
    } catch {
      /* retry */
    }
  }
  if (!target) throw new Error('no CDP target');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const mid = ++id;
      pending.set(mid, resolve);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  return { ws, send };
}

async function main() {
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync('docs', { recursive: true });

  const port = 9800 + Math.floor(Math.random() * 100);
  const chrome = launchChrome(port);
  const { ws, send } = await connect(port);
  const evalJS = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result?.result?.value;
  };
  const waitFor = async (selector) => {
    for (let i = 0; i < 120; i++) {
      if (await evalJS(`!!document.querySelector(${JSON.stringify(selector)})`)) return;
      await sleep(100);
    }
    throw new Error(`timeout waiting for ${selector}`);
  };
  const seek = async (frame) => {
    const ok = await evalJS(`(() => {
      const el = document.querySelector('input.wb-progress');
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, ${JSON.stringify(String(frame))});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    if (!ok) throw new Error('progress input missing');
    await sleep(90);
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (const locale of ['en', 'zh']) {
    const dir = `${TMP}/${locale}`;
    mkdirSync(dir, { recursive: true });
    await send('Page.navigate', { url: `${BASE}/#/${locale}/a/harness` });
    await waitFor('.workbench');
    await sleep(1400);

    let n = 0;
    for (let f = 0; f <= LAST_FRAME; f += STEP) {
      await seek(f);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(`${dir}/f${String(n).padStart(3, '0')}.png`, Buffer.from(shot.result.data, 'base64'));
      n++;
    }
    console.log(`${locale}: captured ${n} frames`);

    const out = `docs/harness.${locale}.gif`;
    const ff = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-framerate',
        String(FPS),
        '-i',
        `${dir}/f%03d.png`,
        '-filter_complex',
        `[0:v]scale=${WIDTH}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3`,
        '-loop',
        '0',
        out,
      ],
      { stdio: 'inherit' },
    );
    if (ff.status !== 0) throw new Error(`ffmpeg failed for ${out}`);
    console.log(`wrote ${out}`);
  }

  ws.close();
  chrome.kill();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
