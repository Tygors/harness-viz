import ctx from '../../data/context-window.json';
import type { AtomDef } from '../types';

type Strategy = {
  name: string;
  kept_tokens: number;
  history_turns_kept: number;
  dropped_turns: number;
  needle_kept: boolean;
  extra_tokens: number;
  retrieved_turns?: number[];
  needle_score?: number;
  top_score?: number;
};
type Block = {
  system: number;
  tools: number;
  memory: number;
  question: number;
  reserve: number;
  turns: number;
  turn_avg: number;
  cumulative: number[];
  naive_final_tokens: number;
  overflow_turn: number;
  needle_turn: number;
  strategies: Strategy[];
};
type Data = {
  context: number;
  model: string;
  kv: { bytes_per_token: number; kib_per_token: number; ctx_gib: number };
  blocks: { en: Block; zh: Block };
  parallel: {
    question: { en: number; zh: number };
    answer: { en: number; zh: number };
    en_chars: number;
    zh_chars: number;
  };
};

const DATA = ctx as unknown as Data;
const CONTEXT = DATA.context;
const KV = DATA.kv;
const EN = DATA.blocks.en;
const ZH = DATA.blocks.zh;

const fmt = (n: number) => n.toLocaleString();
const pct = (n: number) => `${((n / CONTEXT) * 100).toFixed(1)}%`;
const gib = (tokens: number) => (tokens * KV.bytes_per_token) / 2 ** 30;
const gibStr = (tokens: number) => gib(tokens).toFixed(2);
const strat = (b: Block, name: string) => b.strategies.find((s) => s.name === name)!;

const parallelTokens =
  DATA.parallel.question.en + DATA.parallel.answer.en;
const parallelTokensZh =
  DATA.parallel.question.zh + DATA.parallel.answer.zh;

function budgetNote(b: Block, lang: 'en' | 'zh') {
  const fixed = b.system + b.tools + b.memory + b.question;
  const room = CONTEXT - b.reserve - fixed;
  return lang === 'zh'
    ? `窗口上限 max_position_embeddings = ${fmt(CONTEXT)} token。还没写任何历史，固定开销已经占 ${fmt(fixed)}（system ${b.system} + tools ${b.tools} + memory ${b.memory} + question ${b.question}），再预留 ${fmt(b.reserve)} 给回答，真正留给历史的约 ${fmt(room)} token。Qwen 分词器对中文更省：同一问答 EN ${parallelTokens} token / ${DATA.parallel.en_chars} 字符，中 ${parallelTokensZh} token / ${DATA.parallel.zh_chars} 字符——按 token 预算，不要按字数。`
    : `max_position_embeddings = ${fmt(CONTEXT)} tokens. Before any history, fixed overhead is already ${fmt(fixed)} (system ${b.system} + tools ${b.tools} + memory ${b.memory} + question ${b.question}); reserve ${fmt(b.reserve)} for the answer, leaving ~${fmt(room)} tokens for history. Qwen's tokenizer is Chinese-efficient: the same Q+A is ${parallelTokens} tokens / ${DATA.parallel.en_chars} chars in EN, ${parallelTokensZh} tokens / ${DATA.parallel.zh_chars} chars in ZH — budget by tokens, not characters.`;
}

function overflowNote(b: Block, lang: 'en' | 'zh') {
  const ratio = (b.naive_final_tokens / CONTEXT).toFixed(2);
  const back = b.turns - 1 - b.needle_turn;
  return lang === 'zh'
    ? `每轮平均 ${fmt(Math.round(b.turn_avg))} 个真实 token（工具日志占大头）。append-only 到第 ${b.overflow_turn} 轮就越过 ${Math.round(CONTEXT / 1024)}K；第 ${b.turns} 轮时 ${fmt(b.naive_final_tokens)} token = ${ratio}× 窗口。第 ${b.needle_turn} 轮给的事实已经被推到 ${back} 轮之前。`
    : `Each turn averages ${fmt(Math.round(b.turn_avg))} real tokens (tool logs dominate). Append-only crosses ${Math.round(CONTEXT / 1024)}K at turn ${b.overflow_turn}; by turn ${b.turns} the session is ${fmt(b.naive_final_tokens)} tokens = ${ratio}× the window. The fact given at turn ${b.needle_turn} is now ${back} turns back.`;
}

