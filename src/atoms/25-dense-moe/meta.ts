import moeData from '../../data/moe.json';
import type { AtomDef } from '../types';

type ModelCfg = {
  d: number;
  L: number;
  E: number;
  k: number;
  F: number;
  Fs: number;
  full_attn: number;
  linear_attn: number;
  aux: number;
};

export type MoeModel = {
  id: string;
  kind: string;
  card: string;
  total: number;
  vision: number;
  mtp: number;
  text_stored: number;
  active: number;
  active_ratio: number;
  active_ratio_text: number;
  mem_bf16_gb: number;
  mem_4bit_gb: number;
  train_adamw_gb: number;
  fwd_flops_per_token: number;
  train_flops_per_token: number;
  attention: number;
  embedding: number;
  lm_head: number;
  dense_mlp: number;
  experts_stored: number;
  experts_active: number;
  shared_expert: number;
  router: number;
  inactive_experts: number;
  config: ModelCfg | null;
};

const MODELS = moeData.models as unknown as MoeModel[];
const D = MODELS.find((m) => m.id === 'Qwen3.5-9B')!;
const M = MODELS.find((m) => m.id === 'Qwen3.5-35B-A3B')!;
const C = M.config!;

const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;
const PCT = (x: number) => `${(x * 100).toFixed(1)}%`;
const G = (n: number) => `${(n / 1e9).toFixed(1)} GFLOP`;
const GB = (n: number) => `${n.toFixed(1)} GB`;

const CODE = `import json

def load(path):
    return json.load(open(path))["text_config"]

dense = load("Qwen3.5-9B/config.json")
moe   = load("Qwen3.5-35B-A3B/config.json")

# dense: one FFN per layer, every token runs all of it
d, L, F = dense["hidden_size"], dense["num_hidden_layers"], dense["intermediate_size"]
ffn_dense = L * 3 * d * F                    # SwiGLU gate + up + down

# MoE: E experts per layer, the router keeps k per token
d, L = moe["hidden_size"], moe["num_hidden_layers"]
E, k = moe["num_experts"], moe["num_experts_per_tok"]
F, Fs = moe["moe_intermediate_size"], moe["shared_expert_intermediate_size"]
experts_stored = L * E * 3 * d * F           # all 256 live in memory
experts_active = L * k * 3 * d * F           # only 8 run per token
shared         = L * 3 * d * Fs              # shared expert, always on

N_total  = 35_951_822_704                    # sum of safetensors shapes
N_active = N_total - (experts_stored - experts_active) \\
           - 446_571_248 - 844_640_768       # minus vision tower, MTP
mem_gb    = N_total * 2 / 1e9                # bf16: every weight resident
flops_tok = 6 * N_active                     # 2N fwd + 4N bwd per token

# routing is the only new operation
def moe_ffn(x, W_gate, experts):
    logits = x @ W_gate.T                    # [tokens, 256] router scores
    w, idx = logits.softmax(-1).topk(k, -1)  # 8 experts per token
    return sum(w_i * experts[i](x) for w_i, i in zip(w, idx)) + shared_expert(x)

LADDER = [("9B", 9.653e9, 8.954e9),
          ("35B-A3B", 35.952e9, 3.455e9),
          ("122B-A10B", 125.086e9, 9.771e9),
          ("397B-A17B", 403.398e9, 17.349e9)]
for name, total, active in LADDER:
    print(name, f"{active / total:.1%}", f"{total * 2 / 1e9:.0f} GB")`;

