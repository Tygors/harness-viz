import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { tr } from '../../i18n/ui';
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 14) => clamp01((frame - start) / dur);
/** 未到达的阶段保留淡淡轮廓，让整块结构始终可读 */
const dim = (frame: number, start: number, dur = 14) =>
  0.18 + 0.82 * reveal(frame, start, dur);

function DimChip({
  label,
  text,
  color,
}: {
  label: string;
  text: string;
  color: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 8,
        padding: '6px 10px',
        borderRadius: 8,
        background: PANEL,
        border: `1px solid ${LINE}`,
      }}
    >
      <span style={{ fontFamily: mono, fontSize: 11, color, letterSpacing: 0.6 }}>{label}</span>
      <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>{text}</span>
    </div>
  );
}

function Node({
  opacity,
  amber = false,
  children,
  sub,
}: {
  opacity: number;
  amber?: boolean;
  children: ReactNode;
  sub?: string;
}) {
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${(1 - opacity) * 6}px)`,
        minWidth: 285,
        padding: '10px 18px',
        borderRadius: 10,
        background: amber ? 'rgba(242,184,75,0.08)' : 'rgba(76,125,255,0.07)',
        border: `1px solid ${amber ? 'rgba(242,184,75,0.5)' : 'rgba(76,125,255,0.45)'}`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>{children}</div>
      {sub && (
        <div style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 12, color: MUTED }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function Conn({ opacity, amber = false }: { opacity: number; amber?: boolean }) {
  return (
    <div
      style={{
        width: 2,
        height: 15,
        opacity,
        background: amber
          ? `repeating-linear-gradient(${WARM} 0 4px, transparent 4px 8px)`
          : LINE,
      }}
    />
  );
}

function Head({ index, opacity }: { index: number; opacity: number }) {
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${(1 - opacity) * 8}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 9px)',
          gap: 2,
          padding: 6,
          borderRadius: 7,
          background: '#0C1119',
          border: `1px solid ${LINE}`,
        }}
      >
        {Array.from({ length: 16 }).map((_, k) => {
          const r = Math.floor(k / 4);
          const c = k % 4;
          const on = c <= r;
          return (
            <div
              key={k}
              style={{
                width: 9,
                height: 6,
                borderRadius: 2,
                background: on ? ACCENT : '#1A2330',
                opacity: on ? 0.35 + 0.6 * opacity : 0.5,
              }}
            />
          );
        })}
      </div>
      <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>h{index + 1}</span>
    </div>
  );
}

export function TransformerBlockScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const engine =
    locale === 'en'
      ? {
          label: 'EN · nanoGPT',
          dims: 'd=128 · 4 heads · FFN×4 · 2 layers',
          heads: 4,
          headDim: 32,
          layers: 2,
          color: ACCENT,
        }
      : {
          label: '中 · MiniMind',
          dims: 'd=768 · 8 heads · 8 layers',
          heads: 8,
          headDim: 96,
          layers: 8,
          color: WARM,
        };

  const inputIn = dim(frame, 0);
  const ln1In = dim(frame, 42);
  const mhaIn = dim(frame, 90);
  const concatIn = reveal(frame, 128, 12);
  const res1In = dim(frame, 145);
  const ln2In = dim(frame, 192);
  const ffnIn = dim(frame, 212);
  const res2In = dim(frame, 243);
  const outIn = dim(frame, 254);
  const stackIn = reveal(frame, 270, 12);

  const caption =
    frame < 90
      ? tr(locale, '输入：每个 token 一个 d 维向量（T 个 token）', 'Input: one d-dim vector per token (T tokens)')
      : frame < 190
        ? tr(locale, '子层 1：LayerNorm → 多头注意力 → 拼接过 W_O → 残差加回', 'Sublayer 1: LayerNorm → multi-head attention → concat → W_O → add residual')
        : frame < 265
          ? tr(locale, '子层 2：LayerNorm → FFN 升维再降维 → 第二次残差', 'Sublayer 2: LayerNorm → FFN expand then project → second residual')
          : tr(
              locale,
              `输入输出同形状 (T, d)：可以一层层堆起来（本引擎 ${engine.layers} 层）`,
              `Same (T, d) in and out — stack N blocks (this engine: ${engine.layers} layers)`,
            );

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
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>
            2.2
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, '结构块', 'Transformer block')}
          </span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>Transformer Block</span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          LN → MHA → ⊕ → LN → FFN → ⊕
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          gap: 20,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 20,
        }}
      >
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <DimChip label={engine.label} text={engine.dims} color={engine.color} />
            <div
              style={{
                marginLeft: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: mono,
                fontSize: 11,
                color: MUTED,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 7, borderRadius: 2, background: ACCENT }} />
                {tr(locale, '主路径', 'main path')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 7, borderRadius: 2, background: WARM }} />
                {tr(locale, '残差', 'residual')}
              </span>
              <span style={{ color: LINE }}>|</span>
              <span>{tr(locale, 'pre-norm · (T, d) 不变', 'pre-norm · (T, d) unchanged')}</span>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0,
            }}
          >
            <Node opacity={inputIn} sub={tr(locale, 'T = 序列长度', 'T = sequence length')}>
              <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT }}>x</span>
              <span style={{ fontFamily: mono, fontSize: 16 }}>(T, d)</span>
              <span style={{ fontSize: 14, color: MUTED }}>
                {tr(locale, '每个 token 一个向量', 'one vector per token')}
              </span>
            </Node>

            <Conn opacity={ln1In} />

            <Node opacity={ln1In} sub={tr(locale, '先归一化，稳定数值', 'normalize first for stability')}>
              <span style={{ fontSize: 18, fontWeight: 600 }}>LayerNorm₁</span>
            </Node>

            <Conn opacity={mhaIn} />

            <div style={{ opacity: mhaIn, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 13, color: MUTED, letterSpacing: 0.6, textAlign: 'center' }}>
                {tr(
                  locale,
                  `多头注意力（${engine.heads} 头 · 每头 ${engine.headDim} 维）`,
                  `Multi-head attention (${engine.heads} heads × ${engine.headDim} dims)`,
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ display: 'flex', gap: engine.heads > 4 ? 6 : 10 }}>
                  {Array.from({ length: engine.heads }, (_, i) => (
                    <Head key={i} index={i} opacity={0.2 + 0.8 * reveal(frame, 95 + i * 8)} />
                  ))}
                </div>
                <div
                  style={{
                    opacity: concatIn,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: mono,
                    fontSize: 11,
                    color: MUTED,
                  }}
                >
                  <span style={{ color: ACCENT }}>→</span>
                  concat → W_O
                </div>
              </div>
            </div>

            <Conn opacity={res1In} amber />

            <Node opacity={res1In} amber sub={tr(locale, '直连，不改形状', 'identity path, same shape')}>
              <span style={{ fontFamily: mono, fontSize: 19, color: WARM }}>⊕</span>
              <span style={{ fontSize: 15 }}>
                {tr(locale, '残差：＋ 原来的 x', 'residual: + the original x')}
              </span>
            </Node>

            <Conn opacity={ln2In} />

            <Node opacity={ln2In} sub={tr(locale, '再归一化一次', 'normalize again')}>
              <span style={{ fontSize: 18, fontWeight: 600 }}>LayerNorm₂</span>
            </Node>

            <Conn opacity={ffnIn} />

            <div
              style={{
                opacity: ffnIn,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 16px',
                borderRadius: 10,
                background: 'rgba(76,125,255,0.07)',
                border: `1px solid rgba(76,125,255,0.45)`,
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 600 }}>FFN</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: mono,
                  fontSize: 12,
                  color: MUTED,
                }}
              >
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 54,
                    height: 26,
                    border: `1px solid ${LINE}`,
                    borderRadius: 5,
                    background: '#0C1119',
                  }}
                >
                  d
                </span>
                <span>↑</span>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 54,
                    height: 52,
                    border: `1px solid ${ACCENT}`,
                    borderRadius: 5,
                    background: 'rgba(76,125,255,0.16)',
                    color: ACCENT,
                  }}
                >
                  4d
                </span>
                <span>↓</span>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 54,
                    height: 26,
                    border: `1px solid ${LINE}`,
                    borderRadius: 5,
                    background: '#0C1119',
                  }}
                >
                  d
                </span>
              </div>
              <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>GELU</span>
            </div>

            <Conn opacity={res2In} amber />

            <Node opacity={res2In} amber sub={tr(locale, '第二次残差', 'second residual')}>
              <span style={{ fontFamily: mono, fontSize: 19, color: WARM }}>⊕</span>
              <span style={{ fontSize: 15 }}>
                {tr(locale, '残差：＋ 子层 1 的输出', 'residual: + sublayer 1 output')}
              </span>
            </Node>

            <Conn opacity={outIn} />

            <div style={{ position: 'relative', marginTop: 2 }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: 'translate(10px, 10px)',
                  border: `1px solid ${LINE}`,
                  borderRadius: 10,
                  opacity: stackIn * 0.45,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: 'translate(5px, 5px)',
                  border: `1px solid ${LINE}`,
                  borderRadius: 10,
                  opacity: stackIn * 0.7,
                }}
              />
              <Node opacity={outIn} sub={tr(locale, '= 下一层的输入', '= input of the next block')}>
                <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT }}>x′</span>
                <span style={{ fontFamily: mono, fontSize: 16 }}>(T, d)</span>
                <span style={{ fontSize: 14, color: MUTED }}>
                  {tr(locale, '形状不变', 'shape unchanged')}
                </span>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 12,
                    color: ACCENT,
                    opacity: stackIn,
                    border: `1px solid ${ACCENT}`,
                    borderRadius: 999,
                    padding: '2px 8px',
                  }}
                >
                  ×N
                </span>
              </Node>
            </div>
          </div>

          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: `1px solid ${LINE}`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 15,
              color: '#C9D2E0',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: frame >= 265 ? ACCENT : frame >= 190 ? WARM : INK,
                flex: 'none',
              }}
            />
            {caption}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
