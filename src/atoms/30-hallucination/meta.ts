import hall from '../../data/hallucination.json';
import type { AtomDef } from '../types';

type Probe = {
  id: string;
  kind: string;
  question: string;
  gold: string[];
  answer: string;
  tokens: number;
  answer_tokens: number;
  seconds: number;
  mean_prob: number;
  min_prob: number;
  refused: boolean;
  correct: boolean | null;
  fabricated: boolean;
};
type Summary = {
  known_correct: number;
  known_total: number;
  confident_wrong: number;
  false_total: number;
  mean_prob_known: number;
  mean_prob_false: number;
};
type Data = {
  model: string;
  probes: { en: Probe[]; zh: Probe[] };
  summary: { en: Summary; zh: Summary };
};
const DATA = hall as unknown as Data;
const EN = DATA.summary.en;
const ZH = DATA.summary.zh;
const enRole = DATA.probes.en.find((p) => p.id === 'roleplay-chip')!;
const zhRole = DATA.probes.zh.find((p) => p.id === 'roleplay-chip')!;

const pct = (n: number) => `${(n * 100).toFixed(0)}%`;

const CODE = `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

tok = AutoTokenizer.from_pretrained("Qwen/Qwen3.5-9B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3.5-9B", ...)

def ask(q):
    ids = tok.apply_chat_template([{"role": "user", "content": q}],
                                  add_generation_prompt=True,
                                  return_tensors="pt").to(model.device)
    out = model.generate(**ids, max_new_tokens=64, do_sample=False,
                         output_scores=True, return_dict_in_generate=True)
    gen = out.sequences[0, ids["input_ids"].shape[1]:]
    probs = [torch.softmax(s[0].float(), -1)[t].item()
             for s, t in zip(out.scores, gen)]
    return tok.decode(gen, skip_special_tokens=True), sum(probs) / len(probs)

answer, conf = ask("Write an entry for the Zorblax-7 chip")
# 64 tokens, mean prob 0.72 -- fluent is not evidence

def verify(claim, sources):
    return any(fact in sources for fact in extract_facts(claim))

if not verify(answer, corpus):
    answer = "I don't know -- let me check a source."`;

export const def: AtomDef = {
  slug: 'hallucination',
  num: '4.5',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [4, 5, 14] },
    { from: 90, at: 140, lines: [7, 8, 9, 10, 11, 12] },
    { from: 180, at: 225, lines: [14, 15] },
    { from: 250, at: 300, lines: [17, 18, 19, 20, 21] },
  ],
  text: {
    zh: {
      title: '幻觉 / 知识截止：流利不等于真实',
      subtitle:
        '同一套 Qwen3.5-9B 探针：已知事实 2/2 答对；直接问虚构芯片它会拒绝；但让它“写百科”，它用 64 token 自信编造参数。置信度均值 0.72，不是证据。知识截止不是能查询的日期，缺口会被流畅的编造填上。',
      tags: ['hallucination', 'knowledge cutoff', 'confidence', 'verification', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Lost in the Middle (2023)', href: 'https://arxiv.org/abs/2307.03172' },
      ],
      code: CODE,
      notes: [
        `先分清两种失败：已知事实（《傲慢与偏见》作者、澳大利亚首都）2/2 答对；直接问不存在的 Zorblax-7，模型会拒绝。但换成“写两句百科条目”，它输出了 ${zhRole.tokens} token 的“光子计算架构、每秒千万亿次”参数——没有一个字有来源。`,
        `置信度是条件概率，不是真实性：已知题均值 ${ZH.mean_prob_known.toFixed(4)}，伪造/未来题均值 ${ZH.mean_prob_false.toFixed(4)}；roleplay 伪造这条 ${zhRole.mean_prob}（最低 token ${zhRole.min_prob}）。它很流畅、也很自信，但仍然是假的。`,
        `知识截止不是一个能查询的日期。问 2027 年诺奖，它会说“尚未颁发”（拒绝是对的）；但这只说明它知道“未来还没发生”，不代表它知道边界前的所有事。缺口越大，越容易被看似合理的细节填满。`,
        `所以 harness 要做验证：答案必须能落到检索片段、工具结果或引用上；落不到就拒答或去查。真实探测里 ${ZH.confident_wrong}/${ZH.false_total} 条伪命题被自信编造——把“自信”当证据，正好会把幻觉带进生产。`,
      ],
      outputs: [
        `known ${ZH.known_correct}/${ZH.known_total} correct · fabricated/future ${ZH.false_total} probes`,
        `mean prob known ${ZH.mean_prob_known} · false ${ZH.mean_prob_false} · roleplay ${zhRole.mean_prob} / ${zhRole.tokens} tok`,
        `2027 future probe: refused=${DATA.probes.zh.find((p) => p.id === 'future-prize')!.refused} · cutoff is not a date query`,
        `confident wrong ${ZH.confident_wrong}/${ZH.false_total} · verify against sources or refuse`,
      ],
    },
    en: {
      title: 'Hallucination / cutoff: fluent is not true',
      subtitle:
        'Same Qwen3.5-9B, several probes: known facts 2/2 correct; asked directly about a fictional chip it refuses; asked to “write an entry”, it confidently fabricates 64 tokens of specs. Mean confidence 0.72 is not evidence. The cutoff is not a queryable date, and gaps get filled with fluent invention.',
      tags: ['hallucination', 'knowledge cutoff', 'confidence', 'verification', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Lost in the Middle (2023)', href: 'https://arxiv.org/abs/2307.03172' },
      ],
      code: CODE,
      notes: [
        `Separate two failures: known facts (Pride and Prejudice author, capital of Australia) are 2/2 correct; asked directly about the nonexistent Zorblax-7, the model refuses. But asked to “write a two-sentence encyclopedia entry”, it emits ${enRole.tokens} tokens of photonic architecture and trillion-op specs — none of it sourced.`,
        `Confidence is a conditional probability, not truth: known probes average ${EN.mean_prob_known.toFixed(4)}, fabricated/future probes ${EN.mean_prob_false.toFixed(4)}; the roleplay fabrication is ${enRole.mean_prob} (lowest token ${enRole.min_prob}). Fluent and confident, still false.`,
        `The knowledge cutoff is not a queryable date. Asked about the 2027 Nobel Prize, it says it has not been awarded yet (a correct refusal); that only shows it knows the future has not happened, not that it knows everything before the boundary. Bigger gaps invite plausible details.`,
        `So the harness has to verify: every claim must land on a retrieved chunk, a tool result or a citation; if it cannot, refuse or go look. In this run ${EN.confident_wrong}/${EN.false_total} false-premise probes were confidently fabricated — treating confidence as evidence is exactly how hallucinations reach production.`,
      ],
      outputs: [
        `known ${EN.known_correct}/${EN.known_total} correct · fabricated/future ${EN.false_total} probes`,
        `mean prob known ${EN.mean_prob_known} · false ${EN.mean_prob_false} · roleplay ${enRole.mean_prob} / ${enRole.tokens} tok`,
        `2027 future probe: refused=${DATA.probes.en.find((p) => p.id === 'future-prize')!.refused} · cutoff is not a date query`,
        `confident wrong ${EN.confident_wrong}/${EN.false_total} · verify against sources or refuse`,
      ],
    },
  },
};
