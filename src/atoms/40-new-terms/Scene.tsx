import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import moeData from '../../data/moe.json';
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
const ROSE = '#F27A7A';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ghost = (p: number) => 0.35 + 0.65 * p;

const moe = moeData.models.find((m) => m.id === 'Qwen3.5-35B-A3B') as
  | { experts_stored: number; active: number; mem_bf16_gb: number }
  | undefined;
const stored = ((moe?.experts_stored ?? 0) / 1e9).toFixed(2);
const active = ((moe?.active ?? 0) / 1e9).toFixed(2);
const mem = (moe?.mem_bf16_gb ?? 0).toFixed(1);

function Chip({ text, color }: { text: string; color: string }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 10,
        color,
        border: `1px solid ${color}55`,
        background: `${color}10`,
        borderRadius: 4,
        padding: '1px 6px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Card({
  title,
  sub,
  color,
  active,
  children,
  style,
}: {
  title: string;
  sub: string;
  color: string;
  active: boolean;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        borderRadius: 12,
        border: `${active ? 2 : 1}px solid ${active ? color : LINE}`,
        background: active ? `${color}0C` : 'rgba(255,255,255,0.018)',
        padding: 12,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
        <span style={{ fontFamily: mono, fontSize: 14, letterSpacing: 0.8, color }}>{title}</span>
        <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
      </div>
      {children}
    </div>
  );
}

function Row({
  n,
  label,
  body,
  color,
  hint,
}: {
  n: number;
  label: string;
  body: string;
  color: string;
  hint?: boolean;
}) {
  return (
    <div style={{ display: 'flex', gap: 8, minWidth: 0, alignItems: 'flex-start' }}>
      <span
        style={{
          flex: 'none',
          width: 20,
          height: 20,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 10,
          border: `1px solid ${color}66`,
          fontFamily: mono,
          fontSize: 10,
          color,
        }}
      >
        {n}
      </span>
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 0.6, color }}>{label}</span>
        <span style={{ fontSize: 12, color: hint ? MUTED : INK, lineHeight: 1.35 }}>{body}</span>
      </div>
    </div>
  );
}

