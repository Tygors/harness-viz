import dq from '../../data/distill-quant.json';
import type { AtomDef } from '../types';

type CurvePoint = { epoch: number; val_loss: number; val_acc: number };
type Toy = {
  teacher: { arch: number[]; params: number; val_loss: number; val_acc: number };
  student_hard: { arch: number[]; params: number; val_loss: number; val_acc: number };
  student_soft: { arch: number[]; params: number; val_loss: number; val_acc: number };
  temperature: number;
  alpha: number;
  curves: { teacher: CurvePoint[]; hard: CurvePoint[]; soft: CurvePoint[] };
  example: { label: number; pixels: number[][]; teacher_logits: number[]; teacher: number[]; hard: number[]; soft: number[] };
};
type Scheme = { name: string; bits: number; group: number | null; ppl: number; nll: number };
type FullQuant = {
  model: string;
  params: number;
  quantized_params: number;
  quantized_share: number;
  text: string;
  eval_tokens: number;
  schemes: Scheme[];
  generations: Record<string, string>;
};
type Data = { toy: Toy; full_quant: FullQuant };

const DATA = dq as unknown as Data;
const K = DATA.toy;
const Q = DATA.full_quant;

const PCT = (x: number) => `${(x * 100).toFixed(1)}%`;
const PPL = (x: number) => (x >= 1e5 ? x.toExponential(2) : x.toFixed(2));
const scheme = (name: string) => Q.schemes.find((s) => s.name === name)!;
const base = scheme('bf16');
const delta = (name: string) => {
  const d = (scheme(name).ppl / base.ppl - 1) * 100;
  return d < 0.05 && d > -0.05 ? '±0.0%' : `${d > 0 ? '+' : ''}${d.toFixed(1)}%`;
};
const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;
const GB = (n: number) => `${(n / 1e9).toFixed(2)} GB`;
const nAll = Q.params;
const nQ = Q.quantized_params;
const nRest = nAll - nQ;
const memBf16 = nAll * 2;
const memInt4 = nQ * (0.5 + 2 / 64) + nRest * 2;
const memAllInt4 = nAll * (0.5 + 2 / 64);

const CODE = `import math
import torch
import torch.nn.functional as F
from transformers import Qwen3_5ForConditionalGeneration as Qwen

# toy distillation (digits MLP): learn the teacher's soft distribution
T, alpha = 4.0, 0.3
logits_s = student(x)
logits_t = teacher(x).detach()
kd = F.kl_div(F.log_softmax(logits_s / T, -1),
              F.softmax(logits_t / T, -1),
              reduction="batchmean") * T**2
loss = alpha * F.cross_entropy(logits_s, y) + (1 - alpha) * kd

# full-model PTQ: Qwen3.5-0.8B-Base, every language-model Linear
model = Qwen.from_pretrained("Qwen/Qwen3.5-0.8B-Base",
                             dtype=torch.bfloat16, device_map="cuda")

def quant_(w, bits=4, group=64):
    qmax = 2 ** (bits - 1) - 1          # 7 for int4
    g = w.reshape(-1, group)
    scale = g.abs().amax(1, keepdim=True) / qmax
    g.copy_((g / scale).round().clamp(-qmax, qmax) * scale)

for m in model.model.language_model.modules():
    if isinstance(m, torch.nn.Linear):
        quant_(m.weight.data)

ppl = math.exp(eval_nll(model, ids))    # bf16 14.38 · int8 14.38
# int4 g64 17.17 · int4 per-tensor 3.5e6 · 58.3% params quantized
# 1.71 GB bf16 → 0.98 GB (linear-only int4), not 4x`;

