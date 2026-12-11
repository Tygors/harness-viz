import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import rag from '../../data/rag.json';
import { tr } from '../../i18n/ui';
import type { SceneProps } from '../types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const sans =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

const BG = '#0E1116';
const CARD = '#11161D';
const PANEL = '#0C1119';
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';
const TEAL = '#5FD0A8';
const VIOLET = '#A78BFA';
const PINK = '#F472B6';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const progressAt = (frame: number, start: number) => easeOut(clamp01((frame - start) / 40));

type Chunk = { id: string; title: string; topic: string; lang: string; score: number; text: string; tokens: number };
type Query = { id: string; lang: string; query: string; query_tokens: number; top: Chunk[]; context_tokens: number };
type Data = {
  embedder: string;
  dim: number;
  tokenizer: string;
  docs: { id: string; title: string; topic: string; lang: string; text: string }[];
  queries: Query[];
};
const DATA = rag as unknown as Data;
const q = (id: string) => DATA.queries.find((x) => x.id === id)!;

function Label({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span style={{ fontFamily: mono, fontSize: 9, color: color ?? MUTED, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.5,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: '1px 5px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Band({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '9px 13px',
        opacity: active ? 1 : 0.55,
      }}
    >
      {children}
    </div>
  );
}

function Header({ title, big, unit, sub }: { title: string; big: string; unit: string; sub: string }) {
  return (
    <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.9, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 24, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 10.5, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

const langColor = (lang: string) => (lang === 'zh' ? TEAL : ACCENT);

export function RagScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);
  const query = q(locale === 'zh' ? 'zh-context' : 'en-context');

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.7</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, 'RAG · 先检索，再回答', 'RAG · retrieve first, answer second')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {DATA.embedder.split('/').pop()} · {DATA.dim}d
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '13px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 11,
        }}
      >
        {/* 1 · corpus */}
        <Band active={stage === 1}>
          <Header
            title="CORPUS"
            big={`${DATA.docs.length}`}
            unit={tr(locale, '条文档', 'docs')}
            sub={tr(locale, '知识放在模型外', 'knowledge outside the model')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            {DATA.docs.map((d, i) => (
              <div
                key={d.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 5px',
                  border: `1px solid ${langColor(d.lang)}44`,
                  borderRadius: 4,
                  background: '#0A0F16',
                  opacity: progressAt(frame, 8 + i * 2),
                  minWidth: 0,
                }}
              >
                <span style={{ flex: 1, minWidth: 0, fontFamily: mono, fontSize: 8, color: '#C9D2E0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {d.title}
                </span>
                <Label color={langColor(d.lang)}>{d.lang.toUpperCase()}</Label>
              </div>
            ))}
          </div>
          <div style={{ width: 146, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, '语料可更新', 'corpus is updatable')}</Label>
            <Chip text={`${DATA.docs.filter((d) => d.lang === 'zh').length} ZH / ${DATA.docs.filter((d) => d.lang === 'en').length} EN`} color={TEAL} />
            <Label>{tr(locale, '不用重训模型', 'no retraining')}</Label>
          </div>
        </Band>

        {/* 2 · index */}
        <Band active={stage === 2}>
          <Header
            title="INDEX"
            big={`${DATA.dim}`}
            unit={tr(locale, '维向量', 'dim')}
            sub={tr(locale, '归一化后做余弦', 'normalized, cosine = dot')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {DATA.docs.slice(0, 4).map((d, i) => (
                <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: progressAt(frame, 100 + i * 5) }}>
                  <span style={{ width: 106, flex: 'none' }}>
                    <Label>{d.title}</Label>
                  </span>
                  <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>→</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16, 4px)', gap: 2 }}>
                    {Array.from({ length: 16 }).map((_, j) => (
                      <span
                        key={j}
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 1,
                          background: (i * 7 + j * 3) % 5 === 0 ? langColor(d.lang) : `${langColor(d.lang)}33`,
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ marginLeft: 'auto' }}>
                    <Label color={langColor(d.lang)}>{DATA.dim}d</Label>
                  </span>
                </div>
              ))}
              <Label>
                {tr(locale, '文本 → 向量；查询也进同一个空间。', 'text → vector; the query enters the same space.')}
              </Label>
            </div>
            <div style={{ width: 146, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <Label color={VIOLET}>{tr(locale, '真实模型', 'real model')}</Label>
              <Chip text="MiniLM-L12" color={VIOLET} filled />
              <Chip text="L2 normalize" color={TEAL} />
              <Label>{tr(locale, '点积 = 余弦', 'dot = cosine')}</Label>
            </div>
          </div>
        </Band>

        {/* 3 · retrieve */}
        <Band active={stage === 3}>
          <Header
            title="RETRIEVE"
            big={`${query.top.length}`}
            unit={tr(locale, '条 top-k', 'top-k')}
            sub={`query ${query.query_tokens} tok · ctx ${query.context_tokens} tok`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Chip text={tr(locale, '查询', 'query')} color={ACCENT} filled />
              <span style={{ fontFamily: mono, fontSize: 8.8, color: '#C9D2E0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {query.query}
              </span>
              <span style={{ marginLeft: 'auto', flex: 'none' }}>
                <Label>{query.query_tokens} tok</Label>
              </span>
            </div>
            {query.top.map((c, i) => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: progressAt(frame, 194 + i * 7) }}>
                <span style={{ width: 104, flex: 'none' }}>
                  <Label color={c.topic === 'context' ? WARM : ACCENT}>{c.title}</Label>
                </span>
                <div style={{ flex: 1, height: 9, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${c.score * 100 * p3}%`, height: '100%', background: c.topic === 'context' ? WARM : ACCENT, opacity: 0.85 }} />
                </div>
                <span style={{ width: 38, textAlign: 'right', flex: 'none' }}>
                  <Label>{c.score.toFixed(3)}</Label>
                </span>
                <span style={{ flex: 'none' }}>
                  <Chip text={c.lang.toUpperCase()} color={langColor(c.lang)} />
                </span>
                <span style={{ width: 30, textAlign: 'right', flex: 'none' }}>
                  <Label>{c.tokens}</Label>
                </span>
              </div>
            ))}
            <Label>
              {tr(locale, '英文查询也能命中中文文档。', 'an English query can hit a Chinese doc')}
            </Label>
          </div>
          <div style={{ width: 146, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>{tr(locale, '同一事实去重', 'dedupe by topic')}</Label>
            <Label>{tr(locale, 'top-3 不重复主题', 'top-3, unique topics')}</Label>
            <Label color={WARM}>{tr(locale, 'context 主题排第一', 'context topic ranks first')}</Label>
          </div>
        </Band>

        {/* 4 · augment */}
        <Band active={stage === 4}>
          <Header
            title="AUGMENT"
            big={`${query.context_tokens + query.query_tokens}`}
            unit={tr(locale, 'token 上下文', 'context tokens')}
            sub={tr(locale, 'chunks + question', 'chunks + question')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', height: 22, borderRadius: 4, overflow: 'hidden', background: '#182230' }}>
              {query.top.map((c, i) => (
                <div
                  key={c.id}
                  style={{
                    width: `${(c.tokens / (query.context_tokens + query.query_tokens)) * 100 * p4}%`,
                    height: '100%',
                    background: [WARM, ACCENT, TEAL][i % 3],
                    opacity: 0.85,
                  }}
                />
              ))}
              <div style={{ width: `${(query.query_tokens / (query.context_tokens + query.query_tokens)) * 100 * p4}%`, minWidth: 2, height: '100%', background: VIOLET }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={WARM}>
                {tr(locale, '3 chunks ', '3 chunks ')}
                {query.context_tokens} tok
              </Label>
              <Label color={VIOLET}>
                {tr(locale, 'query ', 'query ')}
                {query.query_tokens} tok
              </Label>
              <Label color={TEAL}>
                {tr(locale, '答案要引用片段', 'cite the chunk')}
              </Label>
            </div>
            <Label>
              {tr(locale, '检索只给证据：排序错 → 答案错。', 'retrieval gives evidence: bad ranking → bad answer')}
            </Label>
          </div>
          <div style={{ width: 146, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, 'RAG 链路', 'RAG chain')}</Label>
            <Chip text="embed → top-k" color={ACCENT} />
            <Chip text="inject + cite" color={WARM} />
            <Label color={PINK}>{tr(locale, '检索 ≠ 保证', 'retrieval ≠ truth')}</Label>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
