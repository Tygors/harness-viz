import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'map',
  num: '7.4',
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
      title: '总结 · 一张图串起 LLM 与 harness',
      subtitle:
        '把前 36 个知识点收成一张图：左边是一个 token 怎么被算出来，中间是权重怎么学会、怎么服务、怎么被 harness 驱动，右边是它还能做什么、该怎么信。每一个节点都对应一课，节点上的数字都来自那一课的真跑——从 99.98% 的下一个字概率，到 9.65B 参数、262K 上下文、0 → 5 passed，再到 7/12 ± CI。',
      tags: ['全站总图', '模型栈', 'harness', '真值索引'],
      refs: [
        { label: 'harness-viz · ROADMAP', href: 'https://github.com/Tygors/harness-viz/blob/main/ROADMAP.md' },
        { label: 'harness-viz · GitHub', href: 'https://github.com/Tygors/harness-viz' },
      ],
      code: '',
      notes: [
        `左列 MODEL（Ch0–2）：文字先变成 token 和向量，再过注意力与 32 层 Transformer，最后变成下一个 token 的概率。真实锚点：nanoGPT 字符级 m 99.98%、409K 参数、1500 步 loss 0.0837；Qwen3.5-9B 是 16 个注意力头 / 4 个 KV 头 / 32 层，每 token 的 KV cache 32 KiB。`,
        `第二列 TRAIN（Ch3）：x 与右移的 y → 交叉熵 → 反向传播 → 优化器一步；规模上来后是 9.65B 参数、MoE 每 token 只激活 3.46B，再用蒸馏和量化压下去（int4 g64 让 Qwen3.5-0.8B-Base 的 PPL 从 14.38 到 17.17）。3.6 把这些权重从 base 变成会听指令的 chat。`,
        `第三、四列 SERVE + HARNESS（Ch4–5）：权重 19.31 GB 下下来、用 API / 模板 / 262K 上下文服务；记忆省 79.7%，RAG 用 384 维向量，LoRA 只训 0.72% 参数。往上就是工具调用 → ReAct → harness（真实 trace 0 passed → 5 passed）→ MCP → skills → 子代理 → vibe coding。`,
        `右列 WORLD（Ch6–7）：推理模型把算力花在思考上（同一题 172989 ✓），语音把 42× 的音频位置压成几十个文本 token，扩散用 30 次 UNet 前向从噪声雕出图像。最后 7.1 提醒：分数是条件句——7/12 ± CI，再带一个污染探针（PPL ratio 0.9834）。一张图读完，回到 0.2，每个数字都能在仓库里找到来源。`,
      ],
    },
    en: {
      title: 'Summary · the whole stack on one map',
      subtitle:
        'The first 36 lessons compressed into one map: on the left, how a single token is computed; in the middle, how the weights are learned, served, and driven by a harness; on the right, what the model can do and how much to trust the numbers. Every node is a lesson, and every number on it comes from that lesson’s real run — from a 99.98% next-token probability to 9.65B parameters, a 262K context, 0 → 5 passed, and a 7/12 ± CI.',
      tags: ['the whole map', 'model stack', 'harness', 'truth index'],
      refs: [
        { label: 'harness-viz · ROADMAP', href: 'https://github.com/Tygors/harness-viz/blob/main/ROADMAP.md' },
        { label: 'harness-viz · GitHub', href: 'https://github.com/Tygors/harness-viz' },
      ],
      code: '',
      notes: [
        `Left column MODEL (Ch0–2): text becomes tokens and vectors, passes through attention and 32 Transformer layers, and comes out as next-token probabilities. Real anchors: nanoGPT char-level \`m\` at 99.98%, 409K parameters, 1500-step loss 0.0837; Qwen3.5-9B uses 16 attention heads / 4 KV heads / 32 layers and 32 KiB of KV cache per token.`,
        `TRAIN (Ch3): x and the shifted y → cross-entropy → backprop → one optimizer step. At scale that is 9.65B parameters, MoE activating only 3.46B per token, then distillation and quantization (int4 g64 moves Qwen3.5-0.8B-Base from PPL 14.38 to 17.17). 3.6 turns those weights from base into an instruction-following chat model.`,
        `SERVE + HARNESS (Ch4–5): download 19.31 GB of weights, serve them behind an API, chat template, and 262K context; memory saves 79.7%, RAG uses 384-d vectors, LoRA trains only 0.72% of parameters. Above that: tool calls → ReAct → harness (real trace 0 passed → 5 passed) → MCP → skills → subagents → vibe coding.`,
        `WORLD (Ch6–7): reasoning spends compute on thinking (the same problem becomes 172989 ✓), speech compresses 42× audio positions into a few dozen text tokens, and diffusion runs 30 UNet passes from noise to image. 7.1 closes the loop: a score is a conditional — 7/12 ± CI plus a contamination probe (PPL ratio 0.9834). Read the map, go back to 0.2, and every number is traceable in the repo.`,
      ],
    },
  },
};
