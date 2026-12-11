import { EVAL } from '../../data/eval';
import type { EvalContam, EvalRun, RunKey } from '../../data/eval';
import type { AtomDef } from '../types';

const D = EVAL;
const cfg = D.config;
const f1 = (n?: number | null) => (n == null ? '—' : n.toFixed(1));
const pct = (n?: number | null) => (n == null ? '—' : `${(n * 100).toFixed(1)}%`);
const ciText = (run?: EvalRun) => (run ? `${pct(run.ci[0])}–${pct(run.ci[1])}` : '—');

function stats(lang: 'en' | 'zh') {
  const P = D[lang];
  const g = P.runs.greedy;
  const n = P.items.length || cfg.n_items;
  const k = g ? g.correct.filter(Boolean).length : 0;
  const sampled = (['sample_1', 'sample_2', 'sample_3'] as RunKey[])
    .map((key) => P.runs[key]?.accuracy)
    .map((a) => (a == null ? '—' : `${Math.round(a * n)}/${n}`))
    .join(' · ');
  const few = P.runs.fewshot_4?.accuracy;
  return { P, g, n, k, sampled, few, c: P.contamination as EvalContam | null };
}

const verdict = (c: EvalContam | null, zh: boolean) => {
  if (!c) return '—';
  if (c.mean_ratio < 1) {
    return zh ? '原题文本 PPL 更低 → 存在记忆信号' : 'lower PPL on the exact text → memorization signal';
  }
  return zh ? '未测到明显记忆信号' : 'no clear memorization signal';
};

const sEn = stats('en');
const sZh = stats('zh');

const CODE_EN = `import re, torch
from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig

# the benchmark and the prompt format are part of the score
tok = AutoTokenizer.from_pretrained("Qwen/Qwen3.5-9B")
bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4")
llm = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3.5-9B", quantization_config=bnb, device_map="auto")

ds = load_dataset("cais/mmlu", "high_school_mathematics", split="test")
items = [ds[i] for i in range(0, len(ds), len(ds) // ${cfg.n_items})][:${cfg.n_items}]

def prompt(row):
    opts = " ".join(f"{chr(65+i)}. {c}" for i, c in enumerate(row["choices"]))
    return f"Answer with one letter A-D.\\n{row['question']}\\n{opts}\\nAnswer:"

def ask(text, sample=False, seed=0):
    msg = [{"role": "user", "content": text}]
    ids = tok.apply_chat_template(
        msg, add_generation_prompt=True, enable_thinking=False,
        return_tensors="pt").to("cuda")
    kw = dict(max_new_tokens=${cfg.max_new_tokens}, pad_token_id=tok.eos_token_id)
    if sample:
        kw |= dict(do_sample=True, temperature=${cfg.temperature}, top_p=${cfg.top_p})
        torch.manual_seed(seed)
    out = llm.generate(ids, **kw)
    return tok.decode(out[0][ids.shape[1]:], skip_special_tokens=True)

def score(row, sample=False, seed=0):
    pred = re.search(r"[A-D]", ask(prompt(row), sample, seed))
    return pred.group(0) == chr(65 + row["answer"])

# noise: 3 sampled runs + bootstrap 95% CI over the ${cfg.n_items} real outcomes
greedy = [score(r) for r in items]
seeds = {s: [score(r, True, s) for r in items] for s in (1, 2, 3)}
lo, hi = bootstrap_ci(greedy, n=${cfg.bootstrap}, seed=0)

# contamination: PPL of the exact benchmark text vs shuffled options
base = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3.5-0.8B-Base", torch_dtype=torch.float32).to("cuda")
text = canonical(items[0]); shuffled = canonical(items[0], [2, 0, 3, 1])
ppl_o, ppl_s = ppl(base, text), ppl(base, shuffled)

print(f"{sum(greedy)/${cfg.n_items}:.1%} [{lo:.1%}, {hi:.1%}] · PPL {ppl_o:.1f} vs {ppl_s:.1f}")`;

