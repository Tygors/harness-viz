import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'reasoning',
  num: '6.1',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [6, 7, 8, 9, 10] },
    { from: 90, at: 140, lines: [12, 13, 16] },
    { from: 180, at: 225, lines: [17] },
    { from: 250, at: 285, lines: [12, 17, 18] },
  ],
  text: {
    zh: {
      title: '推理模型 / 思维链 / 思考强度',
      subtitle:
        '同一个模型、同一个问题：直接答 vs 先写思维链再答。thinking 模式先用大量 token 想清楚，再给答案；「思考强度」本质就是这段推理 token 的预算——用更多推理期算力换更稳的答案。在 harness 里，enable_thinking 与 max_new_tokens 就是两个可调的预算开关。两条车道的数字都来自 Qwen3.5-9B 的真实运行。',
      tags: ['推理模型', '思维链 CoT', 'test-time compute', '思考预算'],
      refs: [
        { label: 'DeepSeek-R1 (2025)', href: 'https://arxiv.org/abs/2501.12948' },
        { label: 'Wei et al. · Chain-of-Thought (2022)', href: 'https://arxiv.org/abs/2201.11903' },
        { label: 'Snell et al. · test-time compute (2024)', href: 'https://arxiv.org/abs/2408.03314' },
      ],
      code: `from transformers import AutoModelForCausalLM, AutoTokenizer

tok = AutoTokenizer.from_pretrained("Qwen/Qwen3.5-9B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3.5-9B").eval()

def answer(q, thinking, budget):
    msgs = [{"role": "user", "content": q}]
    prompt = tok.apply_chat_template(
        msgs, add_generation_prompt=True,
        enable_thinking=thinking,        # ← 模式开关
    )
    out = model.generate(prompt, max_new_tokens=budget,
                         do_sample=False)  # greedy
    return tok.decode(out[:, prompt_len:])

direct = answer(Q, thinking=False, budget=256)
think  = answer(Q, thinking=True,  budget=2048)
# 预算太小 → 截断在思考中途，没有答案`,
      notes: [
        '同一个模型、同一个问题，只切换 enable_thinking——thinking 是推理期行为，不需要再训练',
        '直答（thinking off）：一次前向直接给最终答案；对错全押在这一步，没有草稿可回退检查',
        'thinking on：模型先写完整 CoT（真实思考片段），再输出答案；token 数与延迟随之上涨',
        '思考强度 = 思考 token 预算：预算太小会截断在思考里、没有答案；做大换稳健，但更慢更贵',
      ],
      outputs: [
        'enable_thinking=False → 直接作答\nenable_thinking=True  → 先写 think tokens\n模型权重不变，只换生成路径',
        '一次前向 → 最终答案\n没有中间步骤可检查\n延迟 ≈ 输出 token 数',
        '<think> … </think> 先写完推理\n再输出最终答案\n生成 token 数 ≈ 思考 + 答案',
        'max_new_tokens 同时限制「想多久」\n太小：思考被截断，答案为空\n变大：更稳，但延迟与成本上涨',
      ],
    },
    en: {
      title: 'Reasoning models / CoT / thinking effort',
      subtitle:
        'Same model, same question: answer directly vs write a chain of thought first. Thinking mode spends many tokens reasoning before answering; "thinking effort" is really the budget for those tokens — trading inference-time compute for steadier answers. Inside a harness, enable_thinking and max_new_tokens are just two budget knobs. Both lanes below are real Qwen3.5-9B runs.',
      tags: ['reasoning model', 'chain of thought', 'test-time compute', 'thinking budget'],
      refs: [
        { label: 'DeepSeek-R1 (2025)', href: 'https://arxiv.org/abs/2501.12948' },
        { label: 'Wei et al. · Chain-of-Thought (2022)', href: 'https://arxiv.org/abs/2201.11903' },
        { label: 'Snell et al. · test-time compute (2024)', href: 'https://arxiv.org/abs/2408.03314' },
      ],
      code: `from transformers import AutoModelForCausalLM, AutoTokenizer

tok = AutoTokenizer.from_pretrained("Qwen/Qwen3.5-9B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3.5-9B").eval()

def answer(q, thinking, budget):
    msgs = [{"role": "user", "content": q}]
    prompt = tok.apply_chat_template(
        msgs, add_generation_prompt=True,
        enable_thinking=thinking,        # ← mode switch
    )
    out = model.generate(prompt, max_new_tokens=budget,
                         do_sample=False)  # greedy
    return tok.decode(out[:, prompt_len:])

direct = answer(Q, thinking=False, budget=256)
think  = answer(Q, thinking=True,  budget=2048)
# too small a budget -> cut mid-thought, no answer`,
      notes: [
        'Same model, same question — only enable_thinking flips. Thinking is an inference-time behaviour; no retraining needed',
        'Direct (thinking off): one forward pass emits the final answer; correctness rides on that single shot, with no scratchpad to check',
        'Thinking on: the model writes a full CoT (real trace shown) before answering; token count and latency go up',
        'Thinking effort = the thinking-token budget: too small cuts off mid-thought with no answer; more buys steadiness, but is slower and costlier',
      ],
      outputs: [
        'enable_thinking=False → answer now\nenable_thinking=True  → write think tokens first\nSame weights, different generation path',
        'One forward → final answer\nNo intermediate steps to check\nLatency ≈ output tokens',
        '<think> … </think> reasoning first\nthen the final answer\ngenerated ≈ thinking + answer tokens',
        'max_new_tokens caps "how long it thinks"\ntoo small: cut mid-thought, empty answer\nlarger: steadier, but slower and pricier',
      ],
    },
  },
};
