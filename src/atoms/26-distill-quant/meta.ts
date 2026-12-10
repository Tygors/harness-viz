import dq from '../../data/distill-quant.json';
import type { AtomDef } from '../types';

type CurvePoint = { epoch: number; val_loss: number; val_acc: number };
type Scheme = {
  name: string;
  bits: number;
  group: number | null;
  rel_mse: number;
  rel_fro: number;
  cos: number;
  max_abs: number;
  schemes?: number;
  top8_overlap?: number;
};
type DQData = {
  distill: {
    teacher: { arch: number[]; params: number; val_loss: number; val_acc: number };
    student_hard: { arch: number[]; params: number; val_loss: number; val_acc: number };
    student_soft: { arch: number[]; params: number; val_loss: number; val_acc: number };
    temperature: number;
    alpha: number;
    curves: { teacher: CurvePoint[]; hard: CurvePoint[]; soft: CurvePoint[] };
    example: { label: number; pixels: number[][]; teacher_logits: number[]; teacher: number[]; hard: number[]; soft: number[] };
  };
  quant: {
    repo: string;
    tensors: Record<string, { name: string; shape: number[] }>;
    schemes: { expert_down_proj: Scheme[]; router_gate: Scheme[] };
    model_params: number;
    memory_gb: Record<string, number>;
  };
};

const D = dq as unknown as DQData;
const K = D.distill;
const Q = D.quant;
const G = Q.schemes.expert_down_proj;
const R = Q.schemes.router_gate;
const findScheme = (rows: Scheme[], name: string) => rows.find((r) => r.name === name)!;

const PCT = (x: number) => `${(x * 100).toFixed(1)}%`;
const ERR = (x: number) => {
  const v = x * 100;
  return `${v.toFixed(v < 0.01 ? 4 : 2)}%`;
};
const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;

const CODE = `import torch
import torch.nn.functional as F

# distillation: a 1,210-param student learns a 26,122-param teacher
T, alpha = 4.0, 0.3
logits_s = student(x)
logits_t = teacher(x).detach()
soft_t = F.softmax(logits_t / T, dim=-1)      # soften the teacher
kd = F.kl_div(F.log_softmax(logits_s / T, -1), soft_t,
              reduction="batchmean") * T**2   # scale back by T^2
loss = alpha * F.cross_entropy(logits_s, y) + (1 - alpha) * kd

# quantization: one scale per group of weights
def quantize(w, bits=4, group=64):
    qmax = 2 ** (bits - 1) - 1        # 7 for int4
    g = w.reshape(-1, group)
    scale = g.abs().amax(1, keepdim=True) / qmax
    q = (g / scale).round().clamp(-qmax, qmax).to(torch.int8)
    return q, scale                   # 4-bit codes + fp16 scales

# dequantize: w_hat = q * scale; error = ||w - w_hat|| / ||w||
N = 35_951_822_704
memory = {"bf16": N * 2e0 / 1e9,
          "int8": N * 1e0 / 1e9,
          "int4": N * (0.5 + 2 / 64) / 1e9}   # + 1 scale / 64 weights

# real Qwen3.5-35B-A3B expert weight (2048x512, bf16)
# int8 per-tensor rel_mse 0.04% · int4 group64 0.94%
# router top-8 overlap: int8 96% · int4 g128 80% · int4 pt 47%`;

