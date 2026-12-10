import optData from '../../data/optimizers.json';
import type { AtomDef } from '../types';

type Run = {
  cfg: { lr: number; momentum: number; betas: number[] | null };
  final: { loss: number; acc: number };
  step_to_90: number | null;
  trace: { t: number; g: number; dp: number; v?: number; m_hat?: number; v_hat?: number }[];
};

const O = optData.optimizers as Record<'sgd' | 'momentum' | 'adam', Run>;
const S = O.sgd;
const M = O.momentum;
const A = O.adam;
const a1 = A.trace[0];

const pct = (x: number) => `${(x * 100).toFixed(0)}%`;
const f3 = (x: number) => x.toFixed(4);

const CODE = `import torch
import torch.nn.functional as F

model = MLP()
opt = torch.optim.Adam(model.parameters(), lr=1e-2)   # betas=(0.9, 0.999)

for x, y in loader:
    loss = F.cross_entropy(model(x), y)
    opt.zero_grad()          # clear old grads
    loss.backward()          # g = d loss / d p
    opt.step()               # apply the update rule

# what step() does, per parameter p (Adam):
g = p.grad
m = b1 * m + (1 - b1) * g          # 1st moment: smooth gradient
v = b2 * v + (1 - b2) * g * g      # 2nd moment: smooth squared grad
m_hat = m / (1 - b1 ** t)          # bias correction (t = step count)
v_hat = v / (1 - b2 ** t)
p -= lr * m_hat / (v_hat.sqrt() + eps)

# SGD and momentum are the same idea with fewer states:
# SGD:      p -= lr * g
# momentum: v = mu * v + g;  p -= lr * v`;

export const def: AtomDef = {
  slug: 'optimizers',
  num: '3.4',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [22] },
    { from: 90, at: 140, lines: [23] },
    { from: 180, at: 225, lines: [14, 15, 16, 17, 18, 19] },
    { from: 250, at: 300, lines: [5, 7, 8, 9, 10, 11] },
  ],
  text: {
    zh: {
      title: '优化器 · SGD → Momentum → Adam',
      subtitle:
        '更新规则只差几项状态：SGD 只看当前梯度；动量累积历史方向；Adam 再为每个参数维护均值与平方均值，做了偏差修正后归一化步长。',
      tags: ['training', 'optimizer', 'SGD', 'Adam', 'torch'],
      refs: [
        { label: 'torch.optim.Adam', href: 'https://pytorch.org/docs/stable/generated/torch.optim.Adam.html' },
        { label: 'torch.optim.SGD', href: 'https://pytorch.org/docs/stable/generated/torch.optim.SGD.html' },
        { label: 'Unsloth (adamw_8bit)', href: 'https://github.com/unslothai/unsloth' },
      ],
      code: CODE,
      notes: [
        `最基础：p ← p − lr·g。同一个 lr 对所有参数、所有方向都一样；真跑 SGD 300 步，final loss ${f3(S.final.loss)}、acc ${pct(S.final.acc)}。`,
        `动量：v ← 0.9v + g，再用 v 走一步。真实 buffer 从 t1 的 ${f3(M.trace[0].g)} 累积到 t3 的 ${f3(M.trace[2].v ?? 0)}，步长随之变大；90% 只用了 ${M.step_to_90} 步。`,
        `Adam：每个参数维护 m、v；t=1 时 m̂=m/0.1、v̂=v/0.001，正好抵消初始偏零。首步 Δp≈−lr（${f3(a1.dp)}），与梯度大小无关。`,
        `循环顺序固定：zero_grad → backward → step。实践中 Unsloth 默认 adamw_8bit（每参数 4 字节优化器状态，官方推荐）。`,
      ],
      outputs: [
        `p -= lr*g · SGD final loss ${f3(S.final.loss)} · acc ${pct(S.final.acc)}`,
        `v = 0.9v + g · momentum final loss ${f3(M.final.loss)} · acc ${pct(M.final.acc)} · 90% @ ${M.step_to_90}`,
        `t1: g 0.0122 → m̂ ${f3(a1.m_hat ?? 0)} · v̂ ${(a1.v_hat ?? 0).toFixed(5)} · Δp ${f3(a1.dp)} (≈ −lr)`,
        `300 steps · 90% @ sgd ${S.step_to_90} / mom ${M.step_to_90} / adam ${A.step_to_90} · Unsloth adamw_8bit 4B/param`,
      ],
    },
    en: {
      title: 'Optimizers · SGD → Momentum → Adam',
      subtitle:
        'The update rules differ by a few state terms: SGD uses only the current gradient; momentum accumulates past direction; Adam also keeps a mean and a squared mean per parameter, bias-corrects them, and normalizes the step.',
      tags: ['training', 'optimizer', 'SGD', 'Adam', 'torch'],
      refs: [
        { label: 'torch.optim.Adam', href: 'https://pytorch.org/docs/stable/generated/torch.optim.Adam.html' },
        { label: 'torch.optim.SGD', href: 'https://pytorch.org/docs/stable/generated/torch.optim.SGD.html' },
        { label: 'Unsloth (adamw_8bit)', href: 'https://github.com/unslothai/unsloth' },
      ],
      code: CODE,
      notes: [
        `Baseline: p ← p − lr·g. One lr for every parameter and direction; the real SGD run ends at loss ${f3(S.final.loss)}, acc ${pct(S.final.acc)}.`,
        `Momentum: v ← 0.9v + g, then step by v. The real buffer grows from ${f3(M.trace[0].g)} at t1 to ${f3(M.trace[2].v ?? 0)} at t3, so the step widens; it reaches 90% in ${M.step_to_90} steps.`,
        `Adam: per-parameter m and v; at t=1, m̂=m/0.1 and v̂=v/0.001 undo the zero-init bias. The first Δp ≈ −lr (${f3(a1.dp)}), independent of gradient scale.`,
        `The loop order is fixed: zero_grad → backward → step. In practice Unsloth defaults to adamw_8bit (4 bytes of optimizer state per parameter, officially recommended).`,
      ],
      outputs: [
        `p -= lr*g · SGD final loss ${f3(S.final.loss)} · acc ${pct(S.final.acc)}`,
        `v = 0.9v + g · momentum final loss ${f3(M.final.loss)} · acc ${pct(M.final.acc)} · 90% @ ${M.step_to_90}`,
        `t1: g 0.0122 → m̂ ${f3(a1.m_hat ?? 0)} · v̂ ${(a1.v_hat ?? 0).toFixed(5)} · Δp ${f3(a1.dp)} (≈ −lr)`,
        `300 steps · 90% @ sgd ${S.step_to_90} / mom ${M.step_to_90} / adam ${A.step_to_90} · Unsloth adamw_8bit 4B/param`,
      ],
    },
  },
};
