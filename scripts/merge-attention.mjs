// Merge the nanoGPT EN attention output into the 2.1 notebook.
// Usage: node scripts/merge-attention.mjs /tmp/nanogpt-out/attention-en.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const nbPath = path.join(here, '../src/atoms/03-attention/notebook/notebook.json');
const src = process.argv[2];
if (!src) {
  console.error('usage: node scripts/merge-attention.mjs <attention-en.json>');
  process.exit(1);
}

const base = JSON.parse(fs.readFileSync(nbPath, 'utf8'));
const enOut = JSON.parse(fs.readFileSync(src, 'utf8'));

const en = enOut.en;
const zh = base.examples.zh;
const zhCells = Array.isArray(base.cells) ? base.cells : base.cells.zh;

// keep existing zh tokens readable
zh.tokens = zh.tokens.map((t) => t.replace(/^ /, ''));
const zhEngine = 'MiniMind pretrain_768 · 8 层 8 头';

const pct = (w) => `${Math.round(w * 100)}%`;
const top = (arr, n) => [...arr].sort((a, b) => b.weight - a.weight).slice(0, n);

const enTop = top(en.grouped, 3)
  .map((g) => `${g.text} ${pct(g.weight)}`)
  .join(' · ');
const zhRows = zh.tokens.map((text, i) => ({ text, weight: zh.weights[i] }));
const zhTop = top(zhRows, 3)
  .map((g) => `${g.text} ${pct(g.weight)}`)
  .join(' · ');

const allCells = [
  {
    code: 'en_text = "The cat sat on the mat"   # nanoGPT · 字符级\nzh_text = "大语言模型很强大"          # MiniMind · 词/字级',
    output: `EN: ${en.tokens.length} 个字符 → ${en.grouped.length} 个词\nZH: ${zh.tokens.length} 个 token`,
  },
  {
    code: '# 最后一层注意力，跨头平均\nen_w = gpt_en.attn(-1).mean(heads)[query]\nzh_w = mm_zh.attn(-1).mean(heads)[query]',
    output: `EN 最高词:    ${enTop}\nZH 最高 token: ${zhTop}`,
  },
  {
    code: 'en_out = en_w @ V_en   # 字符权重按词看\nzh_out = zh_w @ V_zh',
    output: `EN out → (${enOut.nEmbd},) 向量\nZH out → (768,) 向量`,
  },
];

const merged = {
  slug: 'attention',
  generatedAt: enOut.generatedAt,
  engines: {
    en: 'nanoGPT char-level, trained from scratch (CPU)',
    zh: 'MiniMind pretrain_768 + patched Attention (cross-head mean)',
  },
  examples: {
    en: {
      engine: 'nanoGPT 字符级 · 从 0 训练',
      ...en,
    },
    zh: {
      engine: zhEngine,
      level: 'token',
      text: zh.text,
      tokens: zh.tokens,
      ids: zh.ids,
      queryIndex: zh.queryIndex,
      weights: zh.weights,
      numHeads: zh.numHeads,
      nLayer: (zh.layer ?? 7) + 1,
    },
  },
  cells: {
    all: allCells,
    en: enOut.cellsEn,
    zh: zhCells,
  },
  training: {
    en: {
      params: enOut.params,
      vocabSize: enOut.vocabSize,
      corpusChars: enOut.corpusChars,
      layers: enOut.layers,
      heads: enOut.heads,
      blockSize: enOut.blockSize,
      trainSteps: enOut.trainSteps,
      finalLoss: enOut.finalLoss,
    },
  },
};

fs.writeFileSync(nbPath, JSON.stringify(merged, null, 2) + '\n');
console.log(`wrote ${nbPath}`);
console.log('EN top words:', enTop);
console.log('ZH top tokens:', zhTop);
