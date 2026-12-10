import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import optData from '../../data/optimizers.json';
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type Row = {
  t: number;
  p_before: number;
  g: number;
  p_after: number;
  dp: number;
  v?: number;
};
type AdamRow = Row & { m: number; v: number; m_hat: number; v_hat: number };
type Kind = 'sgd' | 'momentum' | 'adam';
type Run = {
  cfg: { lr: number; momentum: number; betas: number[] | null };
  curve: { step: number; loss: number; acc: number }[];
  trace: Row[];
  final: { loss: number; acc: number };
  step_to_90: number | null;
};

const O = optData.optimizers as Record<Kind, Run>;
const PARAM = (optData as { param: string }).param;
const STEPS = 300;

const COLOR: Record<Kind, string> = { sgd: ACCENT, momentum: WARM, adam: TEAL };
const NAME: Record<Kind, string> = { sgd: 'SGD', momentum: 'Momentum', adam: 'Adam' };

const allCurves = (Object.keys(O) as Kind[]).flatMap((k) => O[k].curve.map((p) => p.loss));
const MAX_LOSS = Math.max(...allCurves);
const MIN_LOSS = Math.min(0, ...allCurves);

const num = (n: number) => {
  const a = Math.abs(n);
  if (a !== 0 && a < 1e-3) return n.toExponential(2).replace('e-', 'e−');
  return n.toFixed(4);
};

function Card({
  kind,
  stage,
}: {
  kind: Kind;
  stage: number;
}) {
  const run = O[kind];
  const active = stage >= 4 || (kind === 'sgd' ? stage === 1 : kind === 'momentum' ? stage === 2 : stage === 3);
  const color = COLOR[kind];
  const rows = run.trace.slice(0, kind === 'adam' ? 1 : 3);

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        background: PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 9,
        padding: '8px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        opacity: active ? 1 : 0.45,
        fontFamily: mono,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 11, color }}>{NAME[kind]}</span>
        <span style={{ fontSize: 9, color: MUTED, whiteSpace: 'nowrap' }}>
          {kind === 'adam'
            ? `β ${run.cfg.betas?.[0]}/${run.cfg.betas?.[1]} · lr ${run.cfg.lr}`
            : kind === 'momentum'
              ? `μ ${run.cfg.momentum} · lr ${run.cfg.lr}`
              : `lr ${run.cfg.lr}`}
        </span>
      </div>

      <div style={{ fontSize: 10, color: '#C9D2E0' }}>
        {kind === 'sgd' && 'p ← p − lr·g'}
        {kind === 'momentum' && 'v ← μv + g · p ← p − lr·v'}
        {kind === 'adam' && 'm̂ = m/(1−β₁ᵗ) · v̂ = v/(1−β₂ᵗ)'}
      </div>

      <div style={{ height: 1, background: LINE }} />

      {kind === 'adam' ? (
        <AdamDetail row={run.trace[0] as AdamRow} lr={run.cfg.lr} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {rows.map((r) => (
            <div key={r.t} style={{ fontSize: 9.5, color: '#C9D2E0', whiteSpace: 'nowrap' }}>
              t{r.t} g {num(r.g)}
              {kind === 'momentum' && r.v !== undefined ? ` · v ${num(r.v)}` : ''}
              {' → Δp '}
              {num(r.dp)}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 'auto', fontSize: 9, color: MUTED, whiteSpace: 'nowrap' }}>
        final acc {(run.final.acc * 100).toFixed(0)}% · 90% @{' '}
        {run.step_to_90 === null ? '—' : `step ${run.step_to_90}`}
      </div>
    </div>
  );
}

function AdamDetail({ row, lr }: { row: AdamRow; lr: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 9.5 }}>
      <div style={{ color: '#C9D2E0', whiteSpace: 'nowrap' }}>t1 g {num(row.g)}</div>
      <div style={{ color: TEAL, whiteSpace: 'nowrap' }}>
        m {num(row.m)} → m̂ {num(row.m_hat)}
      </div>
      <div style={{ color: TEAL, whiteSpace: 'nowrap' }}>
        v {num(row.v)} → v̂ {num(row.v_hat)}
      </div>
      <div style={{ color: INK, whiteSpace: 'nowrap' }}>
        Δp = −{lr}·m̂/(√v̂+ε) = {num(row.dp)}
      </div>
    </div>
  );
}

