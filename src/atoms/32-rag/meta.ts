import rag from '../../data/rag.json';
import type { AtomDef } from '../types';

type Chunk = {
  id: string;
  title: string;
  topic: string;
  lang: string;
  score: number;
  text: string;
  tokens: number;
};
type Query = {
  id: string;
  lang: string;
  query: string;
  query_tokens: number;
  top: Chunk[];
  context_tokens: number;
};
type Data = {
  embedder: string;
  dim: number;
  tokenizer: string;
  docs: { id: string; title: string; topic: string; lang: string; text: string }[];
  queries: Query[];
};
const DATA = rag as unknown as Data;

const q = (id: string) => DATA.queries.find((x) => x.id === id)!;
const EN = q('en-context');
const ZH = q('zh-context');
const score = (x: Query) => x.top.map((t) => t.score.toFixed(3)).join(' / ');

const CODE = `from sentence_transformers import SentenceTransformer

embedder = SentenceTransformer(
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")

docs = ["Qwen3.5-9B has 262,144 tokens of context.", ...]
doc_vecs = embedder.encode(docs, normalize_embeddings=True)

def retrieve(query, k=3):
    qv = embedder.encode(query, normalize_embeddings=True)
    scores = doc_vecs @ qv               # cosine, both normalized
    idx = scores.argsort()[-k:][::-1]    # top-k
    return [(docs[i], float(scores[i])) for i in idx]

chunks = retrieve("How many tokens can Qwen3.5-9B hold?")
prompt = build_prompt(chunks, question)  # 3 chunks, 151 tokens
answer = model.generate(prompt)

# retrieval gives evidence, not truth:
# cite the chunk; a bad ranking becomes a bad answer`;

export const def: AtomDef = {
  slug: 'rag',
  num: '4.7',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [6, 7] },
    { from: 90, at: 140, lines: [3, 4, 6, 7] },
    { from: 180, at: 225, lines: [9, 10, 11, 12, 13] },
    { from: 250, at: 300, lines: [15, 16, 17, 19, 20] },
  ],
  text: {
    zh: {
      title: 'RAG：先检索，再回答',
      subtitle:
        `模型权重里的知识会过期。RAG 把资料放在外部语料库，查询时用真实 embedding 检索 top-k 片段，再把片段和问题一起塞进上下文。这一页用 ${DATA.dim} 维多语 embedding 在双语小语料上真跑。`,
      tags: ['RAG', 'retrieval', 'embedding', 'cosine', 'vector search', 'Qwen3.5'],
      refs: [
        { label: 'Sentence Transformers', href: 'https://www.sbert.net/' },
        { label: 'Lost in the Middle (2023)', href: 'https://arxiv.org/abs/2307.03172' },
      ],
      code: CODE,
      notes: [
        `RAG 的前提是承认模型不知道：语料库 ${DATA.docs.length} 条文档，覆盖上下文窗口、KV、量化、MoE、LoRA、harness、记忆；知识在外部，更新语料就能更新答案，不用重训模型。`,
        `建索引：每条文档用真实多语 embedding 模型编码成 ${DATA.dim} 维向量，L2 归一化后存进向量库；查询也编码成同维向量，余弦相似度就是点积。`,
        `检索：中文问题“${ZH.query}”是 ${ZH.query_tokens} token，top-3 分数 ${score(ZH)}；英文问题“${EN.query}”是 ${EN.query_tokens} token，top-3 分数 ${score(EN)}。真实结果里英文问题也会命中中文文档——多语 embedding 的跨语言检索。`,
        `增强：把 top-3 片段（${ZH.context_tokens} token）和问题一起拼进 prompt，要求答案引用片段。检索只给证据，不给保证：排序错、片段过期、模型不引用，都会把错误传下去。`,
      ],
      outputs: [
        `corpus ${DATA.docs.length} docs · embed ${DATA.dim}d · ${DATA.embedder.split('/').pop()}`,
        `index: texts -> ${DATA.dim}d normalized vectors -> cosine top-k`,
        `ZH query ${ZH.query_tokens} tok · top-3 ${score(ZH)} · ctx ${ZH.context_tokens} tok`,
        `EN query ${EN.query_tokens} tok · top-3 ${score(EN)} · cite chunks · retrieval ≠ answer`,
      ],
    },
    en: {
      title: 'RAG: retrieve first, answer second',
      subtitle:
        `Knowledge in the weights goes stale. RAG keeps documents outside the model, retrieves the top-k chunks with real embeddings, and puts them into context with the question. This page runs a ${DATA.dim}-dim multilingual embedder on a small bilingual corpus.`,
      tags: ['RAG', 'retrieval', 'embedding', 'cosine', 'vector search', 'Qwen3.5'],
      refs: [
        { label: 'Sentence Transformers', href: 'https://www.sbert.net/' },
        { label: 'Lost in the Middle (2023)', href: 'https://arxiv.org/abs/2307.03172' },
      ],
      code: CODE,
      notes: [
        `RAG starts by admitting the model does not know: ${DATA.docs.length} documents cover context windows, KV, quantization, MoE, LoRA, harness and memory. Knowledge lives outside; update the corpus instead of retraining the model.`,
        `Index: encode every document into a real ${DATA.dim}-dim multilingual vector, L2-normalize, store it. Encode the query into the same space; cosine similarity becomes a dot product.`,
        `Retrieve: the Chinese query "${ZH.query}" is ${ZH.query_tokens} tokens and its top-3 scores are ${score(ZH)}; the English query "${EN.query}" is ${EN.query_tokens} tokens with top-3 ${score(EN)}. A real English query can hit a Chinese document — cross-lingual retrieval.`,
        `Augment: put the top-3 chunks (${EN.context_tokens} tokens) and the question into the prompt and require a citation. Retrieval gives evidence, not a guarantee: bad ranking, stale chunks or an ignored citation all propagate the error.`,
      ],
      outputs: [
        `corpus ${DATA.docs.length} docs · embed ${DATA.dim}d · ${DATA.embedder.split('/').pop()}`,
        `index: texts -> ${DATA.dim}d normalized vectors -> cosine top-k`,
        `EN query ${EN.query_tokens} tok · top-3 ${score(EN)} · ctx ${EN.context_tokens} tok`,
        `ZH query ${ZH.query_tokens} tok · top-3 ${score(ZH)} · cite chunks · retrieval ≠ answer`,
      ],
    },
  },
};
