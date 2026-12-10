import scale from '../../data/scale.json';
import type { AtomDef } from '../types';

const P = scale.params;
const C = scale.compute;
const M = scale.memory;
const K = scale.kv;

const B = (n: number) => `${(n / 1e9).toFixed(3)}B`;
const e2 = (n: number) => n.toExponential(2);

const CODE = `import json

cfg = json.load(open("Qwen3.5-9B/config.json"))["text_config"]
N = 9_653_104_368          # HF safetensors total (bf16), incl. vision

d, F = cfg["hidden_size"], cfg["intermediate_size"]
L, V = cfg["num_hidden_layers"], cfg["vocab_size"]
full = cfg["layer_types"].count("full_attention")   # 8 of 32

embed = V * d
mlp = L * 3 * d * F                                 # SwiGLU: gate, up, down
q = cfg["num_attention_heads"] * cfg["head_dim"]
kv = cfg["num_key_value_heads"] * cfg["head_dim"]
attn = full * (d*q + 2*d*kv + q*d)
rest = N - (embed + mlp + attn)                     # linear-attn + vision + norms

D = 1e12                                            # training tokens
flops = 6 * N * D                                   # 2N fwd + 4N bwd per token
gpu_h = flops / (989e12 * 0.4) / 3600               # H100 bf16, 40% MFU

mem_4bit = N * 0.5 / 1e9                            # GB, inference
mem_bf16 = N * 2 / 1e9
mem_train = N * 16 / 1e9                            # weights+grads+master+Adam m,v

kv_b = 2 * full * cfg["num_key_value_heads"] * cfg["head_dim"] * 2
ctx_gib = kv_b * cfg["max_position_embeddings"] / 2**30`;

