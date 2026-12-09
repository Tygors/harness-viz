import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'train-step',
  num: '3.5',
  title: '训练一步 (dense)',
  subtitle:
    'dense：每个 token 都过全部参数。一步训练 = 前向 → 交叉熵 → 反向求梯度 → 更新权重，loss 逐步下降。',
  durationInFrames: 320,
  fps: 30,
  outputs: [
    'x=[The,cat,sat] y=[cat,sat,on]\nx=[猫,坐,在] y=[坐,在,垫子]',
    'loss = 3.90   |   3.80',
    'grad = ∂loss/∂W（每个权重一个梯度）',
    'loss: 3.90 → 3.10 → 2.40 → 1.90\n（另一组 3.80 → … → 1.80）',
  ],
  tags: ['训练', 'dense', '交叉熵', '反向传播'],
  refs: [
    { label: 'nanoGPT (PyTorch)', href: 'https://github.com/karpathy/nanoGPT' },
    { label: 'micrograd (PyTorch 风格)', href: 'https://github.com/karpathy/micrograd' },
    { label: 'PyTorch 教程', href: 'https://pytorch.org/tutorials/' },
  ],
  code: `for epoch in range(3):
    for x, y in batches:          # y = x 右移一位
        logits = model(x)         # 前向
        loss = cross_entropy(logits, y)
        loss.backward()           # 反向：得到梯度
        optimizer.step()          # 更新权重
        optimizer.zero_grad()`,
  steps: [
    { from: 0, at: 0, lines: [1, 2], note: '拿一个 batch：x 与右移一位的 y' },
    { from: 70, at: 110, lines: [3, 4], note: '前向得到 logits，算交叉熵 loss' },
    { from: 150, at: 190, lines: [5], note: '反向传播，得到每个权重的梯度' },
    { from: 230, at: 280, lines: [6, 7], note: '优化器更新权重、清零梯度，重复' },
  ],
};
