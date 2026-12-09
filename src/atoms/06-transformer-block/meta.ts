import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'transformer-block',
  num: '2.2',
  title: 'Transformer Block',
  subtitle:
    '一个 token 的向量在块里走一圈：LN → 多头注意力 → 残差 → LN → FFN → 残差。输入输出同形状，所以能一层层往上叠。',
  durationInFrames: 300,
  fps: 30,
  tags: ['Transformer', '残差', 'FFN', '核心'],
  refs: [
    { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
    {
      label: 'The Illustrated Transformer',
      href: 'https://jalammar.github.io/illustrated-transformer/',
    },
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
  steps: [
    {
      from: 0,
      at: 0,
      lines: [1, 2, 4, 5, 6, 7, 8],
      note: '一个 Block = 两个子层：多头注意力 + FFN',
    },
    {
      from: 90,
      at: 155,
      lines: [12],
      note: 'LN₁ → 多头注意力 → 残差加回 x',
    },
    {
      from: 190,
      at: 250,
      lines: [13],
      note: 'LN₂ → FFN（升维再降维）→ 第二次残差',
    },
    {
      from: 265,
      at: 288,
      lines: [14, 11],
      note: '输出仍是 (T, d)，可原地叠 N 层',
    },
  ],
  outputs: [
    'x: (T, 128)   # 每个 token 一个向量\nblock = Block(d=128, h=4)',
    'ln1(x): (T, 128)\nattn: 4 头 → concat → W_O → (T, 128)\nx + attn: (T, 128)',
    'ffn: 128 → 512 → 128 (GELU)\nx + ffn: (T, 128)',
    '堆 N 层：nanoGPT 2 层 · MiniMind 8 层\n每层输入输出都是 (T, d)',
  ],
};
