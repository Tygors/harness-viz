import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import moeData from '../../data/moe.json';
import { tr } from '../../i18n/ui';
import type { SceneProps } from '../types';
import type { MoeModel } from './meta';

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
const PINK = '#F472B6';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const progressAt = (frame: number, start: number) => easeOut(clamp01((frame - start) / 40));

const MODELS = moeData.models as unknown as MoeModel[];
const D = MODELS.find((m) => m.id === 'Qwen3.5-9B')!;
const M = MODELS.find((m) => m.id === 'Qwen3.5-35B-A3B')!;
const C = M.config!;

const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;
const PCT = (x: number) => `${(x * 100).toFixed(1)}%`;

const LIT = [17, 42, 66, 91, 128, 163, 201, 240];
const GATES = [0.98, 0.91, 0.86, 0.79, 0.72, 0.66, 0.58, 0.51];

function Label({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span style={{ fontFamily: mono, fontSize: 9, color: color ?? MUTED, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.6,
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

function Panel({
  active,
  accent,
  children,
}: {
  active: boolean;
  accent: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        background: PANEL,
        border: `1px solid ${active ? accent : LINE}`,
        borderRadius: 9,
        padding: '8px 10px',
        opacity: active ? 1 : 0.62,
      }}
    >
      {children}
    </div>
  );
}

function FlowNode({
  title,
  sub,
  color,
  w = 240,
  children,
}: {
  title: string;
  sub?: string;
  color: string;
  w?: number;
  children?: ReactNode;
}) {
  return (
    <div
      style={{
        width: w,
        flex: 'none',
        border: `1px solid ${color}66`,
        background: `${color}12`,
        borderRadius: 5,
        padding: '3px 8px',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 }}>
        <span style={{ fontFamily: mono, fontSize: 10, color, whiteSpace: 'nowrap' }}>{title}</span>
        {sub && <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>}
      </div>
      {children}
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 13 }}>
      <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, lineHeight: 1 }}>↓</span>
      {label && <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>{label}</span>}
    </div>
  );
}

function Header({ title, big, unit, sub }: { title: string; big: string; unit: string; sub: string }) {
  return (
    <div style={{ width: 168, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.8, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 24, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 11, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function DensePanel({ active, p, locale }: { active: boolean; p: number; locale: 'zh' | 'en' }) {
  return (
    <Panel active={active} accent={WARM}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
        <Chip text="DENSE" color={WARM} filled />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: INK }}>Qwen3.5-9B</span>
        <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          {tr(locale, '一个 FFN / 层', 'one FFN / layer')}
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, justifyContent: 'center' }}>
        <FlowNode title="x" sub={tr(locale, 'token', 'token')} color={MUTED} w={220} />
        <Arrow />
        <FlowNode title={tr(locale, 'Attention · dense', 'Attention · dense')} sub={`${B(D.attention)}`} color={TEAL} w={220} />
        <Arrow />
        <FlowNode title={tr(locale, 'FFN', 'FFN')} sub={`${B(D.dense_mlp)}`} color={WARM} w={220}>
          <div style={{ height: 7, borderRadius: 3, background: '#1A2330', overflow: 'hidden' }}>
            <div style={{ width: `${100 * p}%`, height: '100%', background: WARM }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: mono, fontSize: 7.5, color: WARM }}>
              {tr(locale, '每个 token 全跑', 'all active / token')}
            </span>
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>100%</span>
          </div>
        </FlowNode>
        <Arrow />
        <FlowNode title="y" sub={tr(locale, 'next token', 'next token')} color={MUTED} w={220} />
      </div>

      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
        {tr(
          locale,
          `text 参数 ${B(D.active)} 全部激活：存多少，算什么`,
          `all ${B(D.active)} text params active: stored = computed`,
        )}
      </span>
    </Panel>
  );
}

