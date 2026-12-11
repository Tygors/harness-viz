import type { AtomDef } from '../types';
import nb from './notebook/notebook.json';

export const def: AtomDef = {
  slug: 'attention',
  num: '2.1',
  durationInFrames: 300,
  fps: 30,
  focus: ['all', 'en', 'zh'],
  defaultFocus: { en: 'en', zh: 'zh' },
  frames: [
    { from: 0, at: 0, lines: [1, 2] },
    { from: 70, at: 110, lines: [5, 6] },
    { from: 150, at: 210, lines: [7, 8] },
    { from: 232, at: 270, lines: [9] },
  ],
  text: {
    zh: {
      title: '注意力 Attention',
      subtitle:
        '两个引擎同题对照：英文走从 0 训练的 nanoGPT（字符级），中文走 MiniMind。默认看当前语言引擎，可切换「对照 | EN | 中」。',
      tags: ['Transformer', '注意力', '核心', '双引擎'],
      refs: [
        { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
        { label: 'BertViz', href: 'https://github.com/jessevig/bertviz' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `tokens_en = ["The", "cat", "sat", "on"]
tokens_zh = ["猫", "坐", "在", "垫子"]

for tokens in (tokens_en, tokens_zh):
    X = embed(tokens)                    # 4 个 token 的向量
    Q, K, V = X @ Wq, X @ Wk, X @ Wv     # 三个线性变换
    scores = Q @ K.T / sqrt(d)           # 每个 query 对每个 key 的分数
    weights = softmax(scores, dim=-1)    # 归一成注意力权重
    out = weights @ V                    # 按权重加权 V`,
      notes: [
        '两组 token（EN / 中文）',
        '先变向量，再线性投影成 Q、K、V',
        '前向取最后一层注意力：Q·Kᵀ/√d → softmax 权重',
        '按权重加权 V，得到新表示',
      ],
      outputs: [
        'EN: The cat sat on (4 chars)\n中: 猫 坐 在 垫子 (4 tokens)',
        'Q/K/V: (4, 128) 或 (4, 768)',
        'weights → (4, 4)',
        'out → (4, d)',
      ],
      cellsByFocus: nb.cells,
    },
    en: {
      title: 'Attention',
      subtitle:
        'Two real engines, one mechanism: EN runs a from-scratch character-level nanoGPT; ZH runs MiniMind. Defaults to your engine; switch Compare | EN | ZH if you want both.',
      tags: ['Transformer', 'attention', 'core', 'dual engine'],
      refs: [
        { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
        { label: 'BertViz', href: 'https://github.com/jessevig/bertviz' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `tokens_en = ["The", "cat", "sat", "on"]
tokens_zh = ["猫", "坐", "在", "垫子"]

for tokens in (tokens_en, tokens_zh):
    X = embed(tokens)                    # one vector per token
    Q, K, V = X @ Wq, X @ Wk, X @ Wv     # three projections
    scores = Q @ K.T / sqrt(d)           # query × key scores
    weights = softmax(scores, dim=-1)    # attention weights
    out = weights @ V                    # weighted sum of V`,
      notes: [
        'Two token sets (EN / ZH)',
        'Embed, then project into Q, K, V',
        'Forward pass, last-layer weights: Q·Kᵀ/√d → softmax',
        'Weighted sum of V → new representation',
      ],
      outputs: [
        'EN: The cat sat on (4 chars)\nZH: 猫 坐 在 垫子 (4 tokens)',
        'Q/K/V: (4, 128) or (4, 768)',
        'weights → (4, 4)',
        'out → (4, d)',
      ],
      cellsByFocus: nb.cells,
    },
  },
};
