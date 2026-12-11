import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import mem from '../../data/memory.json';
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
type Data = { model: string; locales: { en: Loc; zh: Loc } };
const DATA = mem as unknown as Data;

const fmt = (n: number) => Math.round(n).toLocaleString();
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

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

export function MemoryScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);
  const b = DATA.locales[locale];

  const maxFact = Math.max(...b.facts.map((f) => f.tokens));
  const needle = b.facts.find((f) => f.needle)!;
  const savedBar = 1 - b.saved_ratio;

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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.6</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '记忆 · 模型不记得，harness 替它记', 'Memory · the harness remembers')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {DATA.model} · Qwen tokenizer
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
        {/* 1 · replay bill */}
        <Band active={stage === 1}>
          <Header
            title="REPLAY"
            big={fmt(b.history_tokens)}
            unit="tokens"
            sub={`${b.history_turns} turns · ${fmt(b.history_avg)}/turn`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', height: 42 }}>
              {Array.from({ length: b.history_turns }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: `${28 + (i % 5) * 4}px`,
                    borderRadius: 1.5,
                    background: i % 3 === 0 ? `${ACCENT}AA` : `${ACCENT}66`,
                    opacity: p1,
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={ACCENT}>{tr(locale, '完整对话历史', 'full transcript')}</Label>
              <Label>
                {tr(locale, '新会话重放 ', 'replay in a new session ')}
                {fmt(b.without_memory_tokens)} tok
              </Label>
            </div>
            <Label>
              {tr(locale, '模型没有跨会话记忆：不重放，它就不知道。', 'No cross-session memory: if you do not replay it, it does not know.')}
            </Label>
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={PINK}>{tr(locale, '成本随轮数线性涨', 'cost grows with turns')}</Label>
            <span style={{ fontFamily: mono, fontSize: 15, color: INK }}>{fmt(b.without_memory_tokens)}</span>
            <Label>tok / session</Label>
          </div>
        </Band>

        {/* 2 · write facts */}
        <Band active={stage === 2}>
          <Header
            title="WRITE"
            big={`${b.facts.length}`}
            unit={tr(locale, '条事实', 'facts')}
            sub={`${fmt(b.fact_total_tokens)} tokens total`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {b.facts.map((f, i) => (
              <div
                key={f.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '1px 4px',
                  borderRadius: 3,
                  background: f.needle ? `${WARM}22` : 'transparent',
                  opacity: progressAt(frame, 98 + i * 4),
                }}
              >
                <span style={{ width: 74, flex: 'none' }}>
                  <Label color={f.needle ? WARM : MUTED}>{f.id}</Label>
                </span>
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontFamily: mono,
                    fontSize: 8,
                    color: f.needle ? INK : '#AEB9C8',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.text}
                </span>
                <span style={{ width: 28, textAlign: 'right', flex: 'none' }}>
                  <Label color={f.needle ? WARM : MUTED}>{f.tokens}</Label>
                </span>
              </div>
            ))}
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>facts.json</Label>
            <Chip text={`${b.facts.length} facts`} color={TEAL} filled />
            <Chip text={`${b.fact_total_tokens} tok`} color={TEAL} />
            <Label>{tr(locale, '写事实，不写记录', 'facts, not transcripts')}</Label>
            <Label color={WARM}>
              {tr(locale, 'needle ', 'needle ')}
              {needle.tokens} tok
            </Label>
          </div>
        </Band>

        {/* 3 · retrieve */}
        <Band active={stage === 3}>
          <Header
            title="RETRIEVE"
            big={`${b.retrieved.length}`}
            unit={tr(locale, '条命中', 'hits')}
            sub={`${b.retrieved_tokens} tokens · needle ${b.needle_in_top ? '✓' : '✗'}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Chip text={tr(locale, '查询', 'query')} color={ACCENT} filled />
              <span style={{ fontFamily: mono, fontSize: 8.5, color: '#C9D2E0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {b.query.text}
              </span>
              <span style={{ marginLeft: 'auto', flex: 'none' }}>
                <Label>{b.query.tokens} tok</Label>
              </span>
            </div>
            {b.retrieved.map((r) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: progressAt(frame, 194 + b.retrieved.indexOf(r) * 6) }}>
                <span style={{ width: 74, flex: 'none' }}>
                  <Label color={r.id === 'staging-db' ? WARM : ACCENT}>{r.id}</Label>
                </span>
                <div style={{ flex: 1, height: 8, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${(r.score / 3) * 100 * p3}%`, height: '100%', background: r.id === 'staging-db' ? WARM : ACCENT }} />
                </div>
                <span style={{ width: 32, textAlign: 'right', flex: 'none' }}>
                  <Label>{r.score}</Label>
                </span>
                <span style={{ width: 28, textAlign: 'right', flex: 'none' }}>
                  <Label>{r.tokens}</Label>
                </span>
              </div>
            ))}
            <Label>
              {tr(locale, '检索命中几条，不是把整本记忆塞进去。', 'Retrieve a few hits, not the whole memory store.')}
            </Label>
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>{tr(locale, '取回成本', 'retrieval cost')}</Label>
            <span style={{ fontFamily: mono, fontSize: 16, color: INK }}>{b.retrieved_tokens} tok</span>
            <Chip text={b.needle_in_top ? 'needle ✓' : 'needle ✗'} color={b.needle_in_top ? TEAL : PINK} />
            <Label>{tr(locale, '相关才进上下文', 'only relevant facts enter')}</Label>
          </div>
        </Band>

        {/* 4 · next session */}
        <Band active={stage === 4}>
          <Header
            title="NEXT"
            big={pct(b.saved_ratio)}
            unit={tr(locale, '省下', 'saved')}
            sub={`${fmt(b.with_memory_tokens)} vs ${fmt(b.without_memory_tokens)} tok`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Label color={PINK}>{tr(locale, '重放全部历史', 'replay everything')}</Label>
                <Label>{fmt(b.without_memory_tokens)} tok</Label>
              </div>
              <div style={{ height: 12, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: `${100 * p4}%`, height: '100%', background: PINK, opacity: 0.75 }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Label color={TEAL}>{tr(locale, '记忆 + 最近 4 轮', 'memory + last 4 turns')}</Label>
                <Label>{fmt(b.with_memory_tokens)} tok</Label>
              </div>
              <div style={{ height: 12, background: '#182230', borderRadius: 2, overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${(b.retrieved_tokens / b.without_memory_tokens) * 100 * p4}%`, minWidth: 2, background: WARM }} />
                <div style={{ width: `${(b.recent_tokens / b.without_memory_tokens) * 100 * p4}%`, background: TEAL, opacity: 0.85 }} />
                <div style={{ width: `${(b.query.tokens / b.without_memory_tokens) * 100 * p4}%`, minWidth: 1, background: ACCENT }} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Label color={WARM}>mem {b.retrieved_tokens}</Label>
                <Label color={TEAL}>recent {fmt(b.recent_tokens)}</Label>
                <Label color={ACCENT}>q {b.query.tokens}</Label>
              </div>
            </div>
            <Label color={TEAL}>
              {tr(locale, '旧事实还在：needle ✓', 'old fact survives: needle ✓')}
            </Label>
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, '省下 ', 'saved ')}</Label>
            <span style={{ fontFamily: mono, fontSize: 24, color: TEAL }}>{pct(b.saved_ratio)}</span>
            <Label>
              {fmt(b.without_memory_tokens - b.with_memory_tokens)} tok / session
            </Label>
            <Label>{tr(locale, '记忆是读写策略', 'memory is a policy')}</Label>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
