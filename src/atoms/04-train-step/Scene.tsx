import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';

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
  x: string[];
  y: string[];
  losses: number[];
  note: string;
};

const EXAMPLES: Example[] = [
  {
    label: 'EN · English',
    color: ACCENT,
    x: ['The', 'cat', 'sat'],
    y: ['cat', 'sat', 'on'],
    losses: [3.9, 3.1, 2.4, 1.9],
    note: 'loss 一路下降：模型把下一个 token 预测得更准',
  },
  {
    label: '中 · 中文',
    color: WARM,
    x: ['猫', '坐', '在'],
    y: ['坐', '在', '垫子'],
    losses: [3.8, 3.0, 2.3, 1.8],
    note: 'loss 一路下降：模型把下一个 token 预测得更准',
  },
];

export function TrainStepScene() {
  const frame = useCurrentFrame();
  const idx = frame < 70 ? 0 : frame < 150 ? 1 : frame < 230 ? 2 : 3;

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
            3.5
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>训练一步</span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            dense training
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          forward → loss → backward → step
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
        {EXAMPLES.map((ex) => {
          const max = Math.max(...ex.losses);
          const min = Math.min(...ex.losses);
          const W = 360;
          const H = 96;
          const pad = 10;
          const pts = ex.losses.slice(0, idx + 1).map((l, i) => {
            const px = pad + (i / (ex.losses.length - 1)) * (W - 2 * pad);
            const norm = (l - min) / (max - min || 1);
            const py = pad + (1 - norm) * (H - 2 * pad);
            return [px, py] as const;
          });
          const polyline = pts.map((p) => `${p[0]},${p[1]}`).join(' ');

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

              <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginBottom: 8 }}>
                batch：x 与右移一位的 y
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: mono, fontSize: 12, color: MUTED, width: 16 }}>
                  x
                </span>
                {ex.x.map((t) => (
                  <span
                    key={`x-${t}`}
                    style={{
                      fontFamily: mono,
                      fontSize: 18,
                      padding: '5px 10px',
                      borderRadius: 7,
                      background: PANEL,
                      border: `1px solid ${LINE}`,
                      color: INK,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginTop: 8,
                }}
              >
                <span style={{ fontFamily: mono, fontSize: 12, color: MUTED, width: 16 }}>
                  y
                </span>
                {ex.y.map((t) => (
                  <span
                    key={`y-${t}`}
                    style={{
                      fontFamily: mono,
                      fontSize: 18,
                      padding: '5px 10px',
                      borderRadius: 7,
                      background: 'rgba(76,125,255,0.10)',
                      border: `1px solid ${ex.color}`,
                      color: ex.color,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 12,
                  margin: '22px 0 6px',
                }}
              >
                <span style={{ fontSize: 12, color: MUTED, letterSpacing: 1 }}>
                  交叉熵 loss
                </span>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 40,
                    fontWeight: 600,
                    color: ex.color,
                  }}
                >
                  {ex.losses[idx].toFixed(2)}
                </span>
                <span style={{ fontFamily: mono, fontSize: 13, color: MUTED }}>
                  step {idx}/3
                </span>
              </div>

              <svg width={W} height={H} style={{ maxWidth: '100%' }}>
                <line
                  x1={pad}
                  y1={H - pad}
                  x2={W - pad}
                  y2={H - pad}
                  stroke={LINE}
                  strokeWidth={1}
                />
                <polyline
                  points={polyline}
                  fill="none"
                  stroke={ex.color}
                  strokeWidth={2.5}
                />
                {pts.map((p, k) => (
                  <circle
                    key={k}
                    cx={p[0]}
                    cy={p[1]}
                    r={4}
                    fill={k === pts.length - 1 ? ex.color : INK}
                  />
                ))}
              </svg>

              <div
                style={{
                  marginTop: 'auto',
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: WARM,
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