export function OptimizersScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;

  const W = 820;
  const H = 468;
  const pad = { l: 52, r: 108, t: 16, b: 36 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const xOf = (step: number) => pad.l + (step / STEPS) * innerW;
  const yOf = (loss: number) =>
    pad.t + (1 - (loss - MIN_LOSS) / Math.max(1e-6, MAX_LOSS - MIN_LOSS)) * innerH;

  const progress: Record<Kind, number> = {
    sgd: easeOut(clamp01((frame - 6) / 46)),
    momentum: easeOut(clamp01((frame - 96) / 40)),
    adam: easeOut(clamp01((frame - 184) / 36)),
  };
  const visible: Record<Kind, boolean> = {
    sgd: true,
    momentum: stage >= 2,
    adam: stage >= 3,
  };

  const caption =
    stage === 1
      ? tr(
          locale,
          '起点：沿负梯度走一步。SGD 简单，但同一个 lr 对所有参数、所有方向都一样。',
          'Start: step down the gradient. SGD is simple, but one lr applies to every parameter and direction.',
        )
      : stage === 2
        ? tr(
            locale,
            '动量把历史梯度累积成速度：同向梯度越走越快，来回噪声互相抵消。',
            'Momentum accumulates past gradients into velocity: consistent directions speed up, noise cancels.',
          )
        : stage === 3
          ? tr(
              locale,
              'Adam 为每个参数维护 m 和 v，偏差修正后按「梯度/尺度」归一化，步长自动适应。',
              'Adam keeps m and v per parameter, bias-corrects them, then normalizes by gradient scale — an adaptive step.',
            )
          : tr(
              locale,
              '真实 300 步：Adam 最快到 90%，momentum 次之，SGD 最慢；实践默认 AdamW（Unsloth 用 adamw_8bit）。',
              'Real 300 steps: Adam reaches 90% first, momentum next, SGD last; in practice AdamW is the default (Unsloth uses adamw_8bit).',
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

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          flex: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.4</span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '优化器 · SGD → Momentum → Adam', 'Optimizers · SGD → Momentum → Adam')}
          </span>
        </div>
        <span
          style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}
        >
          {optData.engine} · {PARAM}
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
        <div style={{ flex: 1, minHeight: 0 }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="xMidYMid meet"
            style={{ width: '100%', height: '100%' }}
          >
            {[0.25, 0.5, 0.75].map((f) => {
              const loss = MIN_LOSS + f * (MAX_LOSS - MIN_LOSS);
              const y = yOf(loss);
              return (
                <g key={f}>
                  <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke={LINE} strokeWidth="0.7" opacity="0.55" />
                  <text x={pad.l - 6} y={y + 3} textAnchor="end" fontFamily={mono} fontSize={9} fill={MUTED}>
                    {loss.toFixed(2)}
                  </text>
                </g>
              );
            })}
            {[0, 100, 200, 300].map((s) => (
              <text
                key={s}
                x={xOf(s)}
                y={H - 8}
                textAnchor="middle"
                fontFamily={mono}
                fontSize={9}
                fill={MUTED}
              >
                {s}
              </text>
            ))}
            <text
              x={W - pad.r + 10}
              y={pad.t + 10}
              fontFamily={mono}
              fontSize={10}
              fill={MUTED}
            >
              eval loss
            </text>

            {(Object.keys(O) as Kind[]).map((k) => {
              if (!visible[k]) return null;
              const pts = O[k].curve
                .map((p) => `${xOf(p.step).toFixed(1)},${yOf(p.loss).toFixed(1)}`)
                .join(' ');
              const clipId = `clip-${k}`;
              const last = O[k].curve[O[k].curve.length - 1];
              const endX = xOf(0) + progress[k] * innerW;
              return (
                <g key={k}>
                  <defs>
                    <clipPath id={clipId}>
                      <rect x={pad.l} y={0} width={Math.max(0, endX - pad.l)} height={H} />
                    </clipPath>
                  </defs>
                  <polyline
                    points={pts}
                    fill="none"
                    stroke={COLOR[k]}
                    strokeWidth={k === 'adam' ? 2 : 1.6}
                    strokeLinejoin="round"
                    clipPath={`url(#${clipId})`}
                  />
                  <circle
                    cx={xOf(last.step)}
                    cy={yOf(last.loss)}
                    r={3.2}
                    fill={COLOR[k]}
                    opacity={progress[k] > 0.98 ? 1 : 0}
                  />
                  <text
                    x={xOf(last.step) + 8}
                    y={yOf(last.loss) + (k === 'momentum' ? -12 : k === 'adam' ? 18 : 3)}
                    fontFamily={mono}
                    fontSize={10}
                    fill={COLOR[k]}
                    stroke={CARD}
                    strokeWidth={3}
                    paintOrder="stroke"
                    opacity={progress[k] > 0.98 ? 1 : 0}
                  >
                    {NAME[k]} {(last.acc * 100).toFixed(0)}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div style={{ flex: 'none', display: 'flex', gap: 8 }}>
          {(['sgd', 'momentum', 'adam'] as Kind[]).map((k) => (
            <Card key={k} kind={k} stage={stage} />
          ))}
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
              background: stage === 4 ? TEAL : stage === 3 ? TEAL : stage === 2 ? WARM : ACCENT,
              flex: 'none',
            }}
          />
          <span style={{ fontSize: 12, lineHeight: 1.4, color: '#C9D2E0', minWidth: 0 }}>
            {caption}
          </span>
        </div>

        <div style={{ flex: 'none', fontFamily: mono, fontSize: 8, color: MUTED, opacity: 0.85 }}>
          {tr(
            locale,
            'code: torch.optim · 同一初始化 / two-moons MLP · 真值来自 CPU 训练 300 步',
            'code: torch.optim · same init / two-moons MLP · real 300-step CPU run',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