function MoePanel({ active, p, locale }: { active: boolean; p: number; locale: 'zh' | 'en' }) {
  const litCount = Math.round(LIT.length * p);
  return (
    <Panel active={active} accent={ACCENT}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
        <Chip text="MoE" color={ACCENT} filled />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: INK }}>Qwen3.5-35B-A3B</span>
        <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          top-{C.k} / {C.E} {tr(locale, '专家', 'experts')}
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <FlowNode title="x" sub={tr(locale, 'token', 'token')} color={MUTED} w={196} />
          <Arrow />
          <FlowNode title={tr(locale, 'Attention · dense', 'Attention · dense')} sub={`${B(M.attention)}`} color={TEAL} w={196} />
          <Arrow />
          <FlowNode
            title={tr(locale, 'Router · softmax', 'Router · softmax')}
            sub={`${C.E} scores`}
            color={VIOLET}
            w={196}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 22, marginTop: 1 }}>
              {GATES.map((g, i) => (
                <div
                  key={i}
                  style={{
                    width: 6,
                    height: 2 + 18 * g * p,
                    borderRadius: 1,
                    background: i < litCount ? VIOLET : '#26313F',
                  }}
                />
              ))}
              <span style={{ fontFamily: mono, fontSize: 7, color: MUTED, marginLeft: 4, alignSelf: 'center' }}>
                top-{C.k}
              </span>
            </div>
          </FlowNode>
          <Arrow />
          <FlowNode
            title={tr(locale, '8 experts + shared', '8 experts + shared')}
            sub={`${B(M.experts_active)} on`}
            color={ACCENT}
            w={196}
          >
            <div style={{ display: 'flex', gap: 6, marginTop: 1 }}>
              <span style={{ fontFamily: mono, fontSize: 7.5, color: ACCENT }}>
                {C.k}/{C.E} = {PCT(C.k / C.E)}
              </span>
              <span style={{ fontFamily: mono, fontSize: 7.5, color: TEAL }}>
                + shared {B(M.shared_expert)}
              </span>
            </div>
          </FlowNode>
          <Arrow />
          <FlowNode title="y" sub={tr(locale, 'weighted sum', 'weighted sum')} color={MUTED} w={196} />
        </div>

        <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
          <Label color={VIOLET}>{tr(locale, '256 个专家 / 层', '256 experts / layer')}</Label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(16, 5.4px)',
              gridAutoRows: '5.4px',
              gap: 1.4,
            }}
          >
            {Array.from({ length: C.E }).map((_, i) => {
              const on = LIT.includes(i) && LIT.indexOf(i) < litCount;
              return (
                <div
                  key={i}
                  style={{
                    borderRadius: 1,
                    background: on ? ACCENT : '#1A2330',
                    boxShadow: on ? `0 0 4px ${ACCENT}` : 'none',
                  }}
                />
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: 1, background: ACCENT }} />
            <span style={{ width: 6, height: 6, borderRadius: 1, background: '#1A2330' }} />
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
              {tr(locale, '选中 / 闲置', 'picked / idle')}
            </span>
          </div>
          <div
            style={{
              width: '100%',
              border: `1px solid ${TEAL}55`,
              background: `${TEAL}12`,
              borderRadius: 4,
              padding: '3px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: 1, background: TEAL, flex: 'none' }} />
            <span style={{ fontFamily: mono, fontSize: 7.5, color: TEAL, whiteSpace: 'nowrap' }}>
              {tr(locale, 'shared expert 常在', 'shared expert always on')}
            </span>
          </div>
        </div>
      </div>

      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
        {tr(
          locale,
          `专家存 ${B(M.experts_stored)}，每 token 只算 ${B(M.experts_active)}`,
          `${B(M.experts_stored)} stored, ${B(M.experts_active)} active / token`,
        )}
      </span>
    </Panel>
  );
}

function BarRow({
  label,
  value,
  ratio,
  p,
  color,
}: {
  label: string;
  value: string;
  ratio: number;
  p: number;
  color: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, width: 46, flex: 'none' }}>{label}</span>
      <div style={{ flex: 1, height: 11, background: '#1A2330', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${ratio * p * 100}%`, minWidth: 2, height: '100%', background: color }} />
      </div>
      <span style={{ fontFamily: mono, fontSize: 9, color: INK, width: 50, textAlign: 'right', flex: 'none' }}>
        {value}
      </span>
    </div>
  );
}

function ModelBars({
  model,
  color,
  p,
  locale,
}: {
  model: MoeModel;
  color: string;
  p: number;
  locale: 'zh' | 'en';
}) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontFamily: mono, fontSize: 9.5, color, whiteSpace: 'nowrap' }}>{model.id}</span>
        <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED, whiteSpace: 'nowrap' }}>
          {model.kind === 'dense' ? tr(locale, '全激活', 'all active') : `top-${C.k}`}
        </span>
        <span style={{ fontFamily: mono, fontSize: 13, color, marginLeft: 'auto' }}>{PCT(model.active_ratio)}</span>
      </div>
      <BarRow label={tr(locale, '存储', 'stored')} value={B(model.total)} ratio={1} p={1} color={PINK} />
      <BarRow label={tr(locale, '激活', 'active')} value={B(model.active)} ratio={model.active_ratio} p={p} color={color} />
    </div>
  );
}

function Ladder({ p, locale }: { p: number; locale: 'zh' | 'en' }) {
  const cols = `116px 52px 66px 66px minmax(120px, 1fr) 86px 58px`;
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: cols,
          gap: 8,
          fontFamily: mono,
          fontSize: 7.5,
          color: MUTED,
          padding: '0 2px',
        }}
      >
        <span>model</span>
        <span>kind</span>
        <span style={{ textAlign: 'right' }}>{tr(locale, '存储', 'stored')}</span>
        <span style={{ textAlign: 'right' }}>{tr(locale, '激活', 'active')}</span>
        <span>active / stored</span>
        <span style={{ textAlign: 'right' }}>{tr(locale, '训练/ token', 'train / token')}</span>
        <span style={{ textAlign: 'right' }}>bf16</span>
      </div>
      {MODELS.map((m, i) => {
        const color = m.kind === 'dense' ? WARM : ACCENT;
        const rp = progressAt(256, 256 + i * 6);
        return (
          <div
            key={m.id}
            style={{
              display: 'grid',
              gridTemplateColumns: cols,
              gap: 8,
              alignItems: 'center',
              fontFamily: mono,
              fontSize: 9,
              padding: '1px 2px',
              borderTop: `1px solid ${LINE}`,
              opacity: i === 0 ? 1 : 0.55 + 0.45 * rp,
            }}
          >
            <span style={{ color: INK, whiteSpace: 'nowrap' }}>{m.id}</span>
            <span>
              <Chip text={m.kind === 'dense' ? 'dense' : 'MoE'} color={color} />
            </span>
            <span style={{ color: MUTED, textAlign: 'right' }}>{B(m.total)}</span>
            <span style={{ color, textAlign: 'right' }}>{B(m.active)}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span style={{ flex: 1, height: 7, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
                <span
                  style={{
                    display: 'block',
                    width: `${m.active_ratio * p * 100}%`,
                    minWidth: 2,
                    height: '100%',
                    background: color,
                  }}
                />
              </span>
              <span style={{ color, width: 38, textAlign: 'right', flex: 'none' }}>{PCT(m.active_ratio)}</span>
            </span>
            <span style={{ color: MUTED, textAlign: 'right' }}>{(m.train_flops_per_token / 1e9).toFixed(1)} G</span>
            <span style={{ color: MUTED, textAlign: 'right' }}>{m.mem_bf16_gb.toFixed(0)} GB</span>
          </div>
        );
      })}
    </div>
  );
}

export function DenseMoeScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);

  const caption =
    stage === 1
      ? tr(
          locale,
          'dense 没有路由：每层一个 FFN，每个 token 都把全部 FFN 权重乘一遍。',
          'No router in dense: one FFN per layer, and every token multiplies all of its FFN weights.',
        )
      : stage === 2
        ? tr(
            locale,
            'MoE 只替换 FFN：router 从 256 个专家里选 8 个，shared expert 永远在线，attention 仍 dense。',
            'MoE replaces only the FFN: the router picks 8 of 256 experts, the shared expert is always on, attention stays dense.',
          )
        : stage === 3
          ? tr(
              locale,
              '全部专家常驻显存，但每个 token 只算被选中的专家——容量和算力第一次被分开。',
              'All experts stay in memory, but each token computes only the selected ones — capacity and compute are finally split.',
            )
          : tr(
              locale,
              '同家族对比：越大的 MoE 激活比例越低；省的是每 token 计算，不是显存。',
              'Across one family, bigger MoE models activate a smaller share; what is saved is per-token compute, not memory.',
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
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.8</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, 'dense vs MoE · 存储 ≠ 每 token 计算', 'dense vs MoE · storage ≠ per-token compute')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          Qwen3.5 · dense 9B ↔ MoE 35B-A3B
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '14px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 12,
        }}
      >
        <div style={{ flex: 1.42, minHeight: 0, display: 'flex', gap: 10 }}>
          <DensePanel active={stage === 1} p={p1} locale={locale} />
          <MoePanel active={stage === 2} p={p2} locale={locale} />
        </div>

        <div
          style={{
            flex: 0.92,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: PANEL,
            border: `1px solid ${stage === 3 ? ACCENT : LINE}`,
            borderRadius: 10,
            padding: '9px 14px',
            opacity: stage === 3 ? 1 : 0.7,
          }}
        >
          <Header
            title="STORED ≠ COMPUTE"
            big={PCT(M.active_ratio)}
            unit={tr(locale, 'active', 'active')}
            sub={`${B(M.total)} stored · ${B(M.active)} / token`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 18 }}>
            <ModelBars model={D} color={WARM} p={p3} locale={locale} />
            <ModelBars model={M} color={ACCENT} p={p3} locale={locale} />
          </div>
          <div style={{ width: 216, flex: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[
              { k: tr(locale, '显存 bf16', 'bf16 memory'), a: `${D.mem_bf16_gb.toFixed(1)} GB`, b: `${M.mem_bf16_gb.toFixed(1)} GB` },
              { k: tr(locale, '训练 / token', 'train / token'), a: `${(D.train_flops_per_token / 1e9).toFixed(1)} G`, b: `${(M.train_flops_per_token / 1e9).toFixed(1)} G` },
              { k: 'AdamW', a: `${D.train_adamw_gb.toFixed(0)} GB`, b: `${M.train_adamw_gb.toFixed(0)} GB` },
            ].map((r) => (
              <div key={r.k} style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontFamily: mono, fontSize: 9 }}>
                <span style={{ color: MUTED, width: 88, flex: 'none', whiteSpace: 'nowrap' }}>{r.k}</span>
                <span style={{ color: WARM }}>{r.a}</span>
                <span style={{ color: MUTED, marginLeft: 'auto' }}>→</span>
                <span style={{ color: ACCENT, width: 52, textAlign: 'right' }}>{r.b}</span>
              </div>
            ))}
            <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, lineHeight: 1.35 }}>
              {(M.total / D.active).toFixed(1)}× capacity ·{' '}
              {(D.train_flops_per_token / M.train_flops_per_token).toFixed(1)}× less compute ·{' '}
              {(M.mem_bf16_gb / D.mem_bf16_gb).toFixed(1)}× memory
            </span>
          </div>
        </div>

        <div
          style={{
            flex: 1.02,
            minHeight: 0,
            display: 'flex',
            alignItems: 'stretch',
            gap: 14,
            background: PANEL,
            border: `1px solid ${stage === 4 ? ACCENT : LINE}`,
            borderRadius: 10,
            padding: '9px 14px',
            opacity: stage === 4 ? 1 : 0.7,
          }}
        >
          <Header
            title="FAMILY LADDER"
            big={`${MODELS.length}`}
            unit={tr(locale, 'models', 'models')}
            sub={tr(locale, '激活 / 存储 · 每个 text token', 'active / stored · per text token')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Ladder p={p4} locale={locale} />
            <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {tr(
                locale,
                'MoE 不省显存：额外账是 all-to-all 通信、专家并行与负载均衡（aux 0.001）。',
                'MoE does not save memory: extra bills are all-to-all traffic, expert parallelism and load balance (aux 0.001).',
              )}
            </span>
          </div>
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: stage === 4 ? VIOLET : stage === 3 ? TEAL : stage === 2 ? ACCENT : WARM,
              flex: 'none',
            }}
          />
          <span style={{ fontSize: 12, lineHeight: 1.4, color: '#C9D2E0', minWidth: 0 }}>{caption}</span>
        </div>

        <div style={{ flex: 'none', fontFamily: mono, fontSize: 8, color: MUTED, opacity: 0.85 }}>
          {tr(
            locale,
            'code: config.json + safetensors headers · 真实 Qwen3.5 家族 · active 已扣除 vision / MTP',
            'code: config.json + safetensors headers · real Qwen3.5 family · active excludes vision / MTP',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