export const def: AtomDef = {
  slug: 'scale',
  num: '3.7',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [3, 4, 6, 7, 8, 10, 11, 12, 13, 14, 15] },
    { from: 90, at: 140, lines: [17, 18, 19] },
    { from: 180, at: 225, lines: [21, 22, 23] },
    { from: 250, at: 300, lines: [8, 25, 26] },
  ],
  text: {
    zh: {
      title: '规模与算力：params × tokens × FLOPs',
      subtitle:
        '模型规模不是玄学：参数量可以从 config 拆出来，训练算力≈6ND，显存=参数×字节/参数，上下文成本=每 token 的 KV。拿真实的 Qwen3.5-9B config 逐项算。',
      tags: ['scale', 'compute', 'FLOPs', 'memory', 'KV cache', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B config.json', href: 'https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json' },
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Chinchilla (2022)', href: 'https://arxiv.org/abs/2203.15556' },
      ],
      code: CODE,
      notes: [
        `参数 = 词表 + 每层(注意力 + MLP)。真实 config：embedding ${B(P.embedding)}（${((P.embedding / P.total) * 100).toFixed(1)}%），32 层 MLP ${B(P.mlp)}，8 层 full attention ${B(P.full_attention)}；余下 ${B(P.residual)} 是 24 层线性注意力 + 视觉塔 + norm。总量 ${B(P.total)} 来自 HF safetensors。`,
        `训练算力 ≈ 6ND（每 token 前向 2N、反向 4N）。9.65B × 1T tokens = ${e2(C.train_flops)} FLOPs；H100 BF16 峰值 ${C.h100_peak_tflops} TFLOPS、${Math.round(C.mfu * 100)}% MFU → ${Math.round(C.h100_hours).toLocaleString()} GPU·小时（512 卡约 ${Math.round(C.gpus_512_hours)} 小时）。Chinchilla 20 tok/param ≈ ${B(C.chinchilla_tokens)} tokens。`,
        `显存 = 参数 × 字节/参数：bf16 推理 ${M.infer_bf16_gb.toFixed(1)} GB，4bit 推理 ${M.infer_4bit_gb.toFixed(1)} GB；AdamW 训练 16 B/参数（权重 2 + 梯度 2 + fp32 master 4 + m 4 + v 4）= ${M.train_adamw_gb.toFixed(0)} GB，还没算激活。`,
        `KV cache 是上下文的账单：只有 ${scale.arch.full_attention_layers} 层是 full attention，每 token 2×8×4×256×2 = ${K.kib_per_token} KiB。${(K.context / 1024).toFixed(0)}K 上下文 → ${K.ctx_gib} GiB；若 32 层全是 full attention → ${K.all_full_layers_ctx_gib} GiB。线性层只保留固定大小状态。`,
      ],
      outputs: [
        `params ${P.total.toLocaleString()} · embed ${B(P.embedding)} · MLP ${B(P.mlp)} · attn ${B(P.full_attention)} · rest ${B(P.residual)}`,
        `6·9.65B·1T = ${e2(C.train_flops)} FLOPs · ${Math.round(C.h100_hours).toLocaleString()} H100-hours @40% MFU · 512 GPUs ≈ ${Math.round(C.gpus_512_hours)} h`,
        `4bit ${M.infer_4bit_gb.toFixed(2)} GB · bf16 ${M.infer_bf16_gb.toFixed(2)} GB · AdamW train ${M.train_adamw_gb.toFixed(2)} GB (16 B/param)`,
        `KV ${K.kib_per_token} KiB/token · 256K ctx = ${K.ctx_gib} GiB · all-32-layer would be ${K.all_full_layers_ctx_gib} GiB`,
      ],
    },
    en: {
      title: 'Scale and compute: params × tokens × FLOPs',
      subtitle:
        'Scale is arithmetic: parameters come out of config, training compute ≈ 6ND, memory is params × bytes/param, and context costs KV per token. Work it out on the real Qwen3.5-9B config.',
      tags: ['scale', 'compute', 'FLOPs', 'memory', 'KV cache', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B config.json', href: 'https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json' },
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Chinchilla (2022)', href: 'https://arxiv.org/abs/2203.15556' },
      ],
      code: CODE,
      notes: [
        `Params = vocab + per-layer (attention + MLP). Real config: embedding ${B(P.embedding)} (${((P.embedding / P.total) * 100).toFixed(1)}%), 32-layer MLP ${B(P.mlp)}, 8 full-attention layers ${B(P.full_attention)}; the remaining ${B(P.residual)} is 24 linear-attention layers + vision tower + norms. The ${B(P.total)} total comes from HF safetensors.`,
        `Training compute ≈ 6ND (2N forward + 4N backward per token). 9.65B × 1T tokens = ${e2(C.train_flops)} FLOPs; H100 BF16 peak ${C.h100_peak_tflops} TFLOPS at ${Math.round(C.mfu * 100)}% MFU → ${Math.round(C.h100_hours).toLocaleString()} GPU-hours (≈ ${Math.round(C.gpus_512_hours)} h on 512 GPUs). Chinchilla's 20 tok/param ≈ ${B(C.chinchilla_tokens)} tokens.`,
        `Memory = params × bytes/param: bf16 inference ${M.infer_bf16_gb.toFixed(1)} GB, 4bit ${M.infer_4bit_gb.toFixed(1)} GB; AdamW training 16 B/param (weights 2 + grads 2 + fp32 master 4 + m 4 + v 4) = ${M.train_adamw_gb.toFixed(0)} GB before activations.`,
        `KV cache is the context bill: only ${scale.arch.full_attention_layers} layers are full attention, so each token costs 2×8×4×256×2 = ${K.kib_per_token} KiB. A ${(K.context / 1024).toFixed(0)}K context → ${K.ctx_gib} GiB; if all 32 layers were full attention → ${K.all_full_layers_ctx_gib} GiB. Linear layers keep only a fixed-size state.`,
      ],
      outputs: [
        `params ${P.total.toLocaleString()} · embed ${B(P.embedding)} · MLP ${B(P.mlp)} · attn ${B(P.full_attention)} · rest ${B(P.residual)}`,
        `6·9.65B·1T = ${e2(C.train_flops)} FLOPs · ${Math.round(C.h100_hours).toLocaleString()} H100-hours @40% MFU · 512 GPUs ≈ ${Math.round(C.gpus_512_hours)} h`,
        `4bit ${M.infer_4bit_gb.toFixed(2)} GB · bf16 ${M.infer_bf16_gb.toFixed(2)} GB · AdamW train ${M.train_adamw_gb.toFixed(2)} GB (16 B/param)`,
        `KV ${K.kib_per_token} KiB/token · 256K ctx = ${K.ctx_gib} GiB · all-32-layer would be ${K.all_full_layers_ctx_gib} GiB`,
      ],
    },
  },
};
