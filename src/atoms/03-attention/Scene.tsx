import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
import type { SceneProps } from '../types';
import nb from './notebook/notebook.json';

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

type Group = { text: string; start: number; end: number; weight: number };

type EnExample = {
  engine?: string;
  level?: string;
  text: string;
  tokens: string[];
  queryIndex: number;
  queryToken?: string;
  weights: number[];
  grouped?: Group[];
  numHeads: number;
  nLayer?: number;
};

type ZhExample = {
  engine?: string;
  text: string;
  tokens: string[];
  queryIndex: number;
  weights: number[];
  numHeads: number;
  layer?: number;
};

type Row = { text: string; weight: number; isQuery: boolean };

type Example = {
  key: 'en' | 'zh';
  label: string;
  engine: string;
  levelNote: string;
  barTitle: string;
  color: string;
  chips: string[];
  rows: Row[];
  chars?: string[];
  dim: number;
  seqLen: number;
  note: string;
};

const strip = (t: string) => t.replace(/^ /, '');
const prettyChar = (c: string) => (c === ' ' ? '␣' : c);

const en = nb.examples.en as unknown as EnExample;
const zh = nb.examples.zh as unknown as ZhExample;

const enGroups: Group[] =
  en.grouped ??
  en.tokens.map((t, i) => ({
    text: strip(t) || '␣',
    start: i,
    end: i + 1,
    weight: en.weights[i],
  }));

const isInGroup = (g: Group, q: number) => g.start <= q && q < g.end;