const CODE_ZH = `import re, torch
from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig

# 基准与 prompt 格式，都是分数的一部分
tok = AutoTokenizer.from_pretrained("Qwen/Qwen3.5-9B")
bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4")
llm = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3.5-9B", quantization_config=bnb, device_map="auto")

ds = load_dataset("dmayhem93/agieval-gaokao-mathqa", split="test")
items = [ds[i] for i in range(0, len(ds), len(ds) // ${cfg.n_items})][:${cfg.n_items}]

def prompt(row):
    opts = " ".join(row["choices"])
    return f"回答下面的选择题，只输出字母。\\n{row['query'].split('选项：')[0]}\\n{opts}\\n答案："

def ask(text, sample=False, seed=0):
    msg = [{"role": "user", "content": text}]
    ids = tok.apply_chat_template(
        msg, add_generation_prompt=True, enable_thinking=False,
        return_tensors="pt").to("cuda")
    kw = dict(max_new_tokens=${cfg.max_new_tokens}, pad_token_id=tok.eos_token_id)
    if sample:
        kw |= dict(do_sample=True, temperature=${cfg.temperature}, top_p=${cfg.top_p})
        torch.manual_seed(seed)
    out = llm.generate(ids, **kw)
    return tok.decode(out[0][ids.shape[1]:], skip_special_tokens=True)

def score(row, sample=False, seed=0):
    pred = re.search(r"[A-D]", ask(prompt(row), sample, seed))
    return pred.group(0) == chr(65 + row["gold"][0])

# 噪声：3 次采样 + 对 ${cfg.n_items} 个真实结果做 bootstrap 95% CI
greedy = [score(r) for r in items]
seeds = {s: [score(r, True, s) for r in items] for s in (1, 2, 3)}
lo, hi = bootstrap_ci(greedy, n=${cfg.bootstrap}, seed=0)

# 污染：同一段基准文本 vs 选项乱序后的 PPL
base = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3.5-0.8B-Base", torch_dtype=torch.float32).to("cuda")
text = canonical(items[0]); shuffled = canonical(items[0], [2, 0, 3, 1])
ppl_o, ppl_s = ppl(base, text), ppl(base, shuffled)

print(f"{sum(greedy)/${cfg.n_items}:.1%} [{lo:.1%}, {hi:.1%}] · PPL {ppl_o:.1f} vs {ppl_s:.1f}")`;

