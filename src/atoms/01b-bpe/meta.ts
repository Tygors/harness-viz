import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'bpe',
  num: '1.2',
  durationInFrames: 300,
  fps: 30,
  frames: [
    { from: 0, at: 0, lines: [1] },
    { from: 60, at: 120, lines: [5] },
    { from: 170, at: 210, lines: [8, 9, 10] },
    { from: 260, at: 290, lines: [6, 7] },
  ],
  text: {
    zh: {
      title: 'BPE 合并',
      subtitle:
        '词表不是天生的：反复把最高频的相邻 pair 合并成新符号。这是分词概念，不代表某个模型的真实训练轨迹。',
      tags: ['分词', 'BPE', '词表'],
      refs: [{ label: 'minbpe (Karpathy)', href: 'https://github.com/karpathy/minbpe' }],
      code: `corpus = [list("人民人民") for _ in range(4)] + [list("人民") for _ in range(2)] + [list("民人")]

vocab = set()
for step in range(3):
    pair, freq = count_pairs(corpus).most_common(1)[0]
    if freq < 2:
        break                  # 频率太低 → 停止
    new = pair[0] + pair[1]    # 合并成新符号
    vocab.add(new)
    corpus = [merge(w, pair, new) for w in corpus]`,
      notes: [
        '一段小语料（中文示例）',
        '统计相邻 pair，取最高频',
        '合并成新符号，更新语料，重复',
        '最高频 < 2 → 停止',
      ],
      outputs: [
        'corpus = 人民人民×4, 人民×2, 民人×1',
        '最高频: 人 + 民 = 10',
        "merge → '人民'  vocab {人,民,人民}",
        '最高频 1 < 2 → break\nvocab {人,民,人民,人民人民}',
      ],
    },
    en: {
      title: 'BPE merges',
      subtitle:
        'A vocabulary is learned: repeatedly merge the most frequent adjacent pair. This is a tokenizer concept, not a trace of the nanoGPT model (which is character-level).',
      tags: ['tokenizer', 'BPE', 'vocabulary'],
      refs: [{ label: 'minbpe (Karpathy)', href: 'https://github.com/karpathy/minbpe' }],
      code: `corpus = [list("abab") for _ in range(4)] + [list("ab") for _ in range(2)] + [list("ba")]

vocab = set()
for step in range(3):
    pair, freq = count_pairs(corpus).most_common(1)[0]
    if freq < 2:
        break                  # too rare → stop
    new = pair[0] + pair[1]    # merge into a new symbol
    vocab.add(new)
    corpus = [merge(w, pair, new) for w in corpus]`,
      notes: [
        'A tiny corpus (English example)',
        'Count adjacent pairs; take the most frequent',
        'Merge into a new symbol, rewrite the corpus, repeat',
        'Top frequency < 2 → stop',
      ],
      outputs: [
        'corpus = abab×4, ab×2, ba×1',
        'top pair: a + b = 10',
        "merge → 'ab'  vocab {a,b,ab}",
        'top freq 1 < 2 → break\nvocab {a,b,ab,abab}',
      ],
    },
  },
};
