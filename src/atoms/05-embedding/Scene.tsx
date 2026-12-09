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

type Pt = { name: string; x: number; y: number; kind: 'a' | 'b' };
type Example = {
  key: Locale;
  label: string;
  color: string;
  tokens: string[];
  pick: string;
  vec: number[];
  points: Pt[];
  sim: string;
  note: string;
};

const EXAMPLES: Example[] = [
  {
    key: 'en',
    label: 'EN · nanoGPT (char)',
    color: ACCENT,
    tokens: ['cat', 'dog', 'king', 'queen'],
    pick: 'cat',
    vec: [0.21, -0.4, 0.83, 0.12, 0.05],
    points: [
      { name: 'cat', x: 28, y: 70, kind: 'a' },
      { name: 'dog', x: 40, y: 80, kind: 'a' },
      { name: 'king', x: 72, y: 26, kind: 'b' },
      { name: 'queen', x: 82, y: 20, kind: 'b' },
    ],
    sim: 'cos(cat, dog) ≈ 0.86',
    note: 'nanoGPT embeds characters; words are a readable stand-in for the same geometry.',
  },
  {
    key: 'zh',
    label: '中 · MiniMind',
    color: WARM,
    tokens: ['猫', '狗', '王', '后'],
    pick: '猫',
    vec: [0.18, -0.35, 0.79, 0.1, 0.03],
    points: [
      { name: '猫', x: 28, y: 70, kind: 'a' },
      { name: '狗', x: 40, y: 80, kind: 'a' },
      { name: '王', x: 72, y: 26, kind: 'b' },
      { name: '后', x: 82, y: 20, kind: 'b' },
    ],
    sim: 'cos(猫, 狗) ≈ 0.84',
    note: '语义相近 → 向量靠近',
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function EmbeddingScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const vecIn = clamp01((frame - 80) / 20);
  const scatterIn = clamp01((frame - 170) / 20);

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
            1.3
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, '词嵌入', 'Embeddings')}
          </span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Embedding
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          id → vector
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
        {EXAMPLES.filter((e) => e.key === locale).map((ex) => (
          <div
            key={ex.key}
            style={{
              flex: 1,
              maxWidth: 980,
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
                fontFamily: mono,
                fontSize: 13,
                letterSpacing: 1,
                color: ex.color,
                marginBottom: 14,
              }}
            >
              {ex.label}
            </div>

            <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginBottom: 8 }}>
              {tr(locale, '词表：token → id', 'vocab: token → id')}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {ex.tokens.map((t) => {
                const isPick = t === ex.pick;
                return (
                  <span
                    key={t}
                    style={{
                      fontFamily: mono,
                      fontSize: 17,
                      padding: '5px 10px',
                      borderRadius: 7,
                      background: isPick ? 'rgba(76,125,255,0.14)' : PANEL,
                      border: `1px solid ${isPick ? ex.color : LINE}`,
                      color: isPick ? ex.color : INK,
                    }}
                  >
                    {t}
                  </span>
                );
              })}
            </div>

            <div
              style={{
                fontSize: 12,
                color: MUTED,
                letterSpacing: 1,
                margin: '20px 0 10px',
                opacity: vecIn,
              }}
            >
              {tr(locale, '查表：取出那一行向量', 'lookup: take that row')}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                opacity: vecIn,
              }}
            >
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 17,
                  padding: '5px 10px',
                  borderRadius: 7,
                  background: 'rgba(76,125,255,0.14)',
                  border: `1px solid ${ex.color}`,
                  color: ex.color,
                }}
              >
                {ex.pick}
              </span>
              <span style={{ color: MUTED }}>→</span>
              <span style={{ fontFamily: mono, fontSize: 17 }}>
                [{' '}
                {ex.vec.map((v, i) => (
                  <span key={i} style={{ color: v >= 0 ? ex.color : WARM }}>
                    {v.toFixed(2)}
                    {i < ex.vec.length - 1 ? ', ' : ''}
                  </span>
                ))}{' '}
                ]
              </span>
            </div>

            <div
              style={{
                fontSize: 12,
                color: MUTED,
                letterSpacing: 1,
                margin: '20px 0 10px',
                opacity: scatterIn,
              }}
            >
              {tr(locale, '语义空间（相近的聚在一起）', 'embedding space (similar tokens cluster)')}
            </div>
            <div
              style={{
                position: 'relative',
                height: 150,
                borderRadius: 10,
                border: `1px solid ${LINE}`,
                background: '#0C1119',
                opacity: scatterIn,
              }}
            >
              {ex.points.map((p) => (
                <div
                  key={p.name}
                  style={{
                    position: 'absolute',
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    transform: 'translate(-50%, -50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: p.kind === 'a' ? ex.color : '#7B8698',
                    }}
                  />
                  <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>
                    {p.name}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 'auto',
                fontSize: 14,
                lineHeight: 1.5,
                color: WARM,
                opacity: scatterIn,
              }}
            >
              {ex.sim} · {ex.note}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
