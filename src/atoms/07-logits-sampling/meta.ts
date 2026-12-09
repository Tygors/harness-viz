import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'logits-sampling',
  num: '2.3',
  title: 'Logits → Softmax → 采样',
  subtitle:
    '模型最后给每个候选 token 一个原始分数（logits）；softmax 把它变成概率，温度 T 控制锐利程度；最后从概率里抽出一个 token。',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 250,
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
  steps: [
    {
      from: 0,
      at: 0,
      lines: [1],
      note: 'logits：每个候选 token 一个原始分数，可为负，和不等于 1',
    },
    {
      from: 65,
      at: 175,
      lines: [2],
      note: 'softmax(·/T)：除温度 → 取指数 → 归一化，得到和为 1 的概率',
    },
    {
      from: 200,
      at: 250,
      lines: [5, 6, 7, 8, 9, 10],
      note: '抽一个 r ~ U(0,1)，落在哪个累计概率区间就选哪个 token',
    },
    {
      from: 260,
      at: 290,
      lines: [12],
      note: 'T→0 退化为 argmax（greedy）；top-k / top-p 先截断再采样',
    },
  ],
  outputs: [
    'EN: Paris 4.2 · London 2.6 · Lyon 2.1 · a 1.8\n中: 北京 4.5 · 上海 2.4 · 广州 2.2 · 中国 1.6\n长度 = 词表大小；可为负，和不等于 1',
    'T=1 → [0.71, 0.14, 0.09, 0.06]   # 和 = 1\nT=0.5 更尖 · T=2 更平（仍归一化）',
    'EN  r=0.78 → London\n中  r=0.88 → 广州\n（T > 0 时不一定会选最大）',
    'T→0 等价 argmax（greedy）\ntop-k / top-p：先截断候选，再按概率抽',
  ],
};
