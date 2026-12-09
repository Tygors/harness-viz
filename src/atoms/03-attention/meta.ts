import type { AtomMeta } from '../types';
import nb from './notebook/notebook.json';

export const meta: AtomMeta = {
  slug: 'attention',
  num: '2.1',
  title: '注意力 Attention',
  subtitle:
    '每个 token 先变成 Q、K、V；用 Q·Kᵀ 算它该看向谁，softmax 归一成权重，再按权重加权各 token 的 V。',
  durationInFrames: 300,
  fps: 30,
  cells: nb.cells,
  outputs: [
    'tokens_en = [The, cat, sat, on]\ntokens_zh = [猫, 坐, 在, 垫子]',
    'X: (4, d)\nQ, K, V = X @ Wq, X @ Wk, X @ Wv',
    'weights(sat): cat .52, sat .32 …\nweights(坐): 猫 .45, 坐 .30 …\nout = weights @ V',
  ],
  tags: ['Transformer', '注意力', '核心'],
  refs: [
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