export const def: AtomDef = {
  slug: 'distill-quant',
  num: '3.9',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [5, 6, 7, 8] },
    { from: 90, at: 140, lines: [9, 10, 11] },
    { from: 180, at: 225, lines: [14, 15, 16, 17, 18, 19, 23, 24, 25] },
    { from: 250, at: 300, lines: [20, 21, 27, 28, 29] },
  ],
  text: {
    zh: {
      title: '蒸馏与量化：把模型变小，同时尽量不掉分',
      subtitle:
        '两条路：蒸馏让小的学生学大模型的概率分布（软目标），量化把权重从 16 bit 压到 8/4 bit（分组 scale）。蒸馏是 digits 小 MLP 的机制演示；量化是 Qwen3.5-35B-A3B 第 0 层 1 个 expert + router 的真实权重局部统计——都不是整模型评测。',
      tags: ['distillation', 'KD', 'temperature', 'quantization', 'int4', 'GPTQ'],
      refs: [
        { label: 'Hinton et al. · Distilling knowledge (2015)', href: 'https://arxiv.org/abs/1503.02531' },
        { label: 'GPTQ (2022)', href: 'https://arxiv.org/abs/2210.17323' },
        { label: 'Qwen3.5-122B-A10B-GPTQ-Int4', href: 'https://huggingface.co/Qwen/Qwen3.5-122B-A10B-GPTQ-Int4' },
        { label: 'Qwen3.5-35B-A3B-FP8', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B-FP8' },
      ],
      code: CODE,
      notes: [
        `蒸馏的第一步不是训练学生，而是让 teacher 先“想清楚”：同一张 8×8 手写数字，teacher（${K.teacher.params.toLocaleString()} 参数、${PCT(K.teacher.val_acc)}）输出 logits。除以温度 T=${K.temperature} 再 softmax，分布从 T=1 的 80/20 变成 48/34/14——6 和 1 的相似度被保留下来。`,
        `学生只有 ${K.student_soft.params.toLocaleString()} 参数、只给 400 个标签（teacher 用了全部 1,347 个训练样本），和 hard-label 学生同初始化。只学 one-hot：${PCT(K.student_hard.val_acc)}；加老师的软目标（T=${K.temperature}，α=${K.alpha}）：${PCT(K.student_soft.val_acc)}，+${((K.student_soft.val_acc - K.student_hard.val_acc) * 100).toFixed(1)}pp。同一个样本上 hard 学生 98% 押错 1，KD 学生保留 60% 给 6——软目标把“6 像 1”传了过去。`,
        `量化是另一条路：${B(Q.model_params)} 参数按字节折算，bf16 要 ${Q.memory_gb.bf16} GB；int8 ${Q.memory_gb.int8} GB；int4 ${Q.memory_gb.int4} GB。按 64 个权重一组存一个 fp16 scale（+0.03 B/参数），int4 实际 ${Q.memory_gb.int4_group64} GB。group 越小误差越低，但 scale 越多、额外开销越大。`,
        `真实 Qwen3.5-35B-A3B 第 0 层 1 个 expert 权重（2048×512）：int8 每张量 rel_mse ${ERR(findScheme(G, 'int8 per-tensor').rel_mse)}，int4 分组 64 是 ${ERR(findScheme(G, 'int4 group 64').rel_mse)}。但 router 很敏感：在 128 个随机激活上，int4 每张量只剩 ${PCT(findScheme(R, 'int4 per-tensor').top8_overlap!)} top-8 重合，分组 128 恢复到 ${PCT(findScheme(R, 'int4 group 128').top8_overlap!)}——量化不是“全模型一刀切”，router/敏感层通常保留更高精度。官方同时提供 FP8 / GPTQ-Int4 权重。`,
      ],
      outputs: [
        `teacher ${K.teacher.params.toLocaleString()} params · ${PCT(K.teacher.val_acc)} · T=1 80/20 → T=${K.temperature} 48/34/14 (classes 6/1/8)`,
        `student ${K.student_soft.params.toLocaleString()} params · 400 labels · hard ${PCT(K.student_hard.val_acc)} → KD ${PCT(K.student_soft.val_acc)} · same init`,
        `${B(Q.model_params)} params · bf16 ${Q.memory_gb.bf16} → int8 ${Q.memory_gb.int8} → int4 ${Q.memory_gb.int4} GB · group64 + scales ${Q.memory_gb.int4_group64} GB`,
        `expert int4 g64 rel_mse ${ERR(findScheme(G, 'int4 group 64').rel_mse)} · router top-8: int8 ${PCT(findScheme(R, 'int8 per-tensor').top8_overlap!)} / int4 g128 ${PCT(findScheme(R, 'int4 group 128').top8_overlap!)} / int4 pt ${PCT(findScheme(R, 'int4 per-tensor').top8_overlap!)}`,
      ],
    },
    en: {
      title: 'Distillation & quantization: smaller, with less loss',
      subtitle:
        'Two routes: distillation teaches a small student the teacher’s probability distribution (soft targets); quantization squeezes weights from 16 bits to 8/4 bits with group scales. Distillation is a digits MLP mechanism demo; quantization is local stats on one layer-0 expert + the router of Qwen3.5-35B-A3B — neither is a full-model evaluation.',
      tags: ['distillation', 'KD', 'temperature', 'quantization', 'int4', 'GPTQ'],
      refs: [
        { label: 'Hinton et al. · Distilling knowledge (2015)', href: 'https://arxiv.org/abs/1503.02531' },
        { label: 'GPTQ (2022)', href: 'https://arxiv.org/abs/2210.17323' },
        { label: 'Qwen3.5-122B-A10B-GPTQ-Int4', href: 'https://huggingface.co/Qwen/Qwen3.5-122B-A10B-GPTQ-Int4' },
        { label: 'Qwen3.5-35B-A3B-FP8', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B-FP8' },
      ],
      code: CODE,
      notes: [
        `Distillation starts by letting the teacher “think out loud”: on one 8×8 handwritten digit, the teacher (${K.teacher.params.toLocaleString()} params, ${PCT(K.teacher.val_acc)}) emits logits. Dividing by T=${K.temperature} before softmax turns an 80/20 distribution into 48/34/14 — the similarity between 6 and 1 survives.`,
        `The student has only ${K.student_soft.params.toLocaleString()} params and just 400 labels (the teacher used all 1,347 training examples), initialised identically to the hard-label baseline. One-hot only: ${PCT(K.student_hard.val_acc)}; with the teacher’s soft targets (T=${K.temperature}, α=${K.alpha}): ${PCT(K.student_soft.val_acc)}, +${((K.student_soft.val_acc - K.student_hard.val_acc) * 100).toFixed(1)} pp. On one sample the hard student is 98% wrong on class 1, while KD keeps 60% on 6 — soft targets transferred “6 looks like 1”.`,
        `Quantization is the other route: over ${B(Q.model_params)} params by byte arithmetic, bf16 costs ${Q.memory_gb.bf16} GB, int8 ${Q.memory_gb.int8} GB, int4 ${Q.memory_gb.int4} GB. One fp16 scale per 64 weights adds 0.03 B/param, so int4 is ${Q.memory_gb.int4_group64} GB in practice. Smaller groups cut error but need more scales and overhead.`,
        `Real Qwen3.5-35B-A3B layer-0 single expert weight (2048×512): int8 per-tensor rel_mse ${ERR(findScheme(G, 'int8 per-tensor').rel_mse)}, int4 group 64 ${ERR(findScheme(G, 'int4 group 64').rel_mse)}. The router is far more sensitive: on 128 random activations, int4 per-tensor keeps only ${PCT(findScheme(R, 'int4 per-tensor').top8_overlap!)} top-8 overlap; group 128 recovers ${PCT(findScheme(R, 'int4 group 128').top8_overlap!)}. Quantization is not one uniform setting — routers and sensitive layers often stay at higher precision. Qwen ships FP8 / GPTQ-Int4 weights for exactly this reason.`,
      ],
      outputs: [
        `teacher ${K.teacher.params.toLocaleString()} params · ${PCT(K.teacher.val_acc)} · T=1 80/20 → T=${K.temperature} 48/34/14 (classes 6/1/8)`,
        `student ${K.student_soft.params.toLocaleString()} params · 400 labels · hard ${PCT(K.student_hard.val_acc)} → KD ${PCT(K.student_soft.val_acc)} · same init`,
        `${B(Q.model_params)} params · bf16 ${Q.memory_gb.bf16} → int8 ${Q.memory_gb.int8} → int4 ${Q.memory_gb.int4} GB · group64 + scales ${Q.memory_gb.int4_group64} GB`,
        `expert int4 g64 rel_mse ${ERR(findScheme(G, 'int4 group 64').rel_mse)} · router top-8: int8 ${PCT(findScheme(R, 'int8 per-tensor').top8_overlap!)} / int4 g128 ${PCT(findScheme(R, 'int4 group 128').top8_overlap!)} / int4 pt ${PCT(findScheme(R, 'int4 per-tensor').top8_overlap!)}`,
      ],
    },
  },
};
