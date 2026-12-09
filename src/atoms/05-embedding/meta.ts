import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'embedding',
  num: '1.3',
  title: '词嵌入 Embedding',
  subtitle:
    'token 的 id 去一张大表里查出一行数字（向量）；语义相近的 token，向量也靠近。',
  durationInFrames: 280,
  fps: 30,
  outputs: [
    'W.shape = (vocab_size, d_model)',
    'W[id("cat")] = [0.21, -0.40, 0.83, 0.12, 0.05]\n猫 → [0.18, -0.35, 0.79, 0.10, 0.03]',
    'cos(cat, dog) ≈ 0.86\ncos(猫, 狗) ≈ 0.84',
  ],
  tags: ['表示', 'Embedding', '向量'],
  refs: [
    { label: 'llm-viz (3D)', href: 'https://bbycroft.net/llm' },
    { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
  ],
  code: `W = Embedding(vocab_size, d_model)   # 每行一个 token 的向量

ids_en = tokenizer.encode("cat dog king queen")
ids_zh = tokenizer.encode("猫 狗 王 后")
vec_en = W[ids_en]                    # 查表：ID → 向量
vec_zh = W[ids_zh]

# 语义相近 → 向量靠近（余弦相似度大）`,
  steps: [
    { from: 0, at: 0, lines: [1], note: 'embedding 是一张 词表×维度 的大矩阵' },
    { from: 80, at: 130, lines: [3, 4, 5, 6], note: 'token→id→查表，取出那一行向量' },
    { from: 170, at: 220, lines: [8], note: '语义相近 → 向量靠近（余弦相似度大）' },
  ],
};
