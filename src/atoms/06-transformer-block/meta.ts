import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'transformer-block',
  num: '2.2',
  durationInFrames: 300,
  fps: 30,
  frames: [
    { from: 0, at: 0, lines: [1, 2, 4, 5, 6, 7, 8] },
    { from: 90, at: 155, lines: [12] },
    { from: 190, at: 250, lines: [13] },
    { from: 265, at: 288, lines: [14, 11] },
  ],
  text: {
    zh: {
      title: 'Transformer Block',
      subtitle:
        '一个 token 的向量在块里走一圈：LN → 多头注意力 → 残差 → LN → FFN → 残差。输入输出同形状，所以能一层层往上叠。',
      tags: ['Transformer', '残差', 'FFN', '核心'],
      refs: [
        { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
        { label: 'The Illustrated Transformer', href: 'https://jalammar.github.io/illustrated-transformer/' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `class Block(nn.Module):
    def __init__(self, d=128, h=4):
        super().__init__()
        self.ln1 = nn.LayerNorm(d)
        self.attn = MultiHeadAttention(d, h)   # 每个头独立看
        self.ln2 = nn.LayerNorm(d)
        self.ffn = nn.Sequential(
            nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d)
        )

    def forward(self, x):                      # x: (T, d)
        x = x + self.attn(self.ln1(x))         # 残差 1
        x = x + self.ffn(self.ln2(x))          # 残差 2
        return x`,
      notes: [
        '一个 Block = 两个子层：多头注意力 + FFN',
        'LN₁ → 多头注意力 → 残差加回 x',
        'LN₂ → FFN（升维再降维）→ 第二次残差',
        '输出仍是 (T, d)，可原地叠 N 层',
      ],
      outputs: [
        'x: (T, 128)   # nanoGPT · 中引擎为 (T, 768)',
        'ln1(x): (T, 128)\nattn: 4 头 → concat → W_O → (T, 128)\nx + attn: (T, 128)',
        'ffn: 128 → 512 → 128 (GELU)\nx + ffn: (T, 128)',
        '堆 N 层：nanoGPT 2 层 · MiniMind 8 层',
      ],
    },
    en: {
      title: 'Transformer Block',
      subtitle:
        'One token vector walks through: LN → multi-head attention → residual → LN → FFN → residual. Input and output share the same shape, so blocks stack.',
      tags: ['Transformer', 'residual', 'FFN', 'core'],
      refs: [
        { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
        { label: 'The Illustrated Transformer', href: 'https://jalammar.github.io/illustrated-transformer/' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `class Block(nn.Module):
    def __init__(self, d=128, h=4):
        super().__init__()
        self.ln1 = nn.LayerNorm(d)
        self.attn = MultiHeadAttention(d, h)   # heads run in parallel
        self.ln2 = nn.LayerNorm(d)
        self.ffn = nn.Sequential(
            nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d)
        )

    def forward(self, x):                      # x: (T, d)
        x = x + self.attn(self.ln1(x))         # residual 1
        x = x + self.ffn(self.ln2(x))          # residual 2
        return x`,
      notes: [
        'One block = two sublayers: MHA + FFN',
        'LN₁ → multi-head attention → add x back',
        'LN₂ → FFN (expand then project) → second residual',
        'Output is still (T, d), so blocks stack N times',
      ],
      outputs: [
        'x: (T, 128)   # nanoGPT; ZH engine is (T, 768)',
        'ln1(x): (T, 128)\nattn: 4 heads → concat → W_O → (T, 128)\nx + attn: (T, 128)',
        'ffn: 128 → 512 → 128 (GELU)\nx + ffn: (T, 128)',
        'Stack N: nanoGPT 2 layers · MiniMind 8 layers',
      ],
    },
  },
};
