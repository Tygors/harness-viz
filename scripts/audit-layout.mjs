/**
 * Layout + readability audit for every atom × locale × step × width.
 *
 * Errors:
 *  - horizontal document overflow
 *  - desktop page scroll
 *  - overlap between workbench panes
 *  - text leaving the scene viewport
 *  - overlapping text leaves
 *  - clipped non-ellipsis text
 *
 * Warnings (printed, do not fail the run):
 *  - visible text below 11px
 *  - content fill ratio below 0.55 (split) / 0.60 (figure)
 *  - scene title duplicating the active tab title
 *  - near-misaligned same-width siblings (3–5px)
 *
 * Usage: node scripts/audit-layout.mjs
 * Env: AUDIT_BASE, AUDIT_WIDTHS, AUDIT_ATOMS, AUDIT_OUT
 */

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.AUDIT_BASE ?? 'http://localhost:4173/harness-viz';
const WIDTHS = (process.env.AUDIT_WIDTHS ?? '1440,1366,1180,1024,800')
  .split(',')
  .map(Number)
  .filter(Boolean);
const OUT = process.env.AUDIT_OUT ?? '/tmp/hv-audit';
const HEIGHT = Number(process.env.AUDIT_HEIGHT ?? 900);

const ALL_ATOMS = [
  'ai-map',
  'next-token',
  'tokenization',
  'bpe',
  'embedding',
  'position',
  'attention',
  'transformer-block',
  'logits-sampling',
  'kv-cache',
  'train-data',
  'cross-entropy',
  'backprop',
  'optimizers',
  'scale',
  'dense-moe',
  'distill-quant',
  'train-step',
  'open-weights',
  'api',
  'prompt-template',
  'context-window',
  'hallucination',
  'memory',
  'rag',
  'lora',
  'tool-use',
  'react',
  'harness',
  'mcp',
  'workflow-vs-agent',
  'skills',
  'subagents',
  'vibe-coding',
  'base-instruct',
  'reasoning',
  'multimodal',
  'diffusion',
  'eval',
  'map',
  'deepseek',
  'agi-world',
  'new-terms',
];
const ATOMS = process.env.AUDIT_ATOMS
  ? process.env.AUDIT_ATOMS.split(',').map((s) => s.trim()).filter(Boolean)
  : ALL_ATOMS;
