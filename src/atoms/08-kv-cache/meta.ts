import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'kv-cache',
  num: '2.4',
  title: '自回归 + 流式 + KV cache',
  subtitle:
    '生成是一个循环：用已有上下文预测下一个 token，接回去再算。prefill 一次并行处理 prompt 并填满 KV cache；之后每步只喂新 token、复用历史 K/V，token 一边生成一边流式返回。',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 246,
  tags: ['自回归', 'KV cache', '流式', '推理'],
  refs: [
    {
      label: 'HF · KV cache',
      href: 'https://huggingface.co/docs/transformers/en/kv_cache',
    },
    {
      label: 'HF · How caching works',
      href: 'https://huggingface.co/docs/transformers/en/cache_explanation',
    },
    {
      label: 'nanoGPT · generate',
      href: 'https://github.com/karpathy/nanoGPT/blob/master/model.py',
    },
  ],
  code: `def stream(ids, model, n=64):
    cache = DynamicCache()      # 每层 K,V
    kw = dict(cache=cache, use_cache=True)

    # prefill：prompt 一次并行算完
    out = model(ids, **kw)
    nxt = sample(out.logits[:, -1])
    yield decode(nxt)           # 流式返回首 token

    # decode：只喂新 token，复用 K/V
    for _ in range(n - 1):
        out = model(nxt, **kw)
        nxt = sample(out.logits[:, -1])
        yield decode(nxt)       # 循环流式输出

# 无 cache：每步重喂整个前缀 → 越生成越慢`,
  steps: [
    {
      from: 0,
      at: 65,
      lines: [1, 2, 3, 5, 6, 7, 8],
      note: 'prefill：prompt 一次并行过模型，填满 cache；采样出第一个 token',
    },
    {
      from: 70,
      at: 105,
      lines: [10, 11, 12],
      note: 'decode：只喂 1 个新 token，Q 只算它，K/V 全部读 cache',
    },
    {
      from: 170,
      at: 246,
      lines: [13, 14],
      note: '采样 → 流式返回 → 接回输入；cache 每次 +1',
    },
    {
      from: 250,
      at: 290,
      lines: [16],
      note: '无 cache 每步重算整个前缀；有 cache 每步只前向 1 个新 token',
    },
  ],
  outputs: [
    'cache[ℓ] = (K, V), shape ≈ (B, H, T, d_head)\nprefill: T = 5（prompt 一次并行）\nnext_id = "Paris" → yield',
    'forward: 1 个 token（"Paris"）\nQ: 1 × d；K/V: T × d → attn 1 × T\ncache 长度: 5 → 6',
    '"." → "It" → "is" → "the"\n每步 cache +1，流式返回 1 个 token\ncache 长度: 6 → 7 → 8 → 9 → 10',
    '无 cache: 5+6+7+8+9 = 35 次 token 前向\n有 cache: 5(prefill) + 5×1 = 10\nattention 仍读全部历史 K/V；省的是前缀重算',
  ],
};
