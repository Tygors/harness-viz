import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'kv-cache',
  num: '2.4',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 246,
  frames: [
    { from: 0, at: 65, lines: [1, 2, 3, 5, 6, 7, 8] },
    { from: 70, at: 105, lines: [10, 11, 12] },
    { from: 170, at: 246, lines: [13, 14] },
    { from: 250, at: 290, lines: [16] },
  ],
  text: {
    zh: {
      title: '自回归 + 流式 + KV cache',
      subtitle:
        '生成是一个循环：用已有上下文预测下一个 token，接回去再算。prefill 一次并行处理 prompt 并填满 KV cache；之后每步只喂新 token、复用历史 K/V，token 一边生成一边流式返回。',
      tags: ['自回归', 'KV cache', '流式', '推理'],
      refs: [
        { label: 'HF · KV cache', href: 'https://huggingface.co/docs/transformers/en/kv_cache' },
        { label: 'HF · How caching works', href: 'https://huggingface.co/docs/transformers/en/cache_explanation' },
        { label: 'nanoGPT · generate', href: 'https://github.com/karpathy/nanoGPT/blob/master/model.py' },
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
      notes: [
        'prefill：prompt 一次并行过模型，填满 cache；采样出第一个 token',
        'decode：只喂 1 个新 token，Q 只算它，K/V 全部读 cache',
        '采样 → 流式返回 → 接回输入；cache 每次 +1',
        '无 cache 每步重算整个前缀；有 cache 每步只前向 1 个新 token',
      ],
      outputs: [
        'cache[ℓ] = (K, V), shape ≈ (B, H, T, d_head)\nprefill: T = prompt 长度\nnext_id = 首个生成 token → yield',
        'forward: 1 个 token\nQ: 1 × d；K/V: T × d → attn 1 × T\ncache 长度: +1',
        '每步 cache +1，流式返回 1 个 token\ncache 长度随生成增长',
        '无 cache: 每步重算整个前缀\n有 cache: prefill + 每步 1 个 token\nattention 仍读全部历史 K/V',
      ],
    },
    en: {
      title: 'Autoregressive + Streaming + KV cache',
      subtitle:
        'Generation is a loop: predict the next token, append it, predict again. Prefill runs the prompt once in parallel and fills the KV cache; then each step feeds only the new token, reuses past K/V, and streams tokens back.',
      tags: ['autoregressive', 'KV cache', 'streaming', 'inference'],
      refs: [
        { label: 'HF · KV cache', href: 'https://huggingface.co/docs/transformers/en/kv_cache' },
        { label: 'HF · How caching works', href: 'https://huggingface.co/docs/transformers/en/cache_explanation' },
        { label: 'nanoGPT · generate', href: 'https://github.com/karpathy/nanoGPT/blob/master/model.py' },
      ],
      code: `def stream(ids, model, n=64):
    cache = DynamicCache()      # per-layer K,V
    kw = dict(cache=cache, use_cache=True)

    # prefill: run the prompt in parallel
    out = model(ids, **kw)
    nxt = sample(out.logits[:, -1])
    yield decode(nxt)           # stream the first token

    # decode: feed only the new token, reuse K/V
    for _ in range(n - 1):
        out = model(nxt, **kw)
        nxt = sample(out.logits[:, -1])
        yield decode(nxt)       # loop and stream

# no cache: re-feed the whole prefix each step`,
      notes: [
        'prefill: prompt runs in parallel, fills the cache, samples the first token',
        'decode: feed one new token; Q is just that token; K/V come from cache',
        'Sample → stream → append; cache grows by one each step',
        'No cache re-runs the prefix; with cache each step forwards only one new token',
      ],
      outputs: [
        'cache[ℓ] = (K, V), shape ≈ (B, H, T, d_head)\nprefill: T = prompt length\nnext_id = first token → yield',
        'forward: 1 token\nQ: 1 × d; K/V: T × d → attn 1 × T\ncache length: +1',
        'cache grows by one per step; one streamed token per step',
        'No cache: re-run the whole prefix each step\nWith cache: prefill + 1 token per step\nAttention still reads all past K/V',
      ],
    },
  },
};
