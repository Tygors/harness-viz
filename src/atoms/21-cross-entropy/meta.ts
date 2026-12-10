import type { AtomDef } from '../types';

const CODE = `import torch
import torch.nn.functional as F

# logits: (B, T, V) — one score per vocab token, at every position
logits = model(x)
V = logits.size(-1)

# 1) scores → probabilities, each row sums to 1
p = logits.softmax(dim=-1)

# 2) keep only the probability of the true next token y
log_p = p.log()
target_p = log_p.gather(-1, y.unsqueeze(-1)).squeeze(-1)

# 3) negative log-likelihood, averaged over all B*T positions
loss = -target_p.mean()

# PyTorch's fused equivalent: log_softmax + gather + mean
loss = F.cross_entropy(logits.view(-1, V), y.view(-1))

# perplexity = exp(loss): how many tokens it is "choosing between"
ppl = loss.exp()`;

export const def: AtomDef = {
  slug: 'cross-entropy',
  num: '3.2',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  focus: ['all', 'en', 'zh'],
  defaultFocus: { en: 'en', zh: 'zh' },
  frames: [
    { from: 0, at: 60, lines: [5, 6, 9] },
    { from: 90, at: 140, lines: [12, 13, 16] },
    { from: 180, at: 225, lines: [21, 22] },
    { from: 250, at: 300, lines: [15, 16, 19] },
  ],
  text: {
    zh: {
      title: '交叉熵损失',
      subtitle:
        '交叉熵只问一件事：模型给正确 token 的概率有多大。概率越小，−log p 越大；一个 batch 的 loss 就是所有位置的平均。',
      tags: ['training', 'loss', 'cross-entropy', 'nanoGPT', 'MiniMind'],
      refs: [
        { label: 'nanoGPT (PyTorch)', href: 'https://github.com/karpathy/nanoGPT' },
        {
          label: 'F.cross_entropy',
          href: 'https://pytorch.org/docs/stable/generated/torch.nn.functional.cross_entropy.html',
        },
      ],
      code: CODE,
      notes: [
        '每个位置，模型对全词表打分（logits）；softmax 把分数变成概率，每行和为 1。',
        '标签 y 只看正确 token 的那一格；交叉熵只取模型给它的概率：CE = −log p(y)。',
        '尺度：p → 1 时 CE → 0；均匀乱猜要 ln V（EN 3.30 / 中 8.76）。perplexity = e^CE ≈「在几个 token 里犹豫」。',
        '一个 batch 的 loss 是全部 B×T 个位置 CE 的平均；训练把它压低（EN 3.43 → 0.08，中 4.90 → 3.38）。',
      ],
      outputs: [
        'logits (B,T,6400) · p = softmax(logits) · Σp = 1',
        "target '我' · p = 0.1913 · CE = -ln p = 1.6539",
        'uniform ln 6400 = 8.764 · ppl = e^1.654 = 5.23',
        'batch loss: 4.8969 → 3.3787 (5 steps)',
      ],
    },
    en: {
      title: 'Cross-entropy loss',
      subtitle:
        'Cross-entropy asks one thing: how much probability did the model give the true token? Less probability means a bigger −log p; a batch loss is the mean over all positions.',
      tags: ['training', 'loss', 'cross-entropy', 'nanoGPT', 'MiniMind'],
      refs: [
        { label: 'nanoGPT (PyTorch)', href: 'https://github.com/karpathy/nanoGPT' },
        {
          label: 'F.cross_entropy',
          href: 'https://pytorch.org/docs/stable/generated/torch.nn.functional.cross_entropy.html',
        },
      ],
      code: CODE,
      notes: [
        'At every position the model scores the whole vocab (logits); softmax turns scores into probabilities, each row summing to 1.',
        'The label y marks the true token; cross-entropy reads only the probability the model gave it: CE = −log p(y).',
        'Scale: as p → 1, CE → 0; uniform guessing costs ln V (3.30 EN / 8.76 ZH). perplexity = e^CE ≈ how many tokens it is torn between.',
        'A batch loss is the mean CE over all B×T positions; training pushes it down (3.43 → 0.08 EN, 4.90 → 3.38 ZH).',
      ],
      outputs: [
        'logits (B,T,27) · p = softmax(logits) · Σp = 1',
        "target 'm' · p = 0.9998 · CE = -ln p = 0.0002",
        'uniform ln 27 = 3.296 · ppl = e^0.0002 = 1.00',
        'batch loss: 3.4258 → 0.0837 (1500 steps)',
      ],
    },
  },
};
