import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'embedding',
  num: '1.3',
  durationInFrames: 280,
  fps: 30,
  frames: [
    { from: 0, at: 0, lines: [1] },
    { from: 80, at: 130, lines: [3, 4] },
    { from: 170, at: 220, lines: [8] },
  ],
  text: {
    zh: {
      title: '词嵌入 Embedding',
      subtitle: 'token 的 id 去一张大表里查出一行数字（向量）；语义相近的 token，向量也靠近。',
      tags: ['表示', 'Embedding', '向量'],
      refs: [
        { label: 'llm-viz (3D)', href: 'https://bbycroft.net/llm' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `W = Embedding(vocab_size, d_model)   # 每行一个 token 的向量

ids = tokenizer.encode("猫 狗 王 后")
vec = W[ids]                         # 查表：ID → 向量




# 语义相近 → 向量靠近（余弦相似度大）`,
      notes: [
        'embedding 是一张 词表×维度 的大矩阵',
        'token→id→查表，取出那一行向量',
        '语义相近 → 向量靠近（余弦相似度大）',
      ],
      outputs: [
        'W.shape = (6400, 768)   # MiniMind 词表',
        'W[id("猫")] = [0.18, -0.35, 0.79, 0.10, 0.03]',
        'cos(猫, 狗) ≈ 0.84\n（同一语境里出现的 token，向量更近）',
      ],
    },
    en: {
      title: 'Embeddings',
      subtitle:
        'A token id indexes one row of a big table. nanoGPT is character-level, so this is character geometry: characters used in similar contexts get nearby vectors.',
      tags: ['representation', 'embedding', 'vectors'],
      refs: [
        { label: 'llm-viz (3D)', href: 'https://bbycroft.net/llm' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `W = Embedding(vocab_size, d_model)   # one row per token

ids = tokenizer.encode("The cat sat")
vec = W[ids]                         # lookup: id → vector




# similar contexts → nearby vectors (cosine similarity)`,
      notes: [
        'The embedding is a [vocab × dim] table',
        'token → id → look up that row',
        'Similar usage → nearby vectors (high cosine similarity)',
      ],
      outputs: [
        'W.shape = (27, 128)   # nanoGPT character vocab',
        'W[id(" ")] = a learned 128-d row',
        'cos("a", "t") — character geometry, not word meaning',
      ],
    },
  },
};
