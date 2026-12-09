import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

import { Backdrop } from '../../components/Backdrop';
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

type Example = {
  label: string;
  color: string;
  raw: string;
  tokens: string[];
  ids: string[];
  note: string;
};

const strip = (t: string) => t.replace(/^ /, '');

const EXAMPLES: Example[] = [
  {
    label: 'EN · English',
    color: ACCENT,
    raw: `"${nb.examples.en.text}"`,
    tokens: nb.examples.en.tokens.map(strip),
    ids: nb.examples.en.ids.map(String),
    note: `英文可能被拆成子词：${nb.examples.en.tokens.map(strip).join(' + ')}`,
  },
  {
    label: '中 · 中文',
    color: WARM,
    raw: `"${nb.examples.zh.text}"`,
    tokens: nb.examples.zh.tokens.map(strip),
    ids: nb.examples.zh.ids.map(String),
    note: `中文常按词/字切：${nb.examples.zh.tokens.map(strip).join(' / ')}`,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function TokenizationScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rawDim = interpolate(frame, [50, 64], [1, 0.55], CL);
  const captionIn = clamp01((frame - 60) / 20);
  const seqIn = clamp01((frame - 150) / 24);
  const idBase = 118;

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
            1.1
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>分词</span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Tokenization
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          text → tokens → ids
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
        {EXAMPLES.map((ex) => (
          <div
            key={ex.label}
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
              原始文本
            </div>
            <div
              style={{
                fontFamily: mono,
                fontSize: 22,
                lineHeight: 1.35,
                opacity: rawDim,
              }}
            >
              {ex.raw}
            </div>

            <div
              style={{
                fontSize: 12,
                color: MUTED,
                letterSpacing: 1,
                margin: '18px 0 10px',
                opacity: clamp01((frame - 46) / 14),
              }}
            >
              TOKENS
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {ex.tokens.map((t, i) => {
                const s = spring({
                  frame: frame - (52 + i * 9),
                  fps,
                  config: { damping: 16, stiffness: 120 },
                });
                const appear = clamp01(s);
                const idIn = clamp01((frame - (idBase + i * 10)) / 16);
                const on = frame >= idBase + i * 10;
                return (
                  <div
                    key={`${t}-${i}`}
                    style={{
                      transform: `translateY(${(1 - appear) * 14}px)`,
                      opacity: appear,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: mono,
                        fontSize: 20,
                        background: PANEL,
                        border: `1px solid ${on ? ex.color : LINE}`,
                        borderRadius: 8,
                        padding: '7px 12px',
                      }}
                    >
                      {t}
                    </div>
                    <div
                      style={{
                        marginTop: 5,
                        textAlign: 'center',
                        fontFamily: mono,
                        fontSize: 13,
                        color: ex.color,
                        opacity: idIn,
                      }}
                    >
                      {ex.ids[i]}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 14,
                fontSize: 13,
                color: WARM,
                opacity: captionIn,
                lineHeight: 1.5,
              }}
            >
              {ex.note}
            </div>

            <div style={{ marginTop: 'auto', opacity: seqIn }}>
              <div
                style={{
                  fontSize: 12,
                  color: MUTED,
                  letterSpacing: 1,
                  marginBottom: 8,
                }}
              >
                TOKEN IDS
              </div>
              <div style={{ fontFamily: mono, fontSize: 18, lineHeight: 1.5 }}>
                <span style={{ color: WARM }}>ids</span> = [{' '}
                {ex.ids.map((id, i) => (
                  <span key={id}>
                    <span style={{ color: ex.color }}>{id}</span>
                    {i < ex.ids.length - 1 ? ', ' : ''}
                  </span>
                ))}{' '}
                ]
              </div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
