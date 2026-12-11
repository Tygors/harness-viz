import mem from '../../data/memory.json';
import type { AtomDef } from '../types';

type Fact = { id: string; text: string; needle: boolean; tokens: number };
type Retrieved = { id: string; score: number; tokens: number; text: string };
type Loc = {
  facts: Fact[];
  fact_total_tokens: number;
  history_turns: number;
  history_tokens: number;
  history_avg: number;
  recent_turns: number;
  recent_tokens: number;
  query: { text: string; tokens: number };
  retrieved: Retrieved[];
  retrieved_tokens: number;
  needle_in_top: boolean;
  without_memory_tokens: number;
  with_memory_tokens: number;
  saved_ratio: number;
};
type Data = {
  model: string;
  locales: { en: Loc; zh: Loc };
};
const DATA = mem as unknown as Data;
const EN = DATA.locales.en;
const ZH = DATA.locales.zh;

const fmt = (n: number) => Math.round(n).toLocaleString();
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const CODE = `class MemoryStore:
    def __init__(self):
        self.facts = []            # {text, tags, tokens}

    def add(self, text, tags=()):
        self.facts.append({"text": text, "tags": set(tags)})

    def search(self, query, k=3):
        terms = set(query.lower().split())
        def score(f):
            return len(terms & (f["tags"] | set(f["text"].lower().split())))
        return sorted(self.facts, key=score, reverse=True)[:k]

store = MemoryStore()
store.add("Staging DB is db.staging.internal:5433",
          tags={"staging", "database", "db", "port"})

def build_context(system, store, query, recent):
    facts = store.search(query, k=3)       # 2 facts, 42 tokens
    return [system, *facts, *recent, query]

# next session: 42 memory + 3,936 recent + 16 query = 3,994 tokens
# replaying the transcript: 19,660 + 16 = 19,676 tokens
# saved 79.7%, and the turn-2 staging fact is still there`;

