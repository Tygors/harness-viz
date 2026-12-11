import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { POSITION } from '../../data/position';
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ghost = (p: number) => 0.3 + 0.7 * p;
const sci = (x: number) => {
  if (x === 0) return '0';
  if (Math.abs(x) < 1e-3) return x.toExponential(1);
  if (Math.abs(x) < 1) return x.toFixed(4);
  return x.toFixed(1);
};

const Q = POSITION.qwen;
const N = POSITION.nanogpt;
const F = POSITION.freqs;
const PH = POSITION.phasor;
const RC = POSITION.relative_curve;

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 10,
        letterSpacing: 0.2,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 4,
        padding: '1px 6px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Matrix({ values, color, label }: { values: number[][]; color: string; label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 30px)', gap: 3 }}>
        {values.flat().map((v, i) => (
          <span
            key={i}
            style={{
              width: 30,
              height: 26,
              display: 'grid',
              placeItems: 'center',
              fontFamily: mono,
              fontSize: 11,
              color: v ? BG : MUTED,
              background: v ? color : PANEL,
              opacity: v ? 0.3 + v * 0.32 : 1,
              borderRadius: 4,
            }}
          >
            {v}
          </span>
        ))}
      </div>
      <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>{label}</span>
    </div>
  );
}

export function PositionScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const narrow = width < 1200;
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 42));

  const pIndex = Math.min(PH.positions.length - 1, Math.max(0, Math.floor((frame - 190) / 9)));
  const fastAngle = PH.fast_angle[pIndex];
  const fastX = 80 + 56 * Math.cos(fastAngle);
  const fastY = 80 - 56 * Math.sin(fastAngle);
  const slowAngle = PH.slow_angle[pIndex];
  const slowX = 80 + 56 * Math.cos(slowAngle);
  const slowY = 80 - 56 * Math.sin(slowAngle);

  const card = (active: boolean, color: string) => ({
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 8,
    borderRadius: 12,
    border: `${active ? 2 : 1}px solid ${active ? color : LINE}`,
    background: active ? `${color}0E` : 'rgba(255,255,255,0.018)',
    padding: 12,
    opacity: active ? 1 : 0.78,
    minHeight: 0,
  });

  const head = (tag: string, sub: string, color: string, active: boolean) => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
      <span style={{ fontFamily: mono, fontSize: 14, letterSpacing: 0.8, color }}>{tag}</span>
      <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
      {active ? (
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <Chip text={tr(locale, '当前', 'active')} color={color} filled />
        </span>
      ) : null}
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 30,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>1.4</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, '位置编码', 'Positional encoding')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, flex: 'none' }}>
          {tr(locale, '顺序 → 注意力', 'order → attention')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE }} />

      {/* 1 · order-blind */}
      <div style={{ ...card(step === 0, ACCENT), flex: 'none', opacity: ghost(p1) * (step === 0 ? 1 : 0.8) }}>
        {head(
          tr(locale, '注意力对顺序不敏感', 'ATTENTION IS ORDER-BLIND'),
          'q · kᵀ',
          ACCENT,
          step === 0,
        )}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            {['A', 'B', 'C'].map((t) => (
              <span
                key={t}
                style={{
                  fontFamily: mono,
                  fontSize: 15,
                  padding: '3px 9px',
                  borderRadius: 6,
                  border: `1px solid ${ACCENT}66`,
                  background: `${ACCENT}12`,
                }}
              >
                {t}
              </span>
            ))}
            <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
            {['C', 'A', 'B'].map((t) => (
              <span
                key={t}
                style={{
                  fontFamily: mono,
                  fontSize: 15,
                  padding: '3px 9px',
                  borderRadius: 6,
                  border: `1px solid ${WARM}66`,
                  background: `${WARM}12`,
                  color: WARM,
                }}
              >
                {t}
              </span>
            ))}
          </div>
          <Matrix
            values={[
              [2, 1, 0],
              [1, 2, 1],
              [0, 1, 2],
            ]}
            color={ACCENT}
            label="S = q·kᵀ"
          />
          <span style={{ fontFamily: mono, fontSize: 16, color: MUTED }}>≡</span>
          <Matrix
            values={[
              [2, 0, 1],
              [0, 2, 1],
              [1, 1, 2],
            ]}
            color={WARM}
            label={tr(locale, 'P S Pᵀ · 同一组值', 'P S Pᵀ · same values')}
          />
          <span style={{ fontSize: 12.5, color: INK, maxWidth: 240, lineHeight: 1.4 }}>
            {tr(
              locale,
              '把 token 打乱，分数只是跟着换位置——模型看不出顺序。',
              'Shuffle the tokens and the same scores come back, just reordered. Order is invisible.',
            )}
          </span>
        </div>
      </div>

      {/* 2/3 · learned vs rope */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: narrow ? 'column' : 'row',
          gap: 10,
        }}
      >
        <div style={{ ...card(step === 1, TEAL), flex: 1, opacity: ghost(p2) * (step === 1 ? 1 : 0.8) }}>
          {head(tr(locale, '学习式 wpe', 'LEARNED wpe'), 'nanoGPT · absolute', TEAL, step === 1)}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div style={{ flex: 1.2, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ display: 'grid', gridTemplateColumns: `34px repeat(10, 1fr)`, gap: 2 }}>
                {Array.from({ length: 8 }).flatMap((_, pos) => {
                  const hot = pos === 3;
                  return [
                    <span
                      key={`p${pos}`}
                      style={{
                        fontFamily: mono,
                        fontSize: 9,
                        color: hot ? TEAL : MUTED,
                        display: 'grid',
                        placeItems: 'center',
                        height: 16,
                      }}
                    >
                      p{pos}
                    </span>,
                    ...Array.from({ length: 10 }).map((_, d) => {
                      const a = (Math.sin(pos * 1.7 + d * 0.9) + 1) / 2;
                      return (
                        <span
                          key={`c${pos}-${d}`}
                          style={{
                            height: 16,
                            borderRadius: 2,
                            background: TEAL,
                            opacity: (hot ? 0.32 : 0.08) + a * (hot ? 0.55 : 0.3),
                          }}
                        />
                      );
                    }),
                  ];
                })}
              </div>
              <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>
                {tr(locale, 'wpe 48 × 128（示意 8 × 10；数值是学出来的，不是公式）', 'wpe 48 × 128 (8 × 10 shown; values are learned, not a formula)')}
              </span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <span style={{ fontFamily: mono, fontSize: 12, color: TEAL }}>
                x_t = tok_emb(id_t) + wpe[t]
              </span>
              <span style={{ fontSize: 12.5, color: INK, lineHeight: 1.4 }}>
                {tr(
                  locale,
                  '每个位置一行，查表后相加；模型自己学出位置含义。',
                  'One row per position, looked up and added; the model learns what each position means.',
                )}
              </span>
              <span style={{ fontSize: 12, color: MUTED, lineHeight: 1.4 }}>
                {tr(
                  locale,
                  `简单、绝对；表只有 ${N.block_size} 行，超了就没有位置。`,
                  `Simple and absolute; the table has only ${N.block_size} rows, and then it stops.`,
                )}
              </span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto' }}>
                <Chip text={`block ${N.block_size}`} color={TEAL} />
                <Chip text={`d ${N.n_embd}`} color={TEAL} />
                <Chip text={tr(locale, '学习 · 绝对', 'learned · absolute')} color={TEAL} />
              </div>
            </div>
          </div>
        </div>

        <div style={{ ...card(step === 2, VIOLET), flex: 1, opacity: ghost(p3) * (step === 2 ? 1 : 0.8) }}>
          {head(
            tr(locale, 'RoPE 旋转', 'ROPE rotation'),
            `Qwen3.5-9B · ${Q.rotary_dim}/${Q.head_dim}`,
            VIOLET,
            step === 2,
          )}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
            <svg width={150} height={150} viewBox="0 0 160 160" style={{ flex: 'none' }}>
              <circle cx="80" cy="80" r="56" fill="none" stroke={LINE} />
              <line x1="24" y1="80" x2="136" y2="80" stroke={`${LINE}88`} />
              <line x1="80" y1="24" x2="80" y2="136" stroke={`${LINE}88`} />
              <line x1="80" y1="80" x2={fastX} y2={fastY} stroke={ACCENT} strokeWidth="2.5" />
              <circle cx={fastX} cy={fastY} r="4" fill={ACCENT} />
              <line x1="80" y1="80" x2={slowX} y2={slowY} stroke={WARM} strokeWidth="2.5" />
              <circle cx={slowX} cy={slowY} r="4" fill={WARM} />
              <text x="80" y="18" textAnchor="middle" fontFamily={mono} fontSize="10" fill={MUTED}>
                pos {pIndex}
              </text>
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <span style={{ fontFamily: mono, fontSize: 12, color: VIOLET }}>
                q_rot = R(p·ω) · q
              </span>
              <span style={{ fontFamily: mono, fontSize: 11, color: ACCENT }}>
                {tr(locale, 'pair 0：1 rad / token', 'pair 0: 1 rad / token')}
              </span>
              <span style={{ fontFamily: mono, fontSize: 11, color: WARM }}>
                {tr(locale, 'pair 31：1.65e-7 rad / token', 'pair 31: 1.65e-7 rad / token')}
              </span>
              <div style={{ display: 'flex', height: 8, borderRadius: 3, overflow: 'hidden', border: `1px solid ${LINE}` }}>
                <span style={{ width: '25%', background: VIOLET }} />
                <span style={{ flex: 1, background: `${MUTED}44` }} />
              </div>
              <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>
                {tr(locale, '64 维旋转 · 192 维直通', '64 dims rotate · 192 pass through')}
              </span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                <Chip text="head 256" color={VIOLET} />
                <Chip text="θ 1e7" color={VIOLET} />
                <Chip text="262K" color={VIOLET} />
                <Chip text="mRoPE 11/11/10" color={MUTED} />
                <Chip text={tr(locale, 'MiniMind 96d · 1e6', 'MiniMind 96d · 1e6')} color={MUTED} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 · relative */}
      <div style={{ ...card(step === 3, WARM), flex: 'none', opacity: ghost(p4) * (step === 3 ? 1 : 0.8) }}>
        {head(
          tr(locale, '相对位置 · 频率分层', 'RELATIVE POSITION · FREQUENCY BANDS'),
          'q_m · k_n = f(m − n)',
          WARM,
          step === 3,
        )}
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontFamily: mono }}>
            <div style={{ display: 'flex', gap: 8, fontSize: 9.5, color: MUTED, paddingBottom: 1 }}>
              <span style={{ width: 40 }}>pair</span>
              <span style={{ width: 76, textAlign: 'right' }}>inv_freq</span>
              <span style={{ width: 72, textAlign: 'right' }}>@1K</span>
              <span style={{ width: 76, textAlign: 'right' }}>@262K</span>
              <span style={{ width: 60, textAlign: 'right' }}>cos</span>
            </div>
            {F.pairs.map((pair, i) => {
              const hot = pair === 0 || pair === 31;
              return (
                <div key={pair} style={{ display: 'flex', gap: 8, fontSize: 10.5, color: hot ? INK : MUTED }}>
                  <span style={{ width: 40, color: hot ? WARM : MUTED }}>i{pair}</span>
                  <span style={{ width: 76, textAlign: 'right' }}>{sci(F.inv_freq[i])}</span>
                  <span style={{ width: 72, textAlign: 'right' }}>{sci(F.angle_at_1024[i])}</span>
                  <span style={{ width: 76, textAlign: 'right' }}>{sci(F.angle_at_max[i])}</span>
                  <span style={{ width: 60, textAlign: 'right', color: hot ? WARM : MUTED }}>
                    {F.cos_at_max[i].toFixed(3)}
                  </span>
                </div>
              );
            })}
          </div>
          <svg width={260} height={96} viewBox="0 0 260 96" style={{ flex: 'none' }}>
            <line x1="26" y1="48" x2="250" y2="48" stroke={LINE} />
            {RC.distances.map((d, i) => {
              const x = 26 + (i / (RC.distances.length - 1)) * 224;
              const yf = 48 - RC.fast_cos[i] * 34;
              return <circle key={d} cx={x} cy={yf} r="2.5" fill={ACCENT} />;
            })}
            <polyline
              points={RC.distances
                .map((d, i) => `${26 + (i / (RC.distances.length - 1)) * 224},${48 - RC.slow_cos[i] * 34}`)
                .join(' ')}
              fill="none"
              stroke={WARM}
              strokeWidth="2"
              opacity="0.85"
            />
            <polyline
              points={RC.distances
                .map((d, i) => `${26 + (i / (RC.distances.length - 1)) * 224},${48 - RC.fast_cos[i] * 34}`)
                .join(' ')}
              fill="none"
              stroke={ACCENT}
              strokeWidth="2"
            />
            <text x="26" y="92" fontFamily={mono} fontSize="9" fill={MUTED}>distance d →</text>
            <text x="250" y="16" textAnchor="end" fontFamily={mono} fontSize="9" fill={WARM}>slow i31 ≈ 1</text>
            <text x="250" y="30" textAnchor="end" fontFamily={mono} fontSize="9" fill={ACCENT}>fast i0</text>
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
            <span style={{ fontSize: 12.5, color: INK, lineHeight: 1.4 }}>
              {tr(
                locale,
                `最快的一对在 262K 内绕 ${Math.round(F.wraps_at_max[0]).toLocaleString('en-US')} 圈；最慢的一对几乎不动，cos≈${F.cos_at_max[4].toFixed(3)}。`,
                `The fastest pair wraps ${Math.round(F.wraps_at_max[0]).toLocaleString('en-US')}× across 262K; the slowest barely moves, cos≈${F.cos_at_max[4].toFixed(3)}.`,
              )}
            </span>
            <span style={{ fontSize: 11.5, color: MUTED, lineHeight: 1.4 }}>
              {tr(
                locale,
                '没有位置表；相对位移决定分数。纯文本 mRoPE 三轴同位置；Qwen3.5 的 8 层 full attention 用 RoPE，另 24 层是线性注意力。',
                'No position table; relative displacement sets the score. For text, mRoPE’s three axes collapse to one position; Qwen3.5 uses RoPE in 8 full-attention layers, and the other 24 are linear attention.',
              )}
            </span>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <Chip text="8 full-attn" color={WARM} />
              <Chip text="24 linear" color={MUTED} />
              <Chip text="262,144" color={WARM} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
