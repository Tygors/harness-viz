import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'logits-sampling',
  num: '2.3',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 250,
  frames: [
    { from: 0, at: 0, lines: [1] },
    { from: 65, at: 175, lines: [2] },
    { from: 200, at: 250, lines: [5, 6, 7, 8, 9, 10] },
    { from: 260, at: 290, lines: [12] },
  ],
  text: {
    zh: {
      title: 'Logits → Softmax → 采样',
      subtitle:
        '模型最后给每个候选 token 一个原始分数（logits）；softmax 把它变成概率，温度 T 控制锐利程度；最后从概率里抽出一个 token。',
      tags: ['softmax', '温度', '采样', '解码'],
      refs: [
        { label: 'HF · How to generate text', href: 'https://huggingface.co/blog/how-to-generate' },
        { label: 'nanoGPT · sample.py', href: 'https://github.com/karpathy/nanoGPT/blob/master/sample.py' },
      ],
      code: `logits = model(x)[0, -1]           # 最后一位，长度 = 词表
probs  = softmax(logits / T)       # 除温度 → exp → 归一化

# 按概率抽一个：r 落在哪个累计区间就选谁
r, acc = random(), 0.0
for i, p in enumerate(probs):
    acc += p
    if r < acc:
        token = i
        break

# T→0 退化为 argmax；top-k / top-p 先截断候选再抽`,
      notes: [
        'logits：每个候选 token 一个原始分数，可为负，和不等于 1',
        'softmax(·/T)：除温度 → 取指数 → 归一化，得到和为 1 的概率',
        '抽一个 r ~ U(0,1)，落在哪个累计概率区间就选哪个 token',
        'T→0 退化为 argmax（greedy）；top-k / top-p 先截断再采样',
      ],
      outputs: [
        '官方示例：我最近经常感到头晕，可能是什么原因？\n词表每一维一个 logit：可为负，和不等于 1',
        'T=1 → 概率和 = 1\nT=0.5 更尖 · T=2 更平',
        'top-4 截断：我 .49 / 最近 .27 / 今天 .19 / 用户 .05\nr=0.62 → 最近（不是最大）',
        'T→0 等价 argmax（greedy）\ntop-k / top-p：先截断候选，再按概率抽',
      ],
    },
    en: {
      title: 'Logits → Softmax → Sampling',
      subtitle:
        'The model ends with one raw score (logit) per candidate token. Softmax turns them into probabilities; temperature T controls sharpness; then we draw one token.',
      tags: ['softmax', 'temperature', 'sampling', 'decoding'],
      refs: [
        { label: 'HF · How to generate text', href: 'https://huggingface.co/blog/how-to-generate' },
        { label: 'nanoGPT · sample.py', href: 'https://github.com/karpathy/nanoGPT/blob/master/sample.py' },
      ],
      code: `logits = model(x)[0, -1]           # last position, size = vocab
probs  = softmax(logits / T)       # divide by T → exp → normalize

# Draw one: r falls into a cumulative-probability interval
r, acc = random(), 0.0
for i, p in enumerate(probs):
    acc += p
    if r < acc:
        token = i
        break

# T→0 becomes argmax; top-k / top-p truncate before drawing`,
      notes: [
        'Logits: one raw score per candidate; can be negative; not normalized',
        'softmax(·/T): divide by T → exp → normalize into probabilities',
        'Draw r ~ U(0,1); whichever cumulative interval it lands in wins',
        'T→0 becomes argmax (greedy); top-k / top-p truncate before sampling',
      ],
      outputs: [
        'One logit per vocab entry: negative allowed, sum ≠ 1',
        'T=1 → probabilities sum to 1\nT=0.5 sharper · T=2 flatter',
        'r lands in an interval → pick that token\n(T>0 does not always pick the max)',
        'T→0 = argmax (greedy)\ntop-k / top-p: truncate, then sample',
      ],
    },
  },
};