export function NewTermsScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 42));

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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>7.3</span>
          <span style={{ fontSize: 22, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '记新词的方法', 'How to remember new terms')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {tr(locale, '五格卡片 · 一个真实例子', 'five slots · one real example')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE }} />

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10 }}>
          {/* template */}
          <Card
            title={tr(locale, '卡片模板', 'CARD TEMPLATE')}
            sub={tr(locale, '一张卡只写五格', 'five slots, no more')}
            color={ACCENT}
            active={step === 0}
            style={{ flex: 0.92, opacity: ghost(p1) * (step === 0 ? 1 : 0.78) }}
          >
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 9, justifyContent: 'center' }}>
              <Row n={1} label={tr(locale, '定义', 'DEFINITION')} color={ACCENT} hint body={tr(locale, '一句话；不用缩写，先说出它是什么。', 'One sentence; no acronyms — first say what it is.')} />
              <Row n={2} label={tr(locale, '机制', 'MECHANISM')} color={TEAL} hint body={tr(locale, '输入 → 变换 → 输出；它到底怎么工作。', 'Input → transform → output; how it actually works.')} />
              <Row n={3} label={tr(locale, '位置', 'WHERE IT SITS')} color={VIOLET} hint body={tr(locale, '在栈的哪一层，和谁相邻。', 'Which layer of the stack, and what it sits next to.')} />
              <Row n={4} label={tr(locale, '例子', 'ONE REAL EXAMPLE')} color={WARM} hint body={tr(locale, '一个真实模型 / 论文 / 仓库的数字。', 'A number from a real model / paper / repo.')} />
              <Row n={5} label={tr(locale, '失败模式', 'FAILURE MODE')} color={ROSE} hint body={tr(locale, '什么时候坏，边界在哪。', 'When it breaks, and where the boundary is.')} />
            </div>
            <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '写不出来 = 还没懂', 'cannot write it = not yet known')}
            </span>
          </Card>

          {/* MoE */}
          <Card
            title="MoE"
            sub="Qwen3.5-35B-A3B · 3.8"
            color={TEAL}
            active={step === 1}
            style={{ flex: 1.04, opacity: ghost(p2) * (step === 1 ? 1 : 0.78) }}
          >
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
              <Row n={1} label={tr(locale, '定义', 'DEFINITION')} color={TEAL} body={tr(locale, '每个 token 只走少数专家，而不是全部权重。', 'Each token goes through only a few experts, not all weights.')} />
              <Row n={2} label={tr(locale, '机制', 'MECHANISM')} color={TEAL} body={tr(locale, 'router 在 256 个专家里选 top-8 + shared expert。', 'Router picks top-8 of 256 experts, plus a shared expert.')} />
              <Row n={3} label={tr(locale, '位置', 'WHERE IT SITS')} color={TEAL} body={tr(locale, 'FFN / 规模与算力（3.7–3.8）。', 'FFN / scale & compute (3.7–3.8).')} />
              <Row n={4} label={tr(locale, '例子', 'ONE REAL EXAMPLE')} color={TEAL} body={tr(locale, `存 ${stored}B 专家，激活 ${active}B/token；bf16 ${mem} GB。`, `Stores ${stored}B expert params, activates ${active}B/token; bf16 ${mem} GB.`)} />
              <Row n={5} label={tr(locale, '失败模式', 'FAILURE MODE')} color={ROSE} body={tr(locale, '负载不均、路由坍塌；存储 ≠ 计算。', 'Load imbalance, routing collapse; storage ≠ compute.')} />
            </div>
          </Card>

          {/* RoPE */}
          <Card
            title="RoPE"
            sub="Qwen3.5-9B · 1.4"
            color={VIOLET}
            active={step === 2}
            style={{ flex: 1.04, opacity: ghost(p3) * (step === 2 ? 1 : 0.78) }}
          >
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
              <Row n={1} label={tr(locale, '定义', 'DEFINITION')} color={VIOLET} body={tr(locale, '按位置旋转 Q/K，让分数依赖相对位移。', 'Rotate Q/K by position so scores depend on relative displacement.')} />
              <Row n={2} label={tr(locale, '机制', 'MECHANISM')} color={VIOLET} body={tr(locale, '旋转 64/256 维，θ 1e7；不是学出来的表。', 'Rotate 64 of 256 dims with theta 1e7; not a learned table.')} />
              <Row n={3} label={tr(locale, '位置', 'WHERE IT SITS')} color={VIOLET} body={tr(locale, '注意力（1.4 / 2.1）；8 层 full attention。', 'Attention (1.4 / 2.1); 8 full-attention layers.')} />
              <Row n={4} label={tr(locale, '例子', 'ONE REAL EXAMPLE')} color={VIOLET} body={tr(locale, `${POSITION.qwen.max_position_embeddings.toLocaleString('en-US')} 位置；最快一对绕 ${Math.round(POSITION.freqs.wraps_at_max[0]).toLocaleString('en-US')}×；最慢 cos≈${POSITION.freqs.cos_at_max[4].toFixed(3)}。`, `${POSITION.qwen.max_position_embeddings.toLocaleString('en-US')} positions; fastest pair wraps ${Math.round(POSITION.freqs.wraps_at_max[0]).toLocaleString('en-US')}×; slowest cos≈${POSITION.freqs.cos_at_max[4].toFixed(3)}.`)} />
              <Row n={5} label={tr(locale, '失败模式', 'FAILURE MODE')} color={ROSE} body={tr(locale, '长度外推、部分旋转；不保证位置外推。', 'Length extrapolation, partial rotation; no guarantee beyond the window.')} />
            </div>
          </Card>
        </div>

        {/* maintain */}
        <Card
          title={tr(locale, '维护', 'MAINTAIN')}
          sub={tr(locale, '卡片会过期', 'cards go stale')}
          color={WARM}
          active={step === 3}
          style={{ flex: 0.66, opacity: ghost(p4) * (step === 3 ? 1 : 0.8) }}
        >
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 14 }}>
            <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {[
                  tr(locale, '读主源', 'primary source'),
                  tr(locale, '自己的话', 'own words'),
                  tr(locale, '教回去', 'teach-back'),
                  tr(locale, '间隔复习', 'spaced review'),
                  tr(locale, '定义漂移时更新', 'update on drift'),
                ].map((s, i) => (
                  <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Chip text={s} color={WARM} />
                    {i < 4 ? <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>→</span> : null}
                  </span>
                ))}
              </div>
              <span style={{ fontSize: 12, color: INK, lineHeight: 1.35 }}>
                {tr(
                  locale,
                  '术语会变形：同一个词在不同论文里可能指不同东西。卡片要写“在哪个语境下成立”，并保留主源链接。',
                  'Terms drift: the same word can mean different things in different papers. Record the context where the card holds, and keep the primary-source link.',
                )}
              </span>
              <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED }}>
                {tr(locale, '一张卡一个把手；不是收藏夹。', 'one card, one handle; not a bookmark folder.')}
              </span>
            </div>

            <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 5 }}>
              {[
                ['MODEL', 'RoPE'],
                ['TRAIN', 'MoE'],
                ['SERVE', tr(locale, '上下文', 'context')],
                ['HARNESS', 'tools'],
                ['WORLD', tr(locale, '评测', 'eval')],
              ].map(([layer, term]) => (
                <div
                  key={layer}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    borderRadius: 8,
                    border: `1px solid ${LINE}`,
                    background: PANEL,
                    padding: '7px 6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                  }}
                >
                  <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>{layer}</span>
                  <span style={{ fontFamily: mono, fontSize: 10.5, color: INK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {term}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
}
