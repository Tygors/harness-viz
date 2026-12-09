import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'bpe',
  num: '1.2',
  title: 'BPE 合并',
  subtitle: '词表不是天生的：反复把最高频的相邻 pair 合并成新符号。英文与中文各演示一组。',
  durationInFrames: 300,
  fps: 30,
  outputs: [
    'corpus_en = abab×4, ab×2, ba×1\ncorpus_zh = 人民人民×4, 人民×2, 民人×1',
    '最高频: a + b = 10   |   人 + 民 = 10',
    "merge → 'ab'  vocab {a,b,ab}   |   merge → '人民'  vocab {人,民,人民}",
    '最高频 1 < 2 → break\nvocab {a,b,ab,abab}  |  {人,民,人民,人民人民}',
  ],
  tags: ['分词', 'BPE', '词表'],
  refs: [{ label: 'minbpe (Karpathy)', href: 'https://github.com/karpathy/minbpe' }],
  code: `corpus_en = [list("abab") for _ in range(4)] + [list("ab") for _ in range(2)] + [list("ba")]
corpus_zh = [list("人民人民") for _ in range(4)] + [list("人民") for _ in range(2)] + [list("民人")]

# 同一套 BPE，跑两组语料
for corpus in (corpus_en, corpus_zh):
    vocab = set()
    for step in range(3):
        pair, freq = count_pairs(corpus).most_common(1)[0]
        if freq < 2:
            break                  # 频率太低 → 停止
        new = pair[0] + pair[1]    # 合并成新符号
        vocab.add(new)
        corpus = [merge(w, pair, new) for w in corpus]`,
  steps: [
    { from: 0, at: 0, lines: [1, 2], note: '两组语料（EN / 中文），同一套 BPE' },
    { from: 60, at: 120, lines: [8], note: '统计相邻 pair，取最高频' },
    {
      from: 170,
      at: 210,
      lines: [11, 12, 13],
      note: '合并成新符号，更新语料，重复',
    },
    { from: 260, at: 290, lines: [9, 10], note: '最高频 < 2 → 停止' },
  ],
};
