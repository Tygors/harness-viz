import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import ctx from '../../data/context-window.json';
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
  tokenizer: string;
  vocab: number;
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

const fmt = (n: number) => Math.round(n).toLocaleString();
const pct = (n: number) => `${((n / CONTEXT) * 100).toFixed(1)}%`;
const gib = (tokens: number) => (tokens * KV.bytes_per_token) / 2 ** 30;
const gibStr = (tokens: number) => gib(tokens).toFixed(2);
const strat = (b: Block, name: string) => b.strategies.find((s) => s.name === name)!;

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
    <div style={{ width: 154, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.9, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 25, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 11, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function NeedleBadge({ kept, turn, locale }: { kept: boolean; turn: number; locale: 'en' | 'zh' }) {
  const color = kept ? TEAL : PINK;
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 8.5,
        color: kept ? BG : color,
        background: kept ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: '1px 5px',
        whiteSpace: 'nowrap',
      }}
    >
      {tr(locale, `第 ${turn} 轮事实 `, `turn ${turn} fact `)}
      {kept ? '✓' : '✗'}
    </span>
  );
}

export function ContextWindowScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);

  const b = DATA.blocks[locale];
  const fixed = b.system + b.tools + b.memory + b.question;
  const room = CONTEXT - b.reserve - fixed;
  const trunc = strat(b, 'truncate');
  const slide = strat(b, 'slide_summary');
  const retr = strat(b, 'retrieval');
  const retrHistory = retr.kept_tokens - b.reserve - fixed;

  const chartW = 1000;
  const chartH = 100;
  const maxY = b.naive_final_tokens * 1.06;
  const windowY = 1 - CONTEXT / maxY;
  const points = b.cumulative.map((v, i) => [
    (i / (b.turns - 1)) * chartW,
    chartH - (v / maxY) * chartH,
  ]);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L ${chartW} ${chartH} L 0 ${chartH} Z`;
  const overflowX = (b.overflow_turn - 1) / (b.turns - 1);

  const parallelTokens = DATA.parallel.question.en + DATA.parallel.answer.en;
  const parallelTokensZh = DATA.parallel.question.zh + DATA.parallel.answer.zh;
  const charRatio = DATA.parallel.en_chars / DATA.parallel.zh_chars;

  const overhead = [
    { key: 'system', v: b.system, color: ACCENT },
    { key: 'tools', v: b.tools, color: VIOLET },
    { key: 'memory', v: b.memory, color: TEAL },
    { key: 'question', v: b.question, color: WARM },
  ];
  const overTotal = fixed;

  const strategies = [
    {
      name: 'TRUNCATE',
      desc: tr(locale, '丢最旧，保留最近', 'drop oldest, keep newest'),
      color: PINK,
      kept: trunc.kept_tokens,
      turns: trunc.history_turns_kept,
      dropped: trunc.dropped_turns,
      needle: trunc.needle_kept,
      extra: tr(locale, '0 额外 token', '0 extra tokens'),
      p: p3,
    },
    {
      name: '+ SUMMARY',
      desc: tr(locale, '压缩旧历史再滑窗', 'compress, slide'),
      color: WARM,
      kept: slide.kept_tokens,
      turns: slide.history_turns_kept,
      dropped: slide.dropped_turns,
      needle: slide.needle_kept,
      extra: `${tr(locale, '摘要 ', 'summary ')}${slide.extra_tokens} tok`,
      p: progressAt(frame, 202),
    },
    {
      name: 'RETRIEVAL',
      desc: tr(locale, '按查询取回轮次', 'fetch by query'),
      color: TEAL,
      kept: retr.kept_tokens,
      turns: retr.history_turns_kept,
      dropped: retr.dropped_turns,
      needle: retr.needle_kept,
      extra: `${retr.history_turns_kept} ${tr(locale, '轮 · 排名 1', 'turns · rank 1')}`,
      p: progressAt(frame, 218),
    },
  ];

  const billRows = [
    {
      key: tr(locale, '整个窗口', 'full window'),
      tokens: CONTEXT,
      color: PINK,
    },
    {
      key: tr(locale, '硬截断', 'truncate'),
      tokens: trunc.kept_tokens,
      color: PINK,
    },
    {
      key: tr(locale, '摘要 + 滑窗', 'summary + slide'),
      tokens: slide.kept_tokens,
      color: WARM,
    },
    {
      key: tr(locale, '检索', 'retrieval'),
      tokens: retr.kept_tokens,
      color: TEAL,
    },
  ];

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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.4</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '上下文窗口 · 256K 不是无限的', 'Context window · 256K is not infinite')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {DATA.model} · max_position_embeddings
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
        {/* 1 · budget */}
        <Band active={stage === 1}>
          <Header
            title="WINDOW"
            big={fmt(CONTEXT)}
            unit="tokens"
            sub={`Qwen3.5-9B · vocab ${fmt(DATA.vocab)}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', height: 30, borderRadius: 4, overflow: 'hidden', background: '#1A2330' }}>
              <div style={{ width: `${(fixed / CONTEXT) * p1 * 100}%`, minWidth: p1 > 0.9 ? 2 : 0, background: ACCENT }} />
              <div
                style={{
                  width: `${(room / CONTEXT) * p1 * 100}%`,
                  background: 'repeating-linear-gradient(135deg, #16202D, #16202D 5px, #1B2635 5px, #1B2635 10px)',
                }}
              />
              <div style={{ width: `${(b.reserve / CONTEXT) * p1 * 100}%`, background: `${WARM}dd` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={ACCENT}>
                {tr(locale, '固定开销', 'fixed')} {fmt(fixed)} · {pct(fixed)}
              </Label>
              <Label>
                {tr(locale, '留给历史', 'history room')} {fmt(room)} · {pct(room)}
              </Label>
              <Label color={WARM}>
                {tr(locale, '回答预留', 'answer reserve')} {fmt(b.reserve)} · {pct(b.reserve)}
              </Label>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {overhead.map((o) => (
                <div key={o.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 62, flex: 'none' }}>
                    <Label>{o.key}</Label>
                  </span>
                  <div style={{ flex: 1, height: 6, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${(o.v / overTotal) * 100 * p1}%`, height: '100%', background: o.color, opacity: 0.9 }} />
                  </div>
                  <span style={{ width: 42, textAlign: 'right', flex: 'none' }}>
                    <Label color={INK}>{o.v}</Label>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ width: 196, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Label color={ACCENT}>{tr(locale, '同一问答 · 两种语言', 'same Q+A · two languages')}</Label>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
              <Chip text={`EN ${parallelTokens} tok`} color={ACCENT} />
              <Chip text={`${DATA.parallel.en_chars} chars`} color={MUTED} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
              <Chip text={`中 ${parallelTokensZh} tok`} color={TEAL} />
              <Chip text={`${DATA.parallel.zh_chars} chars`} color={MUTED} />
            </div>
            <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>
              {tr(
                locale,
                `token 相同，字符差 ${charRatio.toFixed(1)}×`,
                `same tokens, ${charRatio.toFixed(1)}× fewer chars`,
              )}
            </span>
          </div>
        </Band>

        {/* 2 · overflow */}
        <Band active={stage === 2}>
          <Header
            title="OVERFLOW"
            big={`${b.overflow_turn}`}
            unit={tr(locale, '轮', 'turns')}
            sub={`${b.turns} turns → ${(b.naive_final_tokens / CONTEXT).toFixed(2)}× window`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={ACCENT}>{tr(locale, '上下文累计 token', 'cumulative context tokens')}</Label>
              <Label>
                {tr(locale, '每轮均值 ', 'avg/turn ')}
                {fmt(b.turn_avg)}
              </Label>
            </div>
            <div style={{ position: 'relative', flex: 1, minHeight: 54 }}>
              <svg width="100%" height="100%" viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none">
                <defs>
                  <linearGradient id="ctx-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ACCENT} stopOpacity="0.42" />
                    <stop offset="100%" stopColor={ACCENT} stopOpacity="0.03" />
                  </linearGradient>
                  <clipPath id="ctx-reveal">
                    <rect x="0" y="0" width={chartW * p2} height={chartH} />
                  </clipPath>
                </defs>
                <path d={area} fill="url(#ctx-fill)" clipPath="url(#ctx-reveal)" />
                <path
                  d={line}
                  fill="none"
                  stroke={ACCENT}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  clipPath="url(#ctx-reveal)"
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${windowY * 100}%`,
                  borderTop: `1px dashed ${PINK}`,
                  opacity: p2,
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  right: 2,
                  top: `calc(${windowY * 100}% - 12px)`,
                  fontFamily: mono,
                  fontSize: 8,
                  color: PINK,
                  opacity: p2,
                }}
              >
                256K
              </span>
              <div
                style={{
                  position: 'absolute',
                  left: `${overflowX * 100}%`,
                  top: 0,
                  bottom: 0,
                  borderLeft: `1px solid ${WARM}`,
                  opacity: p2,
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  left: `${overflowX * 100}%`,
                  bottom: 0,
                  transform: 'translateX(-50%)',
                  fontFamily: mono,
                  fontSize: 8,
                  color: WARM,
                  whiteSpace: 'nowrap',
                  opacity: p2,
                }}
              >
                {tr(locale, '溢出 ', 'overflow @')}
                {b.overflow_turn}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 1.5, height: 9 }}>
              {Array.from({ length: b.turns }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    borderRadius: 1,
                    background:
                      i === b.needle_turn
                        ? WARM
                        : i < trunc.dropped_turns
                          ? '#482736'
                          : `${ACCENT}${i < b.overflow_turn ? 'AA' : '55'}`,
                    opacity: i === b.needle_turn ? 1 : 0.85,
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={WARM}>
                {tr(locale, '第 3 轮：事实', 'turn 3: the fact')}
              </Label>
              <Label color={PINK}>
                {tr(locale, '截断会丢 ', 'truncate drops ')}
                {trunc.dropped_turns} {tr(locale, '轮', 'turns')}
              </Label>
              <Label>
                {fmt(b.naive_final_tokens)} tok · {(b.naive_final_tokens / CONTEXT).toFixed(2)}×
              </Label>
            </div>
          </div>
        </Band>

        {/* 3 · strategies */}
        <Band active={stage === 3}>
          <Header
            title="STRATEGIES"
            big="3"
            unit={tr(locale, '种越界处理', 'ways to fit')}
            sub={tr(locale, '同一时刻、真实 token', 'same moment, real tokens')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            {strategies.map((s) => (
              <div key={s.name} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, opacity: s.p }}>
                <div style={{ width: 116, flex: 'none', display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Label color={s.color}>{s.name}</Label>
                  <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, whiteSpace: 'nowrap' }}>{s.desc}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ height: 10, background: '#182230', borderRadius: 2, overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: `${(fixed / CONTEXT) * 100}%`, minWidth: 2, background: ACCENT }} />
                    <div
                      style={{
                        width: `${((s.kept - fixed - b.reserve) / CONTEXT) * 100}%`,
                        background: s.color,
                        opacity: 0.88,
                      }}
                    />
                    <div style={{ width: `${(b.reserve / CONTEXT) * 100}%`, background: `${WARM}dd` }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                    <Label color={s.color}>
                      {fmt(s.kept)} tok · {pct(s.kept)}
                    </Label>
                    <Label>
                      {s.turns} {tr(locale, '轮保留', 'kept')} · {s.dropped} {tr(locale, '轮丢弃', 'dropped')}
                    </Label>
                  </div>
                </div>
                <div style={{ width: 178, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                  <NeedleBadge kept={s.needle} turn={b.needle_turn} locale={locale as 'en' | 'zh'} />
                  <Label>{s.extra}</Label>
                </div>
              </div>
            ))}
          </div>
        </Band>

        {/* 4 · KV bill */}
        <Band active={stage === 4}>
          <Header
            title="BILL"
            big={`${KV.ctx_gib.toFixed(1)}`}
            unit="GiB KV"
            sub={`${KV.kib_per_token} KiB/token · 256K ctx`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            {billRows.map((row, i) => (
              <div key={row.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 100, flex: 'none' }}>
                  <Label color={row.color}>{row.key}</Label>
                </span>
                <div style={{ flex: 1, height: 11, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${(row.tokens / CONTEXT) * 100 * (i === 0 ? p4 : progressAt(frame, 262 + i * 8))}%`,
                      height: '100%',
                      background: row.color,
                      opacity: 0.85,
                    }}
                  />
                </div>
                <span style={{ width: 52, textAlign: 'right', flex: 'none' }}>
                  <Label color={INK}>{gibStr(row.tokens)} GiB</Label>
                </span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 100, flex: 'none' }}>
                <Label>{tr(locale, '128K 窗口', '128K window')}</Label>
              </span>
              <div style={{ flex: 1, height: 11, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: `${50 * p4}%`, height: '100%', background: `${MUTED}77` }} />
              </div>
              <span style={{ width: 52, textAlign: 'right', flex: 'none' }}>
                <Label color={MUTED}>{KV.ctx_gib / 2} GiB</Label>
              </span>
            </div>
            <span style={{ fontFamily: mono, fontSize: 8.5, color: '#C9D2E0', lineHeight: 1.35, marginTop: 1 }}>
              {tr(
                locale,
                `截断几乎不省显存（${gibStr(trunc.kept_tokens)} GiB）；检索只留 ${fmt(retrHistory)} token，KV 降到 ${gibStr(retr.kept_tokens)} GiB。`,
                `Truncate barely saves KV (${gibStr(trunc.kept_tokens)} GiB); retrieval keeps ${fmt(retrHistory)} tokens and drops KV to ${gibStr(retr.kept_tokens)} GiB.`,
              )}
            </span>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