const buildExamples = (locale: Locale): Example[] => [
  {
    key: 'en',
    label: 'EN · English',
    engine: tr(locale, 'nanoGPT 字符级 · 从 0 训练', 'nanoGPT char-level · trained from scratch'),
    levelNote: tr(
      locale,
      `字符级 · ${en.tokens.length} 个字符 → 按词聚合成 ${enGroups.length} 个词`,
      `char-level · ${en.tokens.length} chars → grouped into ${enGroups.length} words`,
    ),
    barTitle: tr(
      locale,
      '注意力权重：query 看向每个词（字符权重已按词汇总）',
      'Attention weights: how the query looks at each word (char weights summed per word)',
    ),
    color: ACCENT,
    chips: enGroups.map((g) => g.text),
    rows: enGroups.map((g) => ({
      text: g.text,
      weight: g.weight,
      isQuery: isInGroup(g, en.queryIndex),
    })),
    chars: en.tokens.map(prettyChar),
    dim: 128,
    seqLen: en.tokens.length,
    note: tr(
      locale,
      `「${en.queryToken ?? en.tokens[en.queryIndex]}」的注意力（${en.nLayer ?? 2} 层 · ${en.numHeads} 头 · 最后一层跨头平均）：从 0 训练的真实 nanoGPT。`,
      `Attention for "${en.queryToken ?? en.tokens[en.queryIndex]}" (${en.nLayer ?? 2} layers · ${en.numHeads} heads · last-layer head average): a real nanoGPT trained from scratch.`,
    ),
  },
  {
    key: 'zh',
    label: '中 · 中文',
    engine: tr(locale, 'MiniMind pretrain_768 · 8 层 8 头', 'MiniMind pretrain_768 · 8 layers · 8 heads'),
    levelNote: tr(
      locale,
      `词/字级 · ${zh.tokens.length} 个 token`,
      `token-level · ${zh.tokens.length} tokens`,
    ),
    barTitle: tr(
      locale,
      '注意力权重：query 看向每个 token',
      'Attention weights: how the query looks at each token',
    ),
    color: WARM,
    chips: zh.tokens.map(strip),
    rows: zh.tokens.map((t, i) => ({
      text: strip(t),
      weight: zh.weights[i],
      isQuery: i === zh.queryIndex,
    })),
    dim: 768,
    seqLen: zh.tokens.length,
    note: tr(
      locale,
      `「${strip(zh.tokens[zh.queryIndex])}」的注意力（${zh.numHeads} 头 · 最后一层跨头平均）：新表示 = 按权重加权各 token 的 V。`,
      `Attention for "${strip(zh.tokens[zh.queryIndex])}" (${zh.numHeads} heads · last-layer head average): the new representation is a weighted sum of each token's V.`,
    ),
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function AttentionScene({ focus = 'all', locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const qkvIn = clamp01((frame - 70) / 24);
  const barsIn = clamp01((frame - 150) / 20);
  const outIn = clamp01((frame - 232) / 24);
  const examples = buildExamples(locale);
  const shown = focus === 'all' ? examples : examples.filter((ex) => ex.key === focus);

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 54,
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
            2.1
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, '注意力', 'Attention')}
          </span>
          {locale === 'zh' && (
            <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
              Attention
            </span>
          )}
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          Q·Kᵀ → softmax → V
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
        {shown.map((ex) => {
          const maxW = Math.max(...ex.rows.map((r) => r.weight));
          return (
            <div
              key={ex.key}
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
                boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
                border: `1px solid ${LINE}`,
                borderRadius: 12,
                padding: 20,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'baseline',
                  gap: 10,
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 13,
                    letterSpacing: 1,
                    color: ex.color,
                  }}
                >
                  {ex.label}
                </span>
                <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
                  {ex.engine}
                </span>
              </div>

              <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginBottom: 12 }}>
                {ex.levelNote}
              </div>

              <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginBottom: 10 }}>
                {tr(locale, 'tokens（加粗框 = 这个 query）', 'tokens (bold box = this query)')}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ex.chips.map((t, i) => {
                  const isQ = ex.rows[i]?.isQuery ?? false;
                  return (
                    <span
                      key={`${t}-${i}`}
                      style={{
                        fontFamily: mono,
                        fontSize: 20,
                        padding: '7px 12px',
                        borderRadius: 8,
                        background: isQ ? 'rgba(76,125,255,0.14)' : PANEL,
                        border: `1px solid ${isQ ? ex.color : LINE}`,
                        color: isQ ? ex.color : INK,
                        fontWeight: isQ ? 600 : 400,
                      }}
                    >
                      {t}
                    </span>
                  );
                })}
              </div>

              {ex.chars && focus === 'en' && (
                <div style={{ marginTop: 16 }}>
                  <div
                    style={{
                      fontSize: 12,
                      color: MUTED,
                      letterSpacing: 1,
                      marginBottom: 8,
                    }}
                  >
                    {tr(locale, '字符级 token（␣ = 空格）', 'character tokens (␣ = space)')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {ex.chars.map((c, i) => {
                      const q = i === en.queryIndex;
                      return (
                        <span
                          key={i}
                          style={{
                            fontFamily: mono,
                            fontSize: 14,
                            minWidth: 22,
                            textAlign: 'center',
                            padding: '4px 6px',
                            borderRadius: 5,
                            background: q ? 'rgba(76,125,255,0.14)' : '#0C1119',
                            border: `1px solid ${q ? ex.color : LINE}`,
                            color: q ? ex.color : MUTED,
                          }}
                        >
                          {c}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <div
                style={{
                  marginTop: 18,
                  opacity: qkvIn,
                  transform: `translateY(${(1 - qkvIn) * 6}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    color: MUTED,
                    letterSpacing: 1,
                    marginBottom: 8,
                  }}
                >
                  {tr(locale, '先变向量，再投影成 Q · K · V', 'Embed, then project into Q · K · V')}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Q', 'K', 'V'].map((name) => (
                    <div
                      key={name}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        borderRadius: 8,
                        border: `1px solid ${LINE}`,
                        background: '#0C1119',
                        padding: '8px 10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontFamily: mono, fontSize: 15, color: ex.color }}>
                          {name}
                        </span>
                        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
                          ({ex.seqLen}, {ex.dim})
                        </span>
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(8, 1fr)',
                          gap: 2,
                          marginTop: 7,
                        }}
                      >
                        {Array.from({ length: 8 }).map((_, i) => (
                          <span
                            key={i}
                            style={{
                              height: 5,
                              borderRadius: 2,
                              background: ex.color,
                              opacity: 0.2 + ((i * 7 + name.charCodeAt(0)) % 8) / 12,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    fontFamily: mono,
                    fontSize: 11,
                    color: MUTED,
                    marginTop: 7,
                  }}
                >
                  X ({ex.seqLen}, {ex.dim}) @ Wq / Wk / Wv →{' '}
                  {tr(locale, '三个投影', 'three projections')}
                </div>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: MUTED,
                  letterSpacing: 1,
                  margin: '22px 0 12px',
                  opacity: barsIn,
                }}
              >
                {ex.barTitle}
              </div>

              <div style={{ opacity: barsIn }}>
                {ex.rows.map((r, i) => {
                  const isMax = r.weight === maxW;
                  return (
                    <div
                      key={`${r.text}-${i}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 16,
                          width: 62,
                          color: isMax || r.isQuery ? ex.color : INK,
                        }}
                      >
                        {r.text}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: 14,
                          background: '#0C1119',
                          borderRadius: 7,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${(r.weight / maxW) * 100}%`,
                            background: isMax ? ex.color : '#2B3648',
                            borderRadius: 7,
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 13,
                          width: 44,
                          textAlign: 'right',
                          color: isMax ? ex.color : MUTED,
                        }}
                      >
                        {Math.round(r.weight * 100)}%
                      </span>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 16,
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: WARM,
                  opacity: outIn,
                }}
              >
                {ex.note}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