const LOCALES = ['en', 'zh'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const AUDIT = `(() => {
  const issues = [];
  const warnings = [];
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
  const inter = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.x, b.x); const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return w > 0 && h > 0 ? w * h : 0; };
  const visible = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05; };
  const q = (s) => document.querySelector(s);
  const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9一-鿿]/g, '');

  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth + 2) {
    issues.push({ type: 'h-overflow', detail: doc.scrollWidth + ' > ' + doc.clientWidth });
  }
  const appShell = innerWidth > 1180 && (innerHeight > 800 || innerWidth > 1400);
  if (appShell && doc.scrollHeight > doc.clientHeight + 2) {
    issues.push({ type: 'page-scroll', detail: doc.scrollHeight + ' > ' + doc.clientHeight });
  }

  const parts = ['.viz', '.wb-editor', '.wb-preview-bar', '.wb-status']
    .map((s) => [s, q(s)])
    .filter(([, el]) => el && visible(el))
    .map(([name, el]) => ({ name, r: rect(el) }));
  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      const area = inter(parts[i].r, parts[j].r);
      if (area > 4) {
        issues.push({ type: 'pane-overlap', detail: parts[i].name + ' ∩ ' + parts[j].name + ' = ' + Math.round(area) + 'px²' });
      }
    }
  }

  const viz = q('.viz');
  if (!viz) return { issues: [{ type: 'no-viz' }], warnings: [] };
  const vizR = rect(viz);
  const wb = q('.workbench');
  if (wb && (wb.scrollWidth > wb.clientWidth + 2 || wb.scrollHeight > wb.clientHeight + 2)) {
    issues.push({ type: 'stage-scroll', detail: wb.scrollWidth + 'x' + wb.scrollHeight + ' vs ' + wb.clientWidth + 'x' + wb.clientHeight });
  }

  // Some scenes draw an opaque mid-scene overlay; audit only the topmost one.
  let root = viz;
  let overlay = null;
  for (const el of viz.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'absolute' && cs.position !== 'fixed') continue;
    const r = rect(el);
    const cover = (r.w * r.h) / Math.max(1, vizR.w * vizR.h);
    if (cover < 0.45) continue;
    if (!cs.backgroundColor || cs.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
    overlay = el;
  }
  if (overlay) root = overlay;

  const texts = [...root.querySelectorAll('*')]
    .filter((el) => {
      if (!visible(el)) return false;
      const t = (el.textContent || '').trim();
      if (!t) return false;
      if ([...el.children].some((c) => (c.textContent || '').trim())) return false;
      if (el.closest('input, textarea, select')) return false;
      const r = rect(el);
      if (r.w < 2 || r.h < 2) return false;
      return true;
    })
    .map((el) => {
      const cs = getComputedStyle(el);
      return {
        text: (el.textContent || '').trim().slice(0, 48),
        r: rect(el),
        fs: parseFloat(cs.fontSize),
        clip: !el.ownerSVGElement && el.scrollWidth > el.clientWidth + 2 && el.clientHeight > 0 && cs.textOverflow !== 'ellipsis',
      };
    });

  for (const t of texts) {
    if (t.r.x < vizR.x - 4 || t.r.right > vizR.right + 4 || t.r.y < vizR.y - 4 || t.r.bottom > vizR.bottom + 4) {
      issues.push({ type: 'outside-viz', text: t.text, detail: Math.round(t.r.x) + ',' + Math.round(t.r.y) + ' ' + Math.round(t.r.w) + 'x' + Math.round(t.r.h) });
    }
    if (t.clip) issues.push({ type: 'text-clip', text: t.text });
  }

  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      const area = inter(a.r, b.r);
      const minArea = Math.min(a.r.w * a.r.h, b.r.w * b.r.h);
      if (area > minArea * 0.3 + 6) {
        issues.push({ type: 'text-overlap', detail: '"' + a.text + '" ∩ "' + b.text + '" = ' + Math.round(area) + 'px²' });
      }
    }
  }

  const small = [...new Set(texts.filter((t) => t.fs < 11).map((t) => t.text))];
  if (small.length) {
    warnings.push({
      type: 'small-text',
      detail: small.length + ' leaves <11px',
      text: small.slice(0, 4).join(' | '),
    });
  }

  if (!overlay) {
    const cells = new Uint8Array(12 * 8);
    const mark = (r) => {
      const x0 = Math.max(0, Math.floor(((r.x - vizR.x) / vizR.w) * 12));
      const x1 = Math.min(11, Math.floor(((r.right - vizR.x) / vizR.w) * 12));
      const y0 = Math.max(0, Math.floor(((r.y - vizR.y) / vizR.h) * 8));
      const y1 = Math.min(7, Math.floor(((r.bottom - vizR.y) / vizR.h) * 8));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cells[y * 12 + x] = 1;
    };
    for (const t of texts) mark(t.r);
    for (const el of root.querySelectorAll('*')) {
      if (el === root || !visible(el)) continue;
      if (el.closest('svg')) continue;
      const cs = getComputedStyle(el);
      const r = rect(el);
      if (r.w < 4 || r.h < 4) continue;
      const cover = (r.w * r.h) / Math.max(1, vizR.w * vizR.h);
      if (cover > 0.9) continue;
      const hasBg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none';
      const hasBorder = parseFloat(cs.borderTopWidth) > 0;
      if (hasBg || hasBorder) mark(r);
    }
    const fill = cells.reduce((a, b) => a + b, 0) / cells.length;
    const isFigure = wb && wb.classList.contains('is-figure');
    const threshold = isFigure ? 0.6 : 0.55;
    if (fill < threshold) {
      warnings.push({ type: 'low-fill', detail: fill.toFixed(2) + ' < ' + threshold });
    }
  }

  const tabTitle = q('.wb-tab.is-active .wb-tab-title')?.textContent ?? '';
  const tn = norm(tabTitle);
  if (tn.length >= 6) {
    for (const t of texts) {
      const sn = norm(t.text);
      if (sn.length < 6 || sn.length < tn.length * 0.85) continue;
      if (sn === tn || sn.includes(tn) || tn.includes(sn)) {
        warnings.push({ type: 'duplicate-title', text: t.text, detail: tabTitle.trim() });
        break;
      }
    }
  }

  let alignFlagged = false;
  for (const parent of [root, ...root.querySelectorAll('*')]) {
    if (alignFlagged) break;
    const kids = [...parent.children].filter((el) => {
      if (!visible(el) || el.closest('svg')) return false;
      const r = rect(el);
      if (r.w < vizR.w * 0.25 || r.h < 24) return false;
      if (parseFloat(getComputedStyle(el).opacity) < 0.99) return false;
      return true;
    });
    const byWidth = new Map();
    for (const el of kids) {
      const r = rect(el);
      const key = Math.round(r.w);
      if (!byWidth.has(key)) byWidth.set(key, new Set());
      byWidth.get(key).add(Math.round(r.x));
    }
    for (const leftsSet of byWidth.values()) {
      const lefts = [...leftsSet].sort((a, b) => a - b);
      for (let i = 0; i < lefts.length; i++) {
        for (let j = i + 1; j < lefts.length; j++) {
          const d = lefts[j] - lefts[i];
          if (d >= 3 && d <= 5) {
            warnings.push({ type: 'near-align', detail: 'siblings left ' + lefts[i] + ' vs ' + lefts[j] });
            alignFlagged = true;
            break;
          }
        }
        if (alignFlagged) break;
      }
      if (alignFlagged) break;
    }
  }

  const stepText = q('.wb-status-step b')?.textContent ?? '';
  return {
    title: document.title,
    step: Number(stepText.split('/')[0] || 0),
    width: innerWidth,
    layout: wb && wb.classList.contains('is-figure') ? 'figure' : 'split',
    issues,
    warnings,
  };
})()`;

function launchChrome(port) {
  return spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${WIDTHS[0] ?? 1440},${HEIGHT}`,
      `--remote-debugging-port=${port}`,
      `--user-data-dir=/tmp/hv-audit-chrome-${port}`,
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
  const port = 9700 + Math.floor(Math.random() * 200);
  const chrome = launchChrome(port);
  const { ws, send } = await connect(port);
  const evalJS = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result?.result?.value;
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: WIDTHS[0] ?? 1440,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  });

  const report = [];
  const failures = [];
  let warningStates = 0;

  for (const width of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });
    for (const locale of LOCALES) {
      for (const slug of ATOMS) {
        const url = `${BASE}/#/${locale}/a/${slug}`;
        await send('Page.navigate', { url });
        for (let i = 0; i < 80; i++) {
          if ((await evalJS('document.readyState')) === 'complete') break;
          await sleep(150);
        }
        for (let i = 0; i < 80; i++) {
          if (await evalJS('!!document.querySelector(".viz")')) break;
          await sleep(100);
        }
        await sleep(700);
        const steps = await evalJS('document.querySelectorAll(".wb-step-select option").length');
        for (let step = 0; step < steps; step++) {
          await evalJS(`(() => { const s = document.querySelector('.wb-step-select'); if (!s) return false; s.value = '${step}'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
          await sleep(420);
          const res = await evalJS(AUDIT);
          const row = { width, locale, slug, step: step + 1, ...res };
          report.push(row);
          if (res.warnings?.length) warningStates++;
          if (res.issues.length) {
            failures.push(row);
            const key = `${width}-${locale}-${slug}-${step + 1}`;
            const shot = await send('Page.captureScreenshot', { format: 'png' });
            writeFileSync(`${OUT}/${key}.png`, Buffer.from(shot.result.data, 'base64'));
          }
        }
      }
    }
    console.log(`width ${width} done`);
  }

  writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
  console.log(`\nAudited ${report.length} page-states, ${failures.length} flagged, ${warningStates} with warnings.`);
  for (const f of failures.slice(0, 120)) {
    console.log(
      `[${f.width}px ${f.locale} ${f.slug} step ${f.step}] ` +
        f.issues.map((i) => `${i.type}${i.text ? `:${i.text}` : ''}${i.detail ? `(${i.detail})` : ''}`).join(' | '),
    );
  }
  if (failures.length > 120) console.log(`... ${failures.length - 120} more in report.json`);

  ws.close();
  chrome.kill('SIGKILL');
  process.exitCode = failures.length ? 1 : 0;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
