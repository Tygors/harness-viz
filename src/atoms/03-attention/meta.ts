import type { AtomMeta } from '../types';
import nb from './notebook/notebook.json';

export const meta: AtomMeta = {
  slug: 'attention',
  num: '2.1',
  title: '注意力 Attention',
  subtitle:
    '两个引擎同题对照：英文走从 0 训练的 nanoGPT（字符级），中文走 MiniMind。用「对照 | EN | 中」切换焦点，看 Q·Kᵀ 打分、softmax 归一、再加权 V。',
  durationInFrames: 300,
  fps: 30,
  focus: ['all', 'en', 'zh'],
  cellsByFocus: nb.cells,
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
  steps: [
    { from: 0, at: 0, lines: [1, 2], note: '两组 token' },
    { from: 70, at: 120, lines: [5, 6], note: '先变向量，再线性变换得 Q、K、V' },
    {
      from: 150,
      at: 210,
      lines: [7, 8, 9],
      note: 'Q·Kᵀ/√d 打分 → softmax 权重 → 加权 V',
    },
  ],
};