export const def: AtomDef = {
  slug: 'distill-quant',
  num: '3.9',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [6, 7, 8, 9] },
    { from: 90, at: 140, lines: [10, 11, 12] },
    { from: 180, at: 225, lines: [14, 15, 18, 19, 20, 21, 22, 24, 25, 26] },
    { from: 250, at: 300, lines: [28, 29, 30] },
  ],
  text: {
    zh: {
      title: '蒸馏与量化：软目标与 4-bit 的真实代价',
      subtitle:
        '蒸馏用 digits 小 MLP 演示机制：只换监督信号，软目标把 hard 94.2% 推到 96.9%。量化升级为整模型：加载完整的 Qwen3.5-0.8B-Base，对全部 language-model Linear 做 PTQ，用同一段文本的真实 perplexity 比较 bf16 / int8 / int4。',
      tags: ['distillation', 'KD', 'temperature', 'quantization', 'int4', 'Qwen3.5'],
      refs: [
        { label: 'Hinton et al. · Distilling knowledge (2015)', href: 'https://arxiv.org/abs/1503.02531' },
        { label: 'GPTQ (2022)', href: 'https://arxiv.org/abs/2210.17323' },
        { label: 'Qwen3.5-0.8B-Base', href: 'https://huggingface.co/Qwen/Qwen3.5-0.8B-Base' },
        { label: 'Qwen3.5-122B-A10B-GPTQ-Int4', href: 'https://huggingface.co/Qwen/Qwen3.5-122B-A10B-GPTQ-Int4' },
      ],
      code: CODE,
      notes: [
        `蒸馏的第一步不是训练学生，而是让 teacher 先“想清楚”：同一张 8×8 手写数字，teacher（${K.teacher.params.toLocaleString()} 参数、${PCT(K.teacher.val_acc)}）输出 logits。除以温度 T=${K.temperature} 再 softmax，分布从 T=1 的 80/20 变成 48/34/14——6 和 1 的相似度被保留下来。这是机制演示，不是 LLM 蒸馏。`,
        `学生只有 ${K.student_soft.params.toLocaleString()} 参数、只给 400 个标签（teacher 用了全部 1,347 个训练样本），和 hard-label 学生同初始化。只学 one-hot：${PCT(K.student_hard.val_acc)}；加软目标（T=${K.temperature}，α=${K.alpha}）：${PCT(K.student_soft.val_acc)}，+${((K.student_soft.val_acc - K.student_hard.val_acc) * 100).toFixed(1)}pp。同一个样本上 hard 学生 98% 押错 1，KD 学生保留 60% 给 6。`,
        `量化这次是整模型：${Q.model}，${B(Q.params)} 参数。同一段 4K token 文本上，bf16 PPL ${PPL(base.ppl)}；int8 group 128 ${PPL(scheme('int8 group 128').ppl)}（${delta('int8 group 128')}）；int4 group 64 ${PPL(scheme('int4 group 64').ppl)}（${delta('int4 group 64')}）；int4 group 128 ${PPL(scheme('int4 group 128').ppl)}（${delta('int4 group 128')}）；int4 per-tensor ${PPL(scheme('int4 per-tensor').ppl)}。int8 基本无损，int4 分组还能用，per-tensor 直接崩。`,
        `只量化 language-model 的 Linear：${B(nQ)} / ${B(nAll)} 参数（${PCT(Q.quantized_share)}），embedding、lm_head、norm、vision 仍是 bf16。所以整模体积 ${GB(memBf16)} → ${GB(memInt4)}（约 ${(memBf16 / memInt4).toFixed(1)}×），不是纸面的 4×；如果全参数 int4 会是 ${GB(memAllInt4)}。int4 分组生成仍连贯，per-tensor 直接语无伦次——分组 scale 是刚需。`,
      ],
      outputs: [
        `toy teacher ${K.teacher.params.toLocaleString()} params · ${PCT(K.teacher.val_acc)} · T=1 80/20 → T=${K.temperature} 48/34/14 (6/1/8)`,
        `toy student ${K.student_soft.params.toLocaleString()} params · 400 labels · hard ${PCT(K.student_hard.val_acc)} → KD ${PCT(K.student_soft.val_acc)} · same init`,
        `full Qwen3.5-0.8B-Base · bf16 ${PPL(base.ppl)} · int8 g128 ${PPL(scheme('int8 group 128').ppl)} (${delta('int8 group 128')}) · int4 g64 ${PPL(scheme('int4 group 64').ppl)} (${delta('int4 group 64')}) · per-tensor ${PPL(scheme('int4 per-tensor').ppl)}`,
        `quantized ${B(nQ)}/${B(nAll)} (${PCT(Q.quantized_share)}) · ${GB(memBf16)} → ${GB(memInt4)} (${(memBf16 / memInt4).toFixed(1)}×) · all-int4 would be ${GB(memAllInt4)}`,
      ],
    },
    en: {
      title: 'Distillation & quantization: soft targets and the real cost of 4-bit',
      subtitle:
        'Distillation uses a tiny digits MLP to show the mechanism: same student, only the target changes — soft labels lift 94.2% to 96.9%. Quantization is now the full model: load the complete Qwen3.5-0.8B-Base, PTQ every language-model Linear, and compare bf16 / int8 / int4 by real perplexity on the same passage.',
      tags: ['distillation', 'KD', 'temperature', 'quantization', 'int4', 'Qwen3.5'],
      refs: [
        { label: 'Hinton et al. · Distilling knowledge (2015)', href: 'https://arxiv.org/abs/1503.02531' },
        { label: 'GPTQ (2022)', href: 'https://arxiv.org/abs/2210.17323' },
        { label: 'Qwen3.5-0.8B-Base', href: 'https://huggingface.co/Qwen/Qwen3.5-0.8B-Base' },
        { label: 'Qwen3.5-122B-A10B-GPTQ-Int4', href: 'https://huggingface.co/Qwen/Qwen3.5-122B-A10B-GPTQ-Int4' },
      ],
      code: CODE,
      notes: [
        `Distillation starts with the teacher “thinking out loud”: on one 8×8 handwritten digit, the teacher (${K.teacher.params.toLocaleString()} params, ${PCT(K.teacher.val_acc)}) emits logits. Dividing by T=${K.temperature} before softmax turns 80/20 into 48/34/14 — the similarity between 6 and 1 survives. This is a mechanism demo, not LLM distillation.`,
        `The student has ${K.student_soft.params.toLocaleString()} params and only 400 labels (the teacher used all 1,347 training examples), initialised identically to the hard-label baseline. One-hot only: ${PCT(K.student_hard.val_acc)}; with soft targets (T=${K.temperature}, α=${K.alpha}): ${PCT(K.student_soft.val_acc)}, +${((K.student_soft.val_acc - K.student_hard.val_acc) * 100).toFixed(1)} pp. On one sample the hard student is 98% wrong on class 1, while KD keeps 60% on 6.`,
        `Quantization is now the full model: ${Q.model}, ${B(Q.params)} params. On the same 4K-token passage, bf16 PPL ${PPL(base.ppl)}; int8 group 128 ${PPL(scheme('int8 group 128').ppl)} (${delta('int8 group 128')}); int4 group 64 ${PPL(scheme('int4 group 64').ppl)} (${delta('int4 group 64')}); int4 group 128 ${PPL(scheme('int4 group 128').ppl)} (${delta('int4 group 128')}); int4 per-tensor ${PPL(scheme('int4 per-tensor').ppl)}. int8 is essentially free, group int4 still works, per-tensor collapses.`,
        `Only language-model Linears are quantized: ${B(nQ)} / ${B(nAll)} params (${PCT(Q.quantized_share)}); embeddings, lm_head, norms and vision stay bf16. So the real model shrinks ${GB(memBf16)} → ${GB(memInt4)} (${(memBf16 / memInt4).toFixed(1)}×), not the paper 4×; all-int4 would be ${GB(memAllInt4)}. Group int4 generations stay coherent while per-tensor is gibberish — group scales are essential.`,
      ],
      outputs: [
        `toy teacher ${K.teacher.params.toLocaleString()} params · ${PCT(K.teacher.val_acc)} · T=1 80/20 → T=${K.temperature} 48/34/14 (6/1/8)`,
        `toy student ${K.student_soft.params.toLocaleString()} params · 400 labels · hard ${PCT(K.student_hard.val_acc)} → KD ${PCT(K.student_soft.val_acc)} · same init`,
        `full Qwen3.5-0.8B-Base · bf16 ${PPL(base.ppl)} · int8 g128 ${PPL(scheme('int8 group 128').ppl)} (${delta('int8 group 128')}) · int4 g64 ${PPL(scheme('int4 group 64').ppl)} (${delta('int4 group 64')}) · per-tensor ${PPL(scheme('int4 per-tensor').ppl)}`,
        `quantized ${B(nQ)}/${B(nAll)} (${PCT(Q.quantized_share)}) · ${GB(memBf16)} → ${GB(memInt4)} (${(memBf16 / memInt4).toFixed(1)}×) · all-int4 would be ${GB(memAllInt4)}`,
      ],
    },
  },
};