export const def: AtomDef = {
  slug: 'dense-moe',
  num: '3.8',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [3, 4, 6, 10, 11] },
    { from: 90, at: 140, lines: [7, 14, 15, 16, 17, 18, 19, 30, 31] },
    { from: 180, at: 225, lines: [21, 22, 23, 24, 25] },
    { from: 250, at: 300, lines: [33, 34, 35, 36, 37, 38] },
  ],
  text: {
    zh: {
      title: 'dense vs MoE：存储 ≠ 每 token 计算',
      subtitle:
        'dense 每个 token 都跑全部权重；MoE 只把 FFN 换成很多专家，router 每 token 只选几个。用真实的 Qwen3.5 家族配置与 safetensors 参数量，把“容量”和“算力”拆开算。',
      tags: ['MoE', 'dense', 'experts', 'router', 'sparsity', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-35B-A3B config.json', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B/blob/main/config.json' },
        { label: 'Qwen3.5-35B-A3B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B' },
        { label: 'Sparsely-gated MoE (Shazeer, 2017)', href: 'https://arxiv.org/abs/1701.06538' },
        { label: 'Switch Transformers (2021)', href: 'https://arxiv.org/abs/2101.03961' },
      ],
      code: CODE,
      notes: [
        `dense 的 FFN：每层一个 FFN（SwiGLU 三个矩阵），9B 一共存了 ${B(D.dense_mlp)} 的 FFN 参数，每个 token 都要全部算一遍。text 参数 ${B(D.active)} 全部激活——存多少，算什么。`,
        `MoE 只把 FFN 换成 ${C.E} 个专家：router 打分后每个 token 取 top-${C.k}（${((C.k / C.E) * 100).toFixed(1)}%），再加 1 个 always-on shared expert。专家权重存 ${B(M.experts_stored)}，但每个 token 只激活 ${B(M.experts_active)}；attention 仍是 dense。按此口径 text active ≈ ${B(M.active)}（模型卡标称 35B-A3B / 3B 激活）。`,
        `存储 ≠ 计算：${B(M.total)} 常驻显存（bf16 ${GB(M.mem_bf16_gb)}），每个 text token 只激活 ${B(M.active)}（${PCT(M.active_ratio)}）。所以每 token 训练算力 6N_active ≈ ${G(M.train_flops_per_token)}，反而比 9B dense 的 ${G(D.train_flops_per_token)} 低 2.6×；代价是显存 3.7×、AdamW 训练态 ${GB(M.train_adamw_gb)}。`,
        `同家族排开：9B/27B 的 text 权重全部激活（占含 vision/MTP 的总存储 ${PCT(MODELS[0].active_ratio)}/${PCT(MODELS[1].active_ratio)}），35B-A3B / 122B-A10B / 397B-A17B 只激活 ${PCT(M.active_ratio)} / ${PCT(MODELS[3].active_ratio)} / ${PCT(MODELS[4].active_ratio)}（后两者与官方 A10B/A17B 吻合）。MoE 用显存、all-to-all 通信和专家并行换每 token 计算；router aux loss ${C.aux} 维持负载均衡。`,
      ],
      outputs: [
        `dense 9B · FFN ${B(D.dense_mlp)} · text active ${B(D.active)} / ${B(D.total)} stored (${PCT(D.active_ratio)}) · all FFN weights used`,
        `MoE 35B · ${C.L} × ${C.E} experts = ${B(M.experts_stored)} stored · top-${C.k} = ${B(M.experts_active)} active · shared ${B(M.shared_expert)} · router ${B(M.router)}`,
        `stored ${B(M.total)} · active ${B(M.active)}/token (${PCT(M.active_ratio)}) · ${GB(M.mem_bf16_gb)} bf16 · 6N_active ${G(M.train_flops_per_token)} vs dense 9B ${G(D.train_flops_per_token)}`,
        `9B ${PCT(MODELS[0].active_ratio)} · 27B ${PCT(MODELS[1].active_ratio)} · 35B-A3B ${PCT(M.active_ratio)} · 122B-A10B ${PCT(MODELS[3].active_ratio)} · 397B-A17B ${PCT(MODELS[4].active_ratio)} (active/stored; bf16 ${MODELS.map((m) => m.mem_bf16_gb.toFixed(0)).join('/')} GB)`,
      ],
    },
    en: {
      title: 'Dense vs MoE: storage ≠ per-token compute',
      subtitle:
        'A dense model runs all of its weights on every token; MoE replaces only the FFN with many experts and routes each token to a few. Using the real Qwen3.5 configs and safetensors parameter counts, split “capacity” from “compute”.',
      tags: ['MoE', 'dense', 'experts', 'router', 'sparsity', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-35B-A3B config.json', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B/blob/main/config.json' },
        { label: 'Qwen3.5-35B-A3B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B' },
        { label: 'Sparsely-gated MoE (Shazeer, 2017)', href: 'https://arxiv.org/abs/1701.06538' },
        { label: 'Switch Transformers (2021)', href: 'https://arxiv.org/abs/2101.03961' },
      ],
      code: CODE,
      notes: [
        `A dense FFN is one FFN per layer (three SwiGLU matrices). The 9B stores ${B(D.dense_mlp)} of FFN params and every token runs all of them. All ${B(D.active)} text params are active — stored equals computed.`,
        `MoE swaps only the FFN for ${C.E} experts: the router scores them and each token keeps top-${C.k} (${((C.k / C.E) * 100).toFixed(1)}%), plus one always-on shared expert. ${B(M.experts_stored)} of expert weights are stored, but only ${B(M.experts_active)} activate per token; attention stays dense. By this count, text active ≈ ${B(M.active)} (the card labels the model 35B-A3B / 3B active).`,
        `Storage ≠ compute: ${B(M.total)} resident (${GB(M.mem_bf16_gb)} bf16), yet a text token activates ${B(M.active)} (${PCT(M.active_ratio)}). Training compute per token 6N_active ≈ ${G(M.train_flops_per_token)}, 2.6× below dense 9B's ${G(D.train_flops_per_token)}; the price is 3.7× memory and a ${GB(M.train_adamw_gb)} AdamW training state.`,
        `Across the family: 9B/27B activate all text weights (${PCT(MODELS[0].active_ratio)}/${PCT(MODELS[1].active_ratio)} of the total that includes vision/MTP), while 35B-A3B / 122B-A10B / 397B-A17B activate only ${PCT(M.active_ratio)} / ${PCT(MODELS[3].active_ratio)} / ${PCT(MODELS[4].active_ratio)} (the last two match the official A10B/A17B names). MoE trades memory, all-to-all traffic and expert parallelism for per-token compute; router aux loss ${C.aux} keeps experts balanced.`,
      ],
      outputs: [
        `dense 9B · FFN ${B(D.dense_mlp)} · text active ${B(D.active)} / ${B(D.total)} stored (${PCT(D.active_ratio)}) · all FFN weights used`,
        `MoE 35B · ${C.L} × ${C.E} experts = ${B(M.experts_stored)} stored · top-${C.k} = ${B(M.experts_active)} active · shared ${B(M.shared_expert)} · router ${B(M.router)}`,
        `stored ${B(M.total)} · active ${B(M.active)}/token (${PCT(M.active_ratio)}) · ${GB(M.mem_bf16_gb)} bf16 · 6N_active ${G(M.train_flops_per_token)} vs dense 9B ${G(D.train_flops_per_token)}`,
        `9B ${PCT(MODELS[0].active_ratio)} · 27B ${PCT(MODELS[1].active_ratio)} · 35B-A3B ${PCT(M.active_ratio)} · 122B-A10B ${PCT(MODELS[3].active_ratio)} · 397B-A17B ${PCT(MODELS[4].active_ratio)} (active/stored; bf16 ${MODELS.map((m) => m.mem_bf16_gb.toFixed(0)).join('/')} GB)`,
      ],
    },
  },
};