function strategyNote(b: Block, lang: 'en' | 'zh') {
  const t = strat(b, 'truncate');
  const s = strat(b, 'slide_summary');
  const r = strat(b, 'retrieval');
  const rTurns = r.retrieved_turns?.length ?? r.history_turns_kept;
  return lang === 'zh'
    ? `硬截断保留最新 ${t.history_turns_kept} 轮（${fmt(t.kept_tokens)} token），丢掉 ${t.dropped_turns} 轮，第 ${b.needle_turn} 轮的 needle 直接没了。${s.extra_tokens} token 的摘要能保住 needle，但把 ${t.dropped_turns} 轮压成一句。检索只带 ${rTurns} 轮（${fmt(r.kept_tokens - b.reserve - b.system - b.tools - b.memory - b.question)} token，${pct(r.kept_tokens)} 窗口），needle 排名第 1（查询词命中 ${r.needle_score}/${r.top_score}），但上下文连续性丢了。`
    : `Hard truncate keeps the newest ${t.history_turns_kept} turns (${fmt(t.kept_tokens)} tokens) and drops ${t.dropped_turns}; the turn-${b.needle_turn} needle is gone. A ${s.extra_tokens}-token summary keeps the needle, but squeezes ${t.dropped_turns} turns into one fact. Retrieval carries ${rTurns} turns (${fmt(r.kept_tokens)} tokens, ${pct(r.kept_tokens)} of the window); the needle ranks #1 (${r.needle_score}/${r.top_score} query terms), but continuity is lost.`;
}

function billNote(b: Block, lang: 'en' | 'zh') {
  const t = strat(b, 'truncate');
  const r = strat(b, 'retrieval');
  return lang === 'zh'
    ? `每个留下的 token 还要付 KV：${KV.kib_per_token} KiB/token，${Math.round(CONTEXT / 1024)}K = ${KV.ctx_gib} GiB。硬截断几乎不省（${gibStr(t.kept_tokens)} GiB），检索把它降到 ${gibStr(r.kept_tokens)} GiB。所以上下文组装是预算问题：给回答留额度、按 token 计数、按任务选截断/摘要/检索——并记住中段召回最弱。`
    : `Every kept token still pays for KV: ${KV.kib_per_token} KiB/token, so ${Math.round(CONTEXT / 1024)}K = ${KV.ctx_gib} GiB. Hard truncate barely saves memory (${gibStr(t.kept_tokens)} GiB); retrieval drops it to ${gibStr(r.kept_tokens)} GiB. Context assembly is a budget: reserve the answer, count tokens, and choose truncate/summarize/retrieve per task — and remember recall is weakest in the middle.`;
}

const CODE = `from transformers import AutoTokenizer

WINDOW  = 262_144     # Qwen3.5-9B max_position_embeddings
RESERVE = 8_192       # budget left for the answer
tok = AutoTokenizer.from_pretrained("Qwen/Qwen3.5-9B")

def count(msgs):
    return sum(len(tok.encode(m["content"], add_special_tokens=False))
               for m in msgs)

def assemble(system, tools, memory, history, question):
    fixed = [system, tools, memory, question]
    room = WINDOW - RESERVE - count(fixed)
    kept = []
    for turn in reversed(history):      # newest first
        t = count(turn)
        if t > room:
            break
        kept.append(turn)
        room -= t
    return fixed[:3] + list(reversed(kept)) + [question]

def slide_summary(system, tools, memory, summary, history, question):
    fixed = [system, tools, memory, summary, question]
    room = WINDOW - RESERVE - count(fixed)
    kept = []
    for turn in reversed(history):
        t = count(turn)
        if t > room:
            break
        kept.append(turn)
        room -= t
    return fixed[:4] + list(reversed(kept)) + [question]

# 220 turns x ~2.0K real tokens = 449,867 -> overflow at turn 127
# truncate: 126 turns kept, needle (turn 3) gone
# +74-token summary keeps it; retrieval: 13 turns, 34,981 tokens`;

