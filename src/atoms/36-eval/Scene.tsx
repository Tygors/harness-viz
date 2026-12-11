import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { EVAL } from '../../data/eval';
import type { EvalRun, RunKey } from '../../data/eval';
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
const ROSE = '#F27A7A';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const pct = (n?: number | null) => (n == null ? '—' : `${(n * 100).toFixed(1)}%`);
const f1 = (n?: number | null) => (n == null ? '—' : n.toFixed(1));
const cut = (s: string | undefined, n: number) =>
  !s ? '—' : s.length > n ? `${s.slice(0, n)}…` : s;

const RUN_META: { key: RunKey; color: string }[] = [
  { key: 'greedy', color: TEAL },
  { key: 'sample_1', color: ACCENT },
  { key: 'sample_2', color: ACCENT },
  { key: 'sample_3', color: ACCENT },
  { key: 'fewshot_4', color: VIOLET },
];

const runLabel = (key: RunKey, locale: 'en' | 'zh') => {
  if (key === 'greedy') return tr(locale, '贪心', 'greedy');
  if (key === 'fewshot_4') return tr(locale, '4-shot', '4-shot');
  return key.replace('sample_', `seed `);
};

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.4,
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

function SectionHead({ tag, sub, color }: { tag: string; sub: string; color: string }) {
  return (
    <div style={{ width: 104, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1, color }}>{tag}</span>
      <span style={{ fontFamily: mono, fontSize: 7.8, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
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
        gap: 11,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '6px 10px',
        opacity: active ? 1 : 0.5,
      }}
    >
      {children}
    </div>
  );
}