export const def: AtomDef = {
  slug: 'memory',
  num: '4.6',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [22, 23, 24] },
    { from: 90, at: 140, lines: [1, 2, 5, 6, 14, 15, 16] },
    { from: 180, at: 225, lines: [8, 9, 10, 11, 12] },
    { from: 250, at: 300, lines: [18, 19, 20] },
  ],
  text: {
    zh: {
      title: '记忆：模型不记得，harness 替它记',
      subtitle:
        `模型本身没有跨会话记忆。harness 把重要事实写进外部 store，下一轮按查询取回几条注入上下文。真实 Qwen3.5-9B tokenizer 计数：重放 ${ZH.history_turns} 轮历史要 ${fmt(ZH.history_tokens)} token，检索 3 条记忆 + 最近 4 轮只要 ${fmt(ZH.with_memory_tokens)} token，省 ${pct(ZH.saved_ratio)}。`,
      tags: ['memory', 'harness', 'retrieval', 'context engineering', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Lost in the Middle (2023)', href: 'https://arxiv.org/abs/2307.03172' },
      ],
      code: CODE,
      notes: [
        `先看账单：这段会话 ${ZH.history_turns} 轮、${fmt(ZH.history_tokens)} token，平均每轮 ${fmt(ZH.history_avg)}。如果新会话靠“重放全部历史”，一轮就要 ${fmt(ZH.without_memory_tokens)} token；模型并没有真的记住，只是你把它又喂了一遍。`,
        `记忆的第一层是写：把稳定事实抽出来存进外部 store（JSON / Markdown / DB）。这里 7 条事实一共 ${fmt(ZH.fact_total_tokens)} token，其中第 2 轮的暂存数据库事实 ${ZH.facts.find((f) => f.needle)!.tokens} token。写记忆不是聊天记录，是“以后还会用到的事实”。`,
        `第二层是按需取：用当前问题检索 top-k 条事实。真实 tokenizer 下，问题 ${ZH.query.tokens} token；检索命中 ${ZH.retrieved.length} 条 / ${ZH.retrieved_tokens} token，staging-db 排第一（分数 ${ZH.retrieved[0].score}），事实在。`,
        `第三层是组装：system + ${ZH.retrieved_tokens} token 记忆 + 最近 ${ZH.recent_turns} 轮（${fmt(ZH.recent_tokens)}）+ 问题（${ZH.query.tokens}）= ${fmt(ZH.with_memory_tokens)} token，相比重放省 ${pct(ZH.saved_ratio)}，而且旧事实还能活到下一次会话。记忆是 harness 的读写策略，不是模型参数。`,
      ],
      outputs: [
        `replay ${ZH.history_turns} turns · ${fmt(ZH.history_tokens)} tok · ${fmt(ZH.without_memory_tokens)} tok/session`,
        `facts ${ZH.facts.length} · ${fmt(ZH.fact_total_tokens)} tok · needle ${ZH.facts.find((f) => f.needle)!.tokens} tok`,
        `retrieve top-${ZH.retrieved.length} · ${ZH.retrieved_tokens} tok · needle ${ZH.needle_in_top ? '✓' : '✗'} · q ${ZH.query.tokens} tok`,
        `next session ${fmt(ZH.with_memory_tokens)} tok · saved ${pct(ZH.saved_ratio)} · recent ${ZH.recent_turns} turns`,
      ],
    },
    en: {
      title: 'Memory: the model does not remember, the harness does',
      subtitle:
        `The model has no cross-session memory. The harness writes important facts into an external store and retrieves a few of them into the next session. Real Qwen3.5-9B tokenizer: replaying ${EN.history_turns} turns costs ${fmt(EN.history_tokens)} tokens; retrieving 3 facts plus the last 4 turns costs ${fmt(EN.with_memory_tokens)} — ${pct(EN.saved_ratio)} saved.`,
      tags: ['memory', 'harness', 'retrieval', 'context engineering', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Lost in the Middle (2023)', href: 'https://arxiv.org/abs/2307.03172' },
      ],
      code: CODE,
      notes: [
        `Start with the bill: this session is ${EN.history_turns} turns / ${fmt(EN.history_tokens)} tokens, averaging ${fmt(EN.history_avg)} per turn. Replaying all history in a new session would cost ${fmt(EN.without_memory_tokens)} tokens — the model did not remember; you fed it everything again.`,
        `The first layer is writing: extract stable facts into an external store (JSON / Markdown / DB). These 7 facts total ${fmt(EN.fact_total_tokens)} tokens; the turn-2 staging DB fact alone is ${EN.facts.find((f) => f.needle)!.tokens} tokens. Memory is not a transcript; it is facts you expect to need again.`,
        `The second layer is retrieval: search the store with the current question. With the real tokenizer the query is ${EN.query.tokens} tokens; retrieval returns ${EN.retrieved.length} facts / ${EN.retrieved_tokens} tokens, with staging-db ranked first (score ${EN.retrieved[0].score}) — the fact survives.`,
        `The third layer is assembly: system + ${EN.retrieved_tokens} tokens of memory + last ${EN.recent_turns} turns (${fmt(EN.recent_tokens)}) + question (${EN.query.tokens}) = ${fmt(EN.with_memory_tokens)} tokens, ${pct(EN.saved_ratio)} less than replaying, and the old fact survives into the next session. Memory is a harness read/write policy, not model parameters.`,
      ],
      outputs: [
        `replay ${EN.history_turns} turns · ${fmt(EN.history_tokens)} tok · ${fmt(EN.without_memory_tokens)} tok/session`,
        `facts ${EN.facts.length} · ${fmt(EN.fact_total_tokens)} tok · needle ${EN.facts.find((f) => f.needle)!.tokens} tok`,
        `retrieve top-${EN.retrieved.length} · ${EN.retrieved_tokens} tok · needle ${EN.needle_in_top ? '✓' : '✗'} · q ${EN.query.tokens} tok`,
        `next session ${fmt(EN.with_memory_tokens)} tok · saved ${pct(EN.saved_ratio)} · recent ${EN.recent_turns} turns`,
      ],
    },
  },
};