export const def: AtomDef = {
  slug: 'context-window',
  num: '4.4',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [3, 4, 5, 7, 8, 9] },
    { from: 90, at: 140, lines: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] },
    { from: 180, at: 225, lines: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33] },
    { from: 250, at: 300, lines: [3, 4, 35, 36, 37] },
  ],
  text: {
    zh: {
      title: '上下文窗口：256K 不是无限的',
      subtitle:
        'Qwen3.5-9B 的窗口是 262,144 token。真实代理会话里，工具日志每轮吃掉约 2K token，append-only 到第 127 轮就溢出。这一课用真实 Qwen 分词器数出预算，再比较截断 / 摘要 / 检索三种越界处理。',
      tags: ['context', 'window', 'truncation', 'summarization', 'retrieval', 'KV cache', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B config.json', href: 'https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json' },
        { label: 'Lost in the Middle (Liu et al., 2023)', href: 'https://arxiv.org/abs/2307.03172' },
        { label: 'HF Transformers · Tokenizer', href: 'https://huggingface.co/docs/transformers/main_classes/tokenizer' },
      ],
      code: CODE,
      notes: [budgetNote(ZH, 'zh'), overflowNote(ZH, 'zh'), strategyNote(ZH, 'zh'), billNote(ZH, 'zh')],
      outputs: [
        `window ${fmt(CONTEXT)} · system ${ZH.system} · tools ${ZH.tools} · memory ${ZH.memory} · reserve ${fmt(ZH.reserve)} · room ${fmt(CONTEXT - ZH.reserve - ZH.system - ZH.tools - ZH.memory - ZH.question)}`,
        `avg ${fmt(Math.round(ZH.turn_avg))}/turn · overflow @${ZH.overflow_turn} · ${ZH.turns} turns = ${fmt(ZH.naive_final_tokens)} (${(ZH.naive_final_tokens / CONTEXT).toFixed(2)}×) · needle @${ZH.needle_turn}`,
        `truncate ${strat(ZH, 'truncate').history_turns_kept} turns / needle ✗ · summary +${strat(ZH, 'slide_summary').extra_tokens} tok / needle ✓ · retrieval ${strat(ZH, 'retrieval').kept_tokens.toLocaleString()} tok / needle ✓`,
        `KV ${KV.kib_per_token} KiB/tok · 256K = ${KV.ctx_gib} GiB · truncate ${gibStr(strat(ZH, 'truncate').kept_tokens)} GiB · retrieval ${gibStr(strat(ZH, 'retrieval').kept_tokens)} GiB`,
      ],
    },
    en: {
      title: 'The context window: 256K is not infinite',
      subtitle:
        'Qwen3.5-9B has 262,144 tokens of context. In a real agent session each tool log eats ~2K tokens, so append-only history overflows at turn 127. This lesson uses the real Qwen tokenizer to measure the budget and compare truncation, summarization, and retrieval.',
      tags: ['context', 'window', 'truncation', 'summarization', 'retrieval', 'KV cache', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B config.json', href: 'https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json' },
        { label: 'Lost in the Middle (Liu et al., 2023)', href: 'https://arxiv.org/abs/2307.03172' },
        { label: 'HF Transformers · Tokenizer', href: 'https://huggingface.co/docs/transformers/main_classes/tokenizer' },
      ],
      code: CODE,
      notes: [budgetNote(EN, 'en'), overflowNote(EN, 'en'), strategyNote(EN, 'en'), billNote(EN, 'en')],
      outputs: [
        `window ${fmt(CONTEXT)} · system ${EN.system} · tools ${EN.tools} · memory ${EN.memory} · reserve ${fmt(EN.reserve)} · room ${fmt(CONTEXT - EN.reserve - EN.system - EN.tools - EN.memory - EN.question)}`,
        `avg ${fmt(Math.round(EN.turn_avg))}/turn · overflow @${EN.overflow_turn} · ${EN.turns} turns = ${fmt(EN.naive_final_tokens)} (${(EN.naive_final_tokens / CONTEXT).toFixed(2)}×) · needle @${EN.needle_turn}`,
        `truncate ${strat(EN, 'truncate').history_turns_kept} turns / needle ✗ · summary +${strat(EN, 'slide_summary').extra_tokens} tok / needle ✓ · retrieval ${strat(EN, 'retrieval').kept_tokens.toLocaleString()} tok / needle ✓`,
        `KV ${KV.kib_per_token} KiB/tok · 256K = ${KV.ctx_gib} GiB · truncate ${gibStr(strat(EN, 'truncate').kept_tokens)} GiB · retrieval ${gibStr(strat(EN, 'retrieval').kept_tokens)} GiB`,
      ],
    },
  },
};
