import { DEEPSEEK } from '../../data/deepseek';
import type { AtomDef } from '../types';

const D = DEEPSEEK;
const P = D.models.pro;
const F = D.models.flash;
const V = D.models.v32;

const fmt = (n: number) => (n >= 1e12 ? `${(n / 1e12).toFixed(3)}T` : `${(n / 1e9).toFixed(1)}B`);
const verified = D.claims.filter((c) => c.status === 'verified').length;
const codeCount = D.claims.filter((c) => c.status === 'code').length;
const claimCount = D.claims.filter((c) => c.status === 'claim').length;

export const def: AtomDef = {
  slug: 'deepseek',
  num: '7.5',
  layout: 'figure',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [] },
    { from: 90, at: 140, lines: [] },
    { from: 180, at: 225, lines: [] },
    { from: 250, at: 285, lines: [] },
  ],
  text: {
    zh: {
      title: '读更新日志 · DeepSeek V4 的 Pro 与 Flash',
      subtitle:
        '把一次真实的模型发布读成一份可验证清单：V4-Pro 1.6T / 49B 激活，V4-Flash 284B / 13B，两者都是 1M 上下文。左边是更新日志的断言，中间用 config + safetensors 元数据把参数重算一遍（主栈 / 含 MTP 两个口径都能对上），再把每条机制落到开源的 inference/model.py 与对应知识点；最后标出哪些能验证、哪些只能算 claim，并把它接向 Phase G 的真实 harness 回放。',
      tags: ['DeepSeek V4', '更新日志', '参数重算', 'Phase G'],
      refs: [
        {
          label: 'DeepSeek-V4-Pro model card',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/README.md',
        },
        {
          label: 'config.json',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/config.json',
        },
        {
          label: 'inference/model.py',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/inference/model.py',
        },
        {
          label: 'encoding_dsv4.py',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/encoding/encoding_dsv4.py',
        },
      ],
      code: '',
      notes: [
        `更新日志第一句就是最容易被记住的数字：Pro ${P.card_total} / ${P.card_active} 激活，Flash ${F.card_total} / ${F.card_active}，两者都支持 1M token 上下文。读日志的第一步不是相信，而是把句子拆成可验证断言：参数、激活、上下文、精度、训练数据、后训练、推理模式。`,
        `用 config 重算：Pro 每层 ${P.config.n_routed_experts}+1 个专家 × 3 × ${P.config.hidden_size} × ${P.config.moe_intermediate_size} = ${fmt(P.recompute.expert_params)}/专家，${P.config.num_hidden_layers} 层共存 ${fmt(P.recompute.stored_experts)}；加 attention ${fmt(P.recompute.attention)}、embedding ${fmt(P.recompute.embedding)}、MTP ${fmt(P.recompute.mtp)} = ${fmt(P.recompute.total)}，HF 元数据 ${fmt(P.hf_total)}（差 ${fmt(P.hf_total - P.recompute.total)} 是 norm / mHC / gate）。不含 MTP 的 ${fmt(P.recompute.main_without_mtp)} 才对上卡片里的「1.6T」；Flash 同理：主栈 ${fmt(F.recompute.main_without_mtp)}（卡片 ${F.card_total}），HF ${fmt(F.hf_total)}。激活 ${fmt(P.recompute.active)} / ${fmt(F.recompute.active)} 对上卡片 ${P.card_active} / ${F.card_active}。`,
        `把断言落到源码：model.py 的 Attention（L436）是 MLA + sliding window + KV compression；Compressor（L279）做 learned gated pooling，Indexer（L380）选 top-k 压缩 KV；Gate（L546）前 3 层是 hash 路由；MoE（L609）top-6 + 1 shared、FP4 专家；Block（L647）是 mHC；MTPBlock（L738）多一层。对应本站 2.1 / 2.2 / 2.4 / 3.8 / 3.9。`,
        `能验证的才写进结论：权重精度、config、推理代码可查；Muon、32T tokens、GRPO / 蒸馏只在 README，训练代码没放出来——只能算 claim。benchmark 还要看 shots（MMLU 5-shot、GSM8K 8-shot、LongBench-V2 1-shot），这正是 7.1 的「分数是条件句」。Phase G：在同一套真值管线里回放真实开源 harness 会话、做 trajectory eval 与安全边界，并挑一条 claim 复现。`,
      ],
      outputs: [
        `Pro ${P.card_total} / ${P.card_active} · Flash ${F.card_total} / ${F.card_active}\n1M context · FP4 experts + FP8`,
        `Pro ${fmt(P.recompute.main_without_mtp)} main / ${fmt(P.hf_total)} HF · active ${fmt(P.recompute.active)}\nFlash ${fmt(F.recompute.main_without_mtp)} / ${fmt(F.hf_total)} · active ${fmt(F.recompute.active)}`,
        `model.py: Attention 436 · Compressor 279 · Indexer 380\nMoE 609 · Block(mHC) 647 · MTP 738`,
        `verified ${verified} · code ${codeCount} · claim ${claimCount}\nPhase G: replay · trajectory eval · security · reproduce`,
      ],
    },
    en: {
      title: 'Reading a release · DeepSeek V4 Pro & Flash',
      subtitle:
        'Turn a real model launch into a verifiable checklist: V4-Pro at 1.6T / 49B activated, V4-Flash at 284B / 13B, both with a 1M-token context. The left side holds the changelog claims; the middle recomputes the parameter budget from config + safetensors metadata (both the main-stack and with-MTP totals line up), and the right binds each mechanism to the open inference/model.py and to a lesson. The last step separates what is verifiable from what is still just a claim, and points to Phase G: replaying a real harness session.',
      tags: ['DeepSeek V4', 'changelog', 'parameter recompute', 'Phase G'],
      refs: [
        {
          label: 'DeepSeek-V4-Pro model card',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/README.md',
        },
        {
          label: 'config.json',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/config.json',
        },
        {
          label: 'inference/model.py',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/inference/model.py',
        },
        {
          label: 'encoding_dsv4.py',
          href: 'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/encoding/encoding_dsv4.py',
        },
      ],
      code: '',
      notes: [
        `The first line of a release note is the number everyone remembers: Pro at ${P.card_total} / ${P.card_active} activated, Flash at ${F.card_total} / ${F.card_active}, both with a 1M-token context. The first move is not to believe it but to split it into checkable assertions: parameters, activation, context, precision, training data, post-training, and reasoning modes.`,
        `Recompute from config: Pro stores ${P.config.n_routed_experts}+1 experts per layer × 3 × ${P.config.hidden_size} × ${P.config.moe_intermediate_size} = ${fmt(P.recompute.expert_params)} per expert; over ${P.config.num_hidden_layers} layers that is ${fmt(P.recompute.stored_experts)}. Add attention ${fmt(P.recompute.attention)}, embeddings ${fmt(P.recompute.embedding)}, and one MTP block ${fmt(P.recompute.mtp)} → ${fmt(P.recompute.total)} versus the HF metadata ${fmt(P.hf_total)} (the ${fmt(P.hf_total - P.recompute.total)} gap is norms / mHC / gates). Without MTP, ${fmt(P.recompute.main_without_mtp)} matches the card's “1.6T”; Flash behaves the same: ${fmt(F.recompute.main_without_mtp)} main (card ${F.card_total}), ${fmt(F.hf_total)} with MTP. Activated ${fmt(P.recompute.active)} / ${fmt(F.recompute.active)} matches ${P.card_active} / ${F.card_active}.`,
        `Bind the claims to source: Attention (L436) is MLA + sliding window + KV compression; Compressor (L279) does learned gated pooling, Indexer (L380) selects top-k compressed KV; Gate (L546) uses hash routing in the first 3 layers; MoE (L609) is top-6 + 1 shared with FP4 experts; Block (L647) is mHC; MTPBlock (L738) adds one layer. Maps to lessons 2.1 / 2.2 / 2.4 / 3.8 / 3.9.`,
        `Only write down what can be checked: precision, config, and inference code are open; Muon, 32T tokens, GRPO / distillation exist only in the README — training code is not released, so they stay claims. Benchmarks also carry shots (MMLU 5-shot, GSM8K 8-shot, LongBench-V2 1-shot), which is exactly 7.1's “a score is a conditional”. Phase G: replay a real open-source harness session inside the same truth pipeline, add trajectory eval and safety boundaries, and reproduce one claim.`,
      ],
      outputs: [
        `Pro ${P.card_total} / ${P.card_active} · Flash ${F.card_total} / ${F.card_active}\n1M context · FP4 experts + FP8`,
        `Pro ${fmt(P.recompute.main_without_mtp)} main / ${fmt(P.hf_total)} HF · active ${fmt(P.recompute.active)}\nFlash ${fmt(F.recompute.main_without_mtp)} / ${fmt(F.hf_total)} · active ${fmt(F.recompute.active)}`,
        `model.py: Attention 436 · Compressor 279 · Indexer 380\nMoE 609 · Block(mHC) 647 · MTP 738`,
        `verified ${verified} · code ${codeCount} · claim ${claimCount}\nPhase G: replay · trajectory eval · security · reproduce`,
      ],
    },
  },
};
