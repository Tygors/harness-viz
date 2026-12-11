import { POSITION } from '../../data/position';
import type { AtomDef } from '../types';

const q = POSITION.qwen;
const n = POSITION.nanogpt;
const f = POSITION.freqs;

export const def: AtomDef = {
  slug: 'position',
  num: '1.4',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2] },
    { from: 90, at: 140, lines: [4, 5, 6] },
    { from: 180, at: 225, lines: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] },
    { from: 250, at: 285, lines: [22, 23] },
  ],
  text: {
    zh: {
      title: '位置编码 Positional encoding',
      subtitle:
        '注意力本身不知道顺序。看两种把位置注入的办法：nanoGPT 学习的 wpe 表，和 Qwen3.5-9B 的 RoPE 旋转——真实 head_dim 256、rope_theta 1e7、262,144 个位置。',
      tags: ['位置编码', 'RoPE', '长上下文', '核心'],
      refs: [
        { label: 'RoFormer (RoPE)', href: 'https://arxiv.org/abs/2104.09864' },
        { label: 'Qwen3.5-9B config', href: 'https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json' },
        { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
        { label: 'Attention Is All You Need', href: 'https://arxiv.org/abs/1706.03762' },
      ],
      code: `# 注意力对顺序不敏感：q @ k.T 与 token 顺序无关
scores = q @ k.transpose(-2, -1) / sqrt(head_dim)

# nanoGPT：学习式绝对位置
self.wpe = nn.Embedding(block_size, n_embd)        # 48 × 128
x = tok_emb(idx) + self.wpe(torch.arange(t))       # 相加，不拼接

# Qwen3.5-9B RoPE：按位置旋转 Q/K
rope_theta, head_dim = 10_000_000, 256
dim = int(head_dim * 0.25)                         # 256 维里只旋转 64 维
inv_freq = 1.0 / (rope_theta ** (torch.arange(0, dim, 2) / dim))
freqs = pos[:, None] * inv_freq[None, :]           # (262144, 32)
cos, sin = freqs.cos(), freqs.sin()
def rotate_half(x):
    x1, x2 = x[..., :x.shape[-1]//2], x[..., x.shape[-1]//2:]
    return torch.cat([-x2, x1], dim=-1)
q_rot = q[..., :dim] * cos + rotate_half(q[..., :dim]) * sin
k_rot = k[..., :dim] * cos + rotate_half(k[..., :dim]) * sin
q = torch.cat([q_rot, q[..., dim:]], dim=-1)       # 其余 192 维直接通过
k = torch.cat([k_rot, k[..., dim:]], dim=-1)

# 旋转后：q_m · k_n = f(m - n)
# 没有位置表；位置可到 262,144`,
      notes: [
        '只做 q·kᵀ，顺序被完全抹掉：把 token 打乱，分数只是跟着换位置，模型看不出差别。',
        `nanoGPT 学一张绝对位置表 wpe[${n.block_size},${n.n_embd}]，每个位置一行，加到 token 向量上；简单，但最多到 ${n.block_size}。`,
        `Qwen3.5-9B 用 RoPE 旋转 Q/K：${q.rotary_dim} / ${q.head_dim} 维旋转，rope_theta 1e7，位置最多 ${q.max_position_embeddings.toLocaleString('en-US')}。`,
        `旋转后 q_m·k_n 只依赖 (m−n)：没有位置表，长上下文靠频率分层。最快的一对在 ${q.max_position_embeddings.toLocaleString('en-US')} 位内绕 ${Math.round(f.wraps_at_max[0]).toLocaleString('en-US')} 圈，最慢的一对 cos≈${f.cos_at_max[4].toFixed(3)}。`,
      ],
      outputs: [
        'scores = q·kᵀ / √d\n打乱 token 只会重排同一组分数',
        `wpe.weight → (${n.block_size}, ${n.n_embd})\nx → (T, ${n.n_embd})`,
        `旋转 ${q.rotary_dim}/${q.head_dim} 维\ninv_freq → (${q.inv_freq_pairs},)\nfreqs → (${q.max_position_embeddings.toLocaleString('en-US')}, ${q.inv_freq_pairs})`,
        `q_m·k_n = f(m−n)\n最大位置 ${q.max_position_embeddings.toLocaleString('en-US')}\n最快一对绕 ${Math.round(f.wraps_at_max[0]).toLocaleString('en-US')} 圈\n最慢一对 cos ${f.cos_at_max[4].toFixed(3)}`,
      ],
    },
    en: {
      title: 'Positional encoding',
      subtitle:
        'Attention alone has no order. Two ways to inject position: nanoGPT’s learned wpe table, and Qwen3.5-9B’s RoPE rotation — real head_dim 256, rope_theta 1e7, 262,144 positions.',
      tags: ['positional encoding', 'RoPE', 'long context', 'core'],
      refs: [
        { label: 'RoFormer (RoPE)', href: 'https://arxiv.org/abs/2104.09864' },
        { label: 'Qwen3.5-9B config', href: 'https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json' },
        { label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' },
        { label: 'Attention Is All You Need', href: 'https://arxiv.org/abs/1706.03762' },
      ],
      code: `# attention is order-blind: q @ k.T ignores token order
scores = q @ k.transpose(-2, -1) / sqrt(head_dim)

# nanoGPT: learned absolute positions
self.wpe = nn.Embedding(block_size, n_embd)        # 48 × 128
x = tok_emb(idx) + self.wpe(torch.arange(t))       # add, not concat

# Qwen3.5-9B RoPE: rotate Q/K by position
rope_theta, head_dim = 10_000_000, 256
dim = int(head_dim * 0.25)                         # 64 of 256 dims rotate
inv_freq = 1.0 / (rope_theta ** (torch.arange(0, dim, 2) / dim))
freqs = pos[:, None] * inv_freq[None, :]           # (262144, 32)
cos, sin = freqs.cos(), freqs.sin()
def rotate_half(x):
    x1, x2 = x[..., :x.shape[-1]//2], x[..., x.shape[-1]//2:]
    return torch.cat([-x2, x1], dim=-1)
q_rot = q[..., :dim] * cos + rotate_half(q[..., :dim]) * sin
k_rot = k[..., :dim] * cos + rotate_half(k[..., :dim]) * sin
q = torch.cat([q_rot, q[..., dim:]], dim=-1)       # 192 dims pass through
k = torch.cat([k_rot, k[..., dim:]], dim=-1)

# after rotation: q_m · k_n = f(m - n)
# no learned table; positions up to 262,144`,
      notes: [
        'Just q·kᵀ and order is gone: shuffle the tokens and the same scores come back, only reordered. The model cannot tell.',
        `nanoGPT learns one absolute vector per position, wpe[${n.block_size},${n.n_embd}], and adds it to the token vector; simple, but capped at ${n.block_size}.`,
        `Qwen3.5-9B uses RoPE: rotate Q/K in ${q.rotary_dim} of ${q.head_dim} dims, rope_theta 1e7, positions up to ${q.max_position_embeddings.toLocaleString('en-US')}.`,
        `After rotation q_m·k_n depends only on (m−n): no position table, long context via frequency bands. The fastest pair wraps ${Math.round(f.wraps_at_max[0]).toLocaleString('en-US')}× across ${q.max_position_embeddings.toLocaleString('en-US')}; the slowest stays at cos≈${f.cos_at_max[4].toFixed(3)}.`,
      ],
      outputs: [
        'scores = q·kᵀ / √d\npermuting tokens only reorders the same scores',
        `wpe.weight → (${n.block_size}, ${n.n_embd})\nx → (T, ${n.n_embd})`,
        `rotary ${q.rotary_dim}/${q.head_dim} dims\ninv_freq → (${q.inv_freq_pairs},)\nfreqs → (${q.max_position_embeddings.toLocaleString('en-US')}, ${q.inv_freq_pairs})`,
        `q_m·k_n = f(m−n)\nmax position ${q.max_position_embeddings.toLocaleString('en-US')}\nfast pair wraps ${Math.round(f.wraps_at_max[0]).toLocaleString('en-US')}×\nslow pair cos ${f.cos_at_max[4].toFixed(3)}`,
      ],
    },
  },
};