function RunBar({ run, label, color, width = 148 }: {
  run?: EvalRun;
  label: string;
  color: string;
  width?: number;
}) {
  const acc = run?.accuracy ?? 0;
  const lo = run?.ci?.[0] ?? 0;
  const hi = run?.ci?.[1] ?? 0;
  const k = run ? run.correct.filter(Boolean).length : 0;
  const n = run?.correct.length ?? 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
      <span style={{ width: 48, flex: 'none', fontFamily: mono, fontSize: 8.5, color }}>
        {label}
      </span>
      <div style={{ width, flex: 'none', position: 'relative', height: 16 }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 6,
            height: 4,
            borderRadius: 2,
            background: LINE,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${lo * 100}%`,
            width: `${Math.max(2, (hi - lo) * 100)}%`,
            top: 4,
            height: 8,
            borderRadius: 4,
            background: `${color}30`,
            border: `1px solid ${color}66`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `calc(${acc * 100}% - 3px)`,
            top: 3,
            width: 6,
            height: 10,
            borderRadius: 2,
            background: color,
          }}
        />
      </div>
      <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, whiteSpace: 'nowrap' }}>
        {n ? `${k}/${n}` : '—'} · {pct(run?.accuracy)} [{pct(lo)}–{pct(hi)}]
      </span>
    </div>
  );
}

function FlipMatrix({ runs, n, reveal, locale }: {
  runs: Partial<Record<RunKey, EvalRun>>;
  n: number;
  reveal: number;
  locale: 'en' | 'zh';
}) {
  const keys: RunKey[] = ['greedy', 'sample_1', 'sample_2', 'sample_3', 'fewshot_4'];
  const cols = Array.from({ length: n }, (_, i) => i);
  const flips = cols.filter((i) => {
    const vals = keys.map((k) => runs[k]?.correct[i]).filter((v) => v != null);
    return vals.length > 1 && new Set(vals).size > 1;
  });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', gap: 3 }}>
        {cols.map((i) => {
          const flipped = flips.includes(i);
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {keys.map((k) => {
                const ok = runs[k]?.correct[i];
                const bg = ok == null ? LINE : ok ? TEAL : ROSE;
                return (
                  <span
                    key={k}
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 1.5,
                      background: bg,
                      opacity: (ok == null ? 0.4 : 0.9) * reveal,
                      outline: flipped ? `1px solid ${WARM}` : 'none',
                    }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
      <span style={{ fontFamily: mono, fontSize: 7.8, color: WARM }}>
        {flips.length} {tr(locale, '题在 5 种条件下翻面', 'items flip across 5 conditions')}
      </span>
    </div>
  );
}

function Spark2({ a, b, colorA, colorB, width = 156, height = 40 }: {
  a: number[];
  b: number[];
  colorA: string;
  colorB: string;
  width?: number;
  height?: number;
}) {
  const all = [...a, ...b];
  if (!all.length) return <div style={{ width, height, borderBottom: `1px solid ${LINE}` }} />;
  const hi = Math.max(...all, 0.001);
  const line = (vals: number[], color: string) => {
    if (!vals.length) return null;
    const pts = vals
      .slice(0, Math.min(vals.length, 96))
      .map((v, i, arr) => {
        const x = (i / Math.max(1, arr.length - 1)) * width;
        const y = height - 2 - (v / hi) * (height - 6);
        return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    return <path d={pts} fill="none" stroke={color} strokeWidth="1.3" />;
  };
  return (
    <svg width={width} height={height} style={{ flex: 'none', display: 'block' }}>
      <line x1="0" y1={height - 1} x2={width} y2={height - 1} stroke={LINE} strokeWidth="1" />
      {line(a, colorA)}
      {line(b, colorB)}
    </svg>
  );
}

export function EvalScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const P = locale === 'zh' ? EVAL.zh : EVAL.en;
  const cfg = EVAL.config;
  const runs = P.runs;
  const greedy = runs.greedy;
  const n = P.items.length || cfg.n_items;
  const k = greedy ? greedy.correct.filter(Boolean).length : 0;
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 40));
  const c = P.contamination;

  const selIdx = Math.max(
    0,
    P.items.findIndex((_, i) => !greedy?.correct[i]),
  );
  const item = P.items[selIdx];
  const pred = greedy?.preds[selIdx] ?? '—';
  const out = greedy?.outputs[selIdx] ?? '';
  const correct = greedy?.correct[selIdx];

  const few = runs.fewshot_4;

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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>7.1</span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, '评测 · 一个分数有多少含金量', 'Evaluation · what a score actually says')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {EVAL.chat_model.split('/').pop()} · {P.benchmark.name} · {EVAL.gpu}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '11px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 9,
        }}
      >
        {/* 1 · benchmark + score */}
        <Band active={step === 0}>
          <SectionHead
            tag="SCORE"
            color={TEAL}
            sub={tr(locale, '固定测试集 + 解析规则', 'fixed set + parser')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 14, opacity: p1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Chip text={P.benchmark.name.split(' · ').pop() ?? P.benchmark.name} color={TEAL} filled />
                <Chip text={`${P.benchmark.license} · n=${n}`} color={MUTED} />
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontFamily: mono, fontSize: 27, color: TEAL }}>
                  {greedy ? `${k}/${n}` : '—'}
                </span>
                <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>{pct(greedy?.accuracy)}</span>
              </div>
              <div style={{ display: 'flex', gap: 3 }}>
                {P.items.map((it, i) => {
                  const ok = greedy?.correct[i];
                  return (
                    <span
                      key={it.i}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: mono,
                        fontSize: 8,
                        color: ok == null ? MUTED : BG,
                        background: ok == null ? PANEL : ok ? TEAL : ROSE,
                        border: `1px solid ${ok == null ? LINE : ok ? TEAL : ROSE}`,
                        opacity: clamp01((p1 - i * 0.05) * 2.5),
                      }}
                    >
                      {greedy?.preds[i] ?? '·'}
                    </span>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                minWidth: 0,
                background: `linear-gradient(180deg, ${TEAL}0D, transparent 70%), ${PANEL}`,
                border: `1px solid ${TEAL}33`,
                borderRadius: 7,
                padding: '6px 9px',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: mono, fontSize: 8, color: TEAL }}>
                  item {item ? item.i : '—'}
                </span>
                <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
                  {tr(locale, '真实题目与选项', 'real item + choices')}
                </span>
                <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 8, color: correct ? TEAL : ROSE }}>
                  pred {pred} · gold {item?.gold ?? '—'} {correct ? '✓' : '✗'}
                </span>
              </div>
              <span style={{ fontSize: 9, color: INK, lineHeight: 1.3 }}>
                {cut(item?.question, 135)}
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(item?.choices ?? []).map((ch, i) => {
                  const L = String.fromCharCode(65 + i);
                  const isGold = item?.gold === L;
                  const isPred = pred === L;
                  return (
                    <span
                      key={L}
                      style={{
                        fontFamily: mono,
                        fontSize: 7.6,
                        color: isGold ? TEAL : isPred ? ACCENT : MUTED,
                        border: `1px solid ${isGold ? TEAL : isPred ? ACCENT : LINE}`,
                        borderRadius: 3,
                        padding: '0 3px',
                        whiteSpace: 'nowrap',
                        maxWidth: 200,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {L}. {cut(ch, 46)}
                    </span>
                  );
                })}
              </div>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 7.2,
                  color: MUTED,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                raw: {cut(out, 90)}
              </span>
            </div>
          </div>
        </Band>

        {/* 2 · score noise */}
        <Band active={step === 1}>
          <SectionHead
            tag="NOISE"
            color={ACCENT}
            sub={tr(locale, '同 12 题，换采样重跑', 'same items, resampled')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 16, opacity: p2 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {RUN_META.map(({ key, color }) => (
                <RunBar key={key} run={runs[key]} label={runLabel(key, locale)} color={color} />
              ))}
            </div>
            <div style={{ width: 1, height: 92, background: LINE, flex: 'none' }} />
            <FlipMatrix runs={runs} n={n} reveal={p2} locale={locale} />
          </div>
        </Band>

        {/* 3 · contamination probe */}
        <Band active={step === 2}>
          <SectionHead
            tag="CONTAMINATION"
            color={WARM}
            sub={tr(locale, '原题 PPL vs 选项乱序', 'original vs shuffled PPL')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, opacity: p3 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Chip text={tr(locale, '原题', 'original')} color={WARM} filled />
                <span style={{ fontFamily: mono, fontSize: 9.5, color: WARM }}>
                  PPL {f1(c?.mean_original_ppl)}
                </span>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 7.4,
                    color: MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    flex: 1,
                  }}
                >
                  {cut(c?.sample.original_text, 78)}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Chip text={tr(locale, '乱序', 'shuffled')} color={VIOLET} filled />
                <span style={{ fontFamily: mono, fontSize: 9.5, color: VIOLET }}>
                  PPL {f1(c?.mean_shuffled_ppl)}
                </span>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 7.4,
                    color: MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    flex: 1,
                  }}
                >
                  {cut(c?.sample.shuffled_text, 78)}
                </span>
              </div>
              <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>
                perm [{c?.perm.join(', ') ?? '—'}] · {EVAL.base_model.split('/').pop()} ·{' '}
                <span style={{ color: c && c.mean_ratio < 1 ? WARM : TEAL }}>
                  ratio {c?.mean_ratio ?? '—'} ·{' '}
                  {c && c.mean_ratio < 1
                    ? tr(locale, '原题更「顺」', 'exact text is likelier')
                    : tr(locale, '无明显信号', 'no clear signal')}
                </span>
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 'none' }}>
              <span style={{ fontFamily: mono, fontSize: 7.6, color: MUTED }}>
                {tr(locale, '逐 token loss', 'per-token loss')}
              </span>
              <Spark2
                a={c?.sample.original_losses ?? []}
                b={c?.sample.shuffled_losses ?? []}
                colorA={WARM}
                colorB={VIOLET}
              />
            </div>
          </div>
        </Band>

        {/* 4 · reading SOTA */}
        <Band active={step === 3}>
          <SectionHead
            tag="READ"
            color={VIOLET}
            sub={tr(locale, '分数 = 条件句', 'a score is a conditional')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 14, opacity: p4 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <RunBar run={greedy} label={tr(locale, '0-shot', '0-shot')} color={TEAL} width={120} />
              <RunBar run={few} label={tr(locale, '4-shot', '4-shot')} color={VIOLET} width={120} />
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text={`T=${cfg.temperature}`} color={MUTED} />
                <Chip text={`top_p=${cfg.top_p}`} color={MUTED} />
                <Chip text={`${cfg.n_items} items`} color={MUTED} />
                <Chip text={tr(locale, '解析：首个 A–D', 'parser: first A–D')} color={MUTED} />
              </div>
            </div>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                background: PANEL,
                border: `1px solid ${VIOLET}33`,
                borderRadius: 7,
                padding: '5px 9px',
              }}
            >
              {[
                [
                  tr(locale, '分数', 'score'),
                  `${k}/${n} = ${pct(greedy?.accuracy)} [${pct(greedy?.ci[0])}–${pct(greedy?.ci[1])}]`,
                ],
                [
                  tr(locale, 'prompt', 'prompt'),
                  `${tr(locale, '0-shot', '0-shot')} ${pct(greedy?.accuracy)} → 4-shot ${pct(few?.accuracy)}`,
                ],
                [
                  tr(locale, '采样', 'sampling'),
                  (['sample_1', 'sample_2', 'sample_3'] as RunKey[])
                    .map((key) => pct(runs[key]?.accuracy))
                    .join(' · '),
                ],
                [
                  tr(locale, '污染', 'contamination'),
                  `PPL ratio ${c?.mean_ratio ?? '—'}`,
                ],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', gap: 8, minWidth: 0 }}>
                  <span style={{ width: 64, flex: 'none', fontFamily: mono, fontSize: 7.6, color: VIOLET }}>
                    {label}
                  </span>
                  <span
                    style={{
                      fontFamily: mono,
                      fontSize: 7.8,
                      color: INK,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
              <span style={{ fontFamily: mono, fontSize: 7.2, color: MUTED }}>
                lm-evaluation-harness → 7.4 {tr(locale, '总图', 'map')}
              </span>
            </div>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