export const def: AtomDef = {
  slug: 'eval',
  num: '7.1',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [11, 12, 14, 15, 16, 30, 31, 32] },
    { from: 90, at: 140, lines: [34, 35, 36, 37] },
    { from: 180, at: 225, lines: [39, 40, 41, 42, 43] },
    { from: 250, at: 285, lines: [5, 11, 24, 25, 26, 45] },
  ],
  text: {
    zh: {
      title: '评测 · 一个分数有多少含金量',
      subtitle:
        '跑分不是模型属性，是一整套条件：哪套题、什么 prompt、怎么解析、采样几次、有没有把测试集背进去。下面全部是真实运行——Qwen3.5-9B（4bit）在 12 道 MMLU 与 12 道高考数学题上答题，5 种条件各跑一遍；同一批题换采样，正确率就会动，bootstrap 给出区间；再用 base 模型的 PPL 对比原题与选项乱序文本，做一个数据污染探针。',
      tags: ['评测基准', '置信区间', '数据污染', 'SOTA 的条件'],
      refs: [
        { label: 'MMLU', href: 'https://arxiv.org/abs/2009.03300' },
        { label: 'AGIEval', href: 'https://arxiv.org/abs/2306.16418' },
        {
          label: 'lm-evaluation-harness',
          href: 'https://github.com/EleutherAI/lm-evaluation-harness',
        },
      ],
      code: CODE_ZH,
      notes: [
        `评测 = 固定测试集 + prompt + 解析规则。这里用 ${sZh.P.benchmark.name}（${sZh.P.benchmark.license}）的 ${sZh.n} 道题，Qwen3.5-9B（4bit）关闭思考、只回一个字母。真实成绩 ${sZh.k}/${sZh.n} = ${pct(sZh.g?.accuracy)}；每题原始输出都留档，分数可审计。`,
        `分数自带噪声：同一批 ${sZh.n} 题，贪心 + 3 次采样（T=${cfg.temperature}，seeds ${cfg.sampled_seeds.join('/')}）+ 4-shot。真实正确率 ${sZh.sampled}；贪心 bootstrap 95% CI ${ciText(sZh.g)}。n=${sZh.n} 时区间很宽——多对两道题往往什么都不是。`,
        `数据污染：基准文本可能进了预训练。探针：0.8B-Base（fp32，无量化）对「题干 + 选项 + 答案」原文与选项乱序版本的 PPL。真实均值 ${f1(sZh.c?.mean_original_ppl)} vs ${f1(sZh.c?.mean_shuffled_ppl)}（ratio ${sZh.c?.mean_ratio ?? '—'}）→ ${verdict(sZh.c, true)}。PPL 只是代理；金标准是用训练语料做 n-gram 重叠，而厂商很少公开语料。`,
        `读 SOTA 要带条件：分数 ± CI、prompt 与解析、采样次数、污染检查。真实 0-shot ${pct(sZh.g?.accuracy)} vs 4-shot ${pct(sZh.few)}。数字不是模型，是这套 harness；lm-evaluation-harness 就是这条循环的生产版（7.4 会把它收进总图）。中文页用高考数学题，分数不与英文页横向比较。`,
      ],
      outputs: [
        `${sZh.P.benchmark.name}\n${sZh.n} items · ${sZh.k} correct · ${pct(sZh.g?.accuracy)}`,
        `greedy ${sZh.k}/${sZh.n} [${ciText(sZh.g)}]\nseeds ${sZh.sampled} · 4-shot ${sZh.few != null ? Math.round(sZh.few * sZh.n) + '/' + sZh.n : '—'}`,
        `PPL ${f1(sZh.c?.mean_original_ppl)} vs ${f1(sZh.c?.mean_shuffled_ppl)} · ratio ${sZh.c?.mean_ratio ?? '—'}\nperm ${sZh.c?.perm.join(',') ?? '—'} · ${D.base_model.split('/').pop()}`,
        `0-shot ${pct(sZh.g?.accuracy)} → 4-shot ${pct(sZh.few)}\nclaim = score ± CI + prompt + parser + contamination`,
      ],
    },
    en: {
      title: 'Evaluation · what a score actually says',
      subtitle:
        'A benchmark number is a bundle of conditions: which test set, which prompt, which parser, how many samples, and whether the test set leaked into pretraining. Everything below is a real run — Qwen3.5-9B (4-bit) answers 12 MMLU and 12 Chinese gaokao math items under five conditions; resampling the same items moves the score, bootstrap gives the interval, and a base-model PPL probe compares the exact benchmark text against shuffled options.',
      tags: ['benchmarks', 'confidence intervals', 'contamination', 'conditional SOTA'],
      refs: [
        { label: 'MMLU', href: 'https://arxiv.org/abs/2009.03300' },
        { label: 'AGIEval', href: 'https://arxiv.org/abs/2306.16418' },
        {
          label: 'lm-evaluation-harness',
          href: 'https://github.com/EleutherAI/lm-evaluation-harness',
        },
      ],
      code: CODE_EN,
      notes: [
        `A benchmark is a fixed test set + a prompt + a parser. Here ${sEn.n} items from ${sEn.P.benchmark.name} (${sEn.P.benchmark.license}); Qwen3.5-9B (4-bit) answers with one letter, thinking off. Real score ${sEn.k}/${sEn.n} = ${pct(sEn.g?.accuracy)}; every raw output is stored, so the score is auditable.`,
        `Scores carry noise: same ${sEn.n} items, greedy + 3 sampled runs (T=${cfg.temperature}, seeds ${cfg.sampled_seeds.join('/')}) + a 4-shot prompt. Real accuracies ${sEn.sampled}; greedy bootstrap 95% CI ${ciText(sEn.g)}. With n=${sEn.n} the interval is wide — a two-item “lead” is often nothing.`,
        `Contamination: benchmark text can leak into pretraining. Probe: 0.8B-Base (fp32, no quantization) PPL on the exact “question + options + answer” string vs a permuted-options version. Real means ${f1(sEn.c?.mean_original_ppl)} vs ${f1(sEn.c?.mean_shuffled_ppl)} (ratio ${sEn.c?.mean_ratio ?? '—'}) → ${verdict(sEn.c, false)}. PPL is a proxy; the gold standard is n-gram overlap against the training corpus, which vendors rarely publish.`,
        `Read SOTA as a conditional: score ± CI under a prompt, parser, sample count, and contamination check. Real 0-shot ${pct(sEn.g?.accuracy)} vs 4-shot ${pct(sEn.few)}. The number is not the model; it is the harness. lm-evaluation-harness is the production version of this loop (7.4 folds it into the map).`,
      ],
      outputs: [
        `${sEn.P.benchmark.name}\n${sEn.n} items · ${sEn.k} correct · ${pct(sEn.g?.accuracy)}`,
        `greedy ${sEn.k}/${sEn.n} [${ciText(sEn.g)}]\nseeds ${sEn.sampled} · 4-shot ${sEn.few != null ? Math.round(sEn.few * sEn.n) + '/' + sEn.n : '—'}`,
        `PPL ${f1(sEn.c?.mean_original_ppl)} vs ${f1(sEn.c?.mean_shuffled_ppl)} · ratio ${sEn.c?.mean_ratio ?? '—'}\nperm ${sEn.c?.perm.join(',') ?? '—'} · ${D.base_model.split('/').pop()}`,
        `0-shot ${pct(sEn.g?.accuracy)} → 4-shot ${pct(sEn.few)}\nclaim = score ± CI + prompt + parser + contamination`,
      ],
    },
  },
};
