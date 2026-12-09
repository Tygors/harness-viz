import { AbsoluteFill, useCurrentFrame } from 'remotion';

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
  tokens: string[];
  queryIndex: number;
  weights: number[];
  note: string;
};

const strip = (t: string) => t.replace(/^ /, '');

const fromNb = (
  label: string,
  color: string,
  ex: { tokens: string[]; queryIndex: number; weights: number[] },
): Example => {
  const tokens = ex.tokens.map(strip);
  return {
    label,
    color,
    tokens,
    queryIndex: ex.queryIndex,
    weights: ex.weights,
    note: `「${tokens[ex.queryIndex]}」的注意力（真实 MiniMind，最后一层跨头平均）：新表示 = 按权重加权各 token 的 V`,
  };
};

const EXAMPLES: Example[] = [
  fromNb('EN · English', ACCENT, nb.examples.en),
  fromNb('中 · 中文', WARM, nb.examples.zh),
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function AttentionScene() {
  const frame = useCurrentFrame();
  const barsIn = clamp01((frame - 150) / 20);
  const outIn = clamp01((frame - 232) / 24);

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
          <span style={{ fontSize: 26, fontWeight: 600 }}>注意力</span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Attention
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          Q·Kᵀ → softmax → V
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
        {EXAMPLES.map((ex) => {
          const maxW = Math.max(...ex.weights);
          return (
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

              <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginBottom: 10 }}>
                tokens（加粗框 = 这个 query）
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ex.tokens.map((t, i) => {
                  const isQ = i === ex.queryIndex;
                  return (
                    <span
                      key={t}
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

              <div
                style={{
                  fontSize: 12,
                  color: MUTED,
                  letterSpacing: 1,
                  margin: '24px 0 12px',
                  opacity: barsIn,
                }}
              >
                注意力权重：query 看向每个 token
              </div>

              <div style={{ opacity: barsIn }}>
                {ex.tokens.map((t, i) => {
                  const w = ex.weights[i];
                  const isMax = w === maxW;
                  return (
                    <div
                      key={t}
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
                          color: isMax ? ex.color : INK,
                        }}
                      >
                        {t}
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
                            width: `${(w / maxW) * 100}%`,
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
                        {Math.round(w * 100)}%
                      </span>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 'auto',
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
