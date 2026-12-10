/**
 * Merge the 3.6 Kaggle output into site data.
 *
 * Usage: scripts/kaggle.sh kernels output tygors/harness-viz-base-instruct -p /tmp/base-instruct-out
 *        node scripts/merge-base-instruct.mjs /tmp/base-instruct-out/base-instruct.json
 *
 * Trainer sources are curated into meta.ts; drop the full texts so the
 * client bundle only carries the real run outputs.
 */

import { readFileSync, writeFileSync } from 'node:fs';

const rawPath = process.argv[2] ?? '/tmp/base-instruct-out/base-instruct.json';
const raw = JSON.parse(readFileSync(rawPath, 'utf8'));
delete raw.trainers;
raw.trainerFiles = (raw.trainerFiles ?? []).filter(
  (f) => !f.includes('__pycache__') && !f.endsWith('.pyc'),
);

const out = 'src/data/base-instruct.json';
writeFileSync(out, `${JSON.stringify(raw, null, 2)}\n`);
console.log(`wrote ${out} (pair: ${raw.pair?.base} / ${raw.pair?.instruct})`);
