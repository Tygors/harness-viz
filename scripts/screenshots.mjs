/**
 * Capture README screenshots for both locales.
 *
 * Usage: npm run build && npm run preview -- --port 4173
 *        node scripts/screenshots.mjs
 * Env: SHOT_BASE (default http://localhost:4173/harness-viz)
 */

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.SHOT_BASE ?? 'http://localhost:4173/harness-viz';
const OUT = 'docs';
const HOME = { width: 1600, height: 1000 };
const STAGE = { width: 1600, height: 900 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function launchChrome(port) {
  return spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${HOME.width},${HOME.height}`,
      `--remote-debugging-port=${port}`,
      `--user-data-dir=/tmp/hv-shot-chrome-${port}`,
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
  mkdirSync(OUT, { recursive: true });
  const port = 9900 + Math.floor(Math.random() * 100);
  const chrome = launchChrome(port);
  const { ws, send } = await connect(port);
  const evalJS = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result?.result?.value;
  };
  const resize = (width, height) =>
    send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const waitFor = async (selector) => {
    for (let i = 0; i < 100; i++) {
      if (await evalJS(`!!document.querySelector(${JSON.stringify(selector)})`)) return;
      await sleep(100);
    }
    throw new Error(`timeout waiting for ${selector}`);
  };
  const shoot = async (file) => {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(`${OUT}/${file}`, Buffer.from(shot.result.data, 'base64'));
    console.log(`wrote ${OUT}/${file}`);
  };

  await send('Runtime.enable');
  await send('Page.enable');

  for (const locale of ['en', 'zh']) {
    await resize(HOME.width, HOME.height);
    await send('Page.navigate', { url: `${BASE}/#/${locale}` });
    await waitFor('.console-page');
    await sleep(1500);
    await shoot(`screenshot.${locale}.png`);

    await resize(STAGE.width, STAGE.height);
    await send('Page.navigate', { url: `${BASE}/#/${locale}/a/attention` });
    await waitFor('.workbench');
    await sleep(800);
    await evalJS("(() => { const s = document.querySelector('.wb-step-select'); if (!s) return false; s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await sleep(1200);
    await shoot(`stage.${locale}.png`);
  }

  ws.close();
  chrome.kill();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
