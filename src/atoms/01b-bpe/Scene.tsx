import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
import type { SceneProps } from '../types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const sans =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

const BG = '#0E1116';
const CARD = '#11161D';
const PANEL = '#141B25';
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';

type WordRow = { syms: string[]; freq: number };
type Round = {
  words: WordRow[];
  pairs: { label: string; count: number }[];
  winner?: string;
  vocab: string[];
  caption: string;
  stop?: boolean;
};

const EN_ROUNDS: Round[] = [
  {
    words: [
      { syms: ['a', 'b', 'a', 'b'], freq: 4 },
      { syms: ['a', 'b'], freq: 2 },
      { syms: ['b', 'a'], freq: 1 },
    ],
    pairs: [
      { label: 'a + b', count: 10 },
      { label: 'b + a', count: 5 },
    ],
    winner: 'a + b',
    vocab: ['a', 'b'],
    caption: 'After counting: a + b appears 10×, the highest → merge into "ab"',
  },
  {
    words: [
      { syms: ['ab', 'ab'], freq: 4 },
      { syms: ['ab'], freq: 2 },
      { syms: ['b', 'a'], freq: 1 },
    ],
    pairs: [
      { label: 'ab + ab', count: 4 },
      { label: 'b + a', count: 1 },
    ],
    winner: 'ab + ab',
    vocab: ['a', 'b', 'ab'],
    caption: 'With "ab" merged, count again: ab + ab appears 4× → merge into "abab"',
  },
  {
    words: [
      { syms: ['abab'], freq: 4 },
      { syms: ['ab'], freq: 2 },
      { syms: ['b', 'a'], freq: 1 },
    ],
    pairs: [{ label: 'b + a', count: 1 }],
    vocab: ['a', 'b', 'ab', 'abab'],
    caption: 'The top count is 1 < 2 → stop. Vocab: {a, b, ab, abab}',
    stop: true,
  },
];

const ZH_ROUNDS: Round[] = [
  {
    words: [
      { syms: ['人', '民', '人', '民'], freq: 4 },
      { syms: ['人', '民'], freq: 2 },
      { syms: ['民', '人'], freq: 1 },
    ],
    pairs: [
      { label: '人 + 民', count: 10 },
      { label: '民 + 人', count: 5 },
    ],
    winner: '人 + 民',
    vocab: ['人', '民'],
    caption: '统计后：人 + 民 出现 10 次，最高 → 合并成「人民」',
  },
  {
    words: [
      { syms: ['人民', '人民'], freq: 4 },
      { syms: ['人民'], freq: 2 },
      { syms: ['民', '人'], freq: 1 },
    ],
    pairs: [
      { label: '人民 + 人民', count: 4 },
      { label: '民 + 人', count: 1 },
    ],
    winner: '人民 + 人民',
    vocab: ['人', '民', '人民'],
    caption: '合并出「人民」后再统计：人民 + 人民 出现 4 次 → 合并成「人民人民」',
  },
  {
    words: [
      { syms: ['人民人民'], freq: 4 },
      { syms: ['人民'], freq: 2 },
      { syms: ['民', '人'], freq: 1 },
    ],
    pairs: [{ label: '民 + 人', count: 1 }],
    vocab: ['人', '民', '人民', '人民人民'],
    caption: '最高频只剩 1 次 < 2 → 停止。词表：{人, 民, 人民, 人民人民}',
    stop: true,
  },
];

const COLUMNS: Record<Locale, { label: string; color: string; rounds: Round[] }> = {
  en: { label: 'EN · English', color: ACCENT, rounds: EN_ROUNDS },
  zh: { label: '中 · 中文', color: WARM, rounds: ZH_ROUNDS },
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function BpeColumn({
  label,
  color,
  rounds,
  idx,
  tableIn,
  locale,
}: {
  label: string;
  color: string;
  rounds: Round[];
  idx: number;
  tableIn: number;
  locale: Locale;
}) {
  const round = rounds[idx];
  const maxCount = Math.max(...round.pairs.map((p) => p.count), 1);
  const lastVocab = round.vocab.length - 1;

  return (
    <div
      style={{
        flex: 1,
        maxWidth: 1100,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
        boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
        border: `1px solid ${LINE}`,
        borderRadius: 12,
        padding: 16,
      }}
    >
      <div
        style={{
          fontFamily: mono,
          fontSize: 13,
          letterSpacing: 1,
          color,
          marginBottom: 12,
        }}
      >
        {label}
      </div>

      <div style={{ fontSize: 11, color: MUTED, letterSpacing: 1, marginBottom: 8 }}>
        {tr(locale, '语料 word × freq', 'corpus · word × freq')}
      </div>

      {round.words.map((w, i) => (
        <div
          key={i}
          style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
        >
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {w.syms.map((s, j) => (
              <span
                key={j}
                style={{
                  fontFamily: mono,
                  fontSize: 14,
                  background: PANEL,
                  border: `1px solid ${LINE}`,
                  borderRadius: 6,
                  padding: '3px 7px',
                  color: s.length > 1 ? color : INK,
                }}
              >
                {s}
              </span>
            ))}
          </div>
          <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>
            × {w.freq}
          </span>
        </div>
      ))}

      <div style={{ opacity: tableIn, marginTop: 12 }}>
        <div
          style={{ fontSize: 11, color: MUTED, letterSpacing: 1, marginBottom: 8 }}
        >
          {tr(locale, '相邻 pair 频次 → 取最高', 'adjacent pair counts → pick max')}
        </div>

        {round.pairs.map((p) => {
          const isWin = p.label === round.winner;
          return (
            <div
              key={p.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 13,
                  width: 96,
                  color: isWin ? WARM : INK,
                }}
              >
                {p.label}
              </span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    height: 10,
                    borderRadius: 5,
                    background: isWin ? color : '#2B3648',
                    width: `${(p.count / maxCount) * 100}%`,
                    minWidth: 5,
                  }}
                />
              </div>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 13,
                  color: isWin ? color : MUTED,
                }}
              >
                {p.count}
              </span>
            </div>
          );
        })}

        {round.stop && (
          <div style={{ marginTop: 6, fontSize: 13, color: WARM }}>
            {tr(locale, '最高频 < 2 → 停止合并', 'top count < 2 → stop merging')}
          </div>
        )}
      </div>

      <div style={{ marginTop: 'auto' }}>
        <div
          style={{ fontSize: 11, color: MUTED, letterSpacing: 1, marginBottom: 8 }}
        >
          {tr(locale, '词表 vocab', 'vocab')}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {round.vocab.map((v, i) => {
            const isNew = idx > 0 && i === lastVocab;
            return (
              <span
                key={v}
                style={{
                  fontFamily: mono,
                  fontSize: 14,
                  background: isNew ? 'rgba(242,184,75,0.15)' : PANEL,
                  border: `1px solid ${isNew ? WARM : LINE}`,
                  color: isNew ? WARM : INK,
                  borderRadius: 6,
                  padding: '4px 9px',
                }}
              >
                {v}
              </span>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 12,
            lineHeight: 1.5,
            color: round.stop ? WARM : MUTED,
            opacity: tableIn,
          }}
        >
          {round.caption}
        </div>
      </div>
    </div>
  );
}

export function BpeScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const idx = frame < 70 ? 0 : frame < 170 ? 1 : 2;
  const tableIn = clamp01((frame - 40) / 20);
  const column = COLUMNS[locale];

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 50,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span
            style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}
          >
            1.2
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, 'BPE 合并', 'BPE merges')}
          </span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Byte-Pair Encoding
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          count → merge → repeat
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 22,
          flex: 1,
          minHeight: 0,
        }}
      >
        <BpeColumn
          label={column.label}
          color={column.color}
          rounds={column.rounds}
          idx={idx}
          tableIn={tableIn}
          locale={locale}
        />
      </div>
    </AbsoluteFill>
  );
}
