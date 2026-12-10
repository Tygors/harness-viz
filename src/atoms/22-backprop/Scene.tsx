import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import micrograd from '../../data/micrograd.json';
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
const reveal = (frame: number, start: number, dur = 14) => clamp01((frame - start) / dur);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const EX = micrograd.example;
const GRAD = EX.grads as { a: number; b: number; c: number; f: number };
const DIFF = EX.grad_check as { a: number; b: number; c: number; f: number };
const VALUE = EX.values as { e: number; d: number; L: number };
const LOCAL = EX.local as {
  de_da: number;
  de_db: number;
  dd_de: number;
  dd_dc: number;
  dL_dd: number;
  dL_df: number;
};

type NodeKey = 'a' | 'b' | 'e' | 'c' | 'd' | 'f' | 'L';
type Node = { x: number; y: number; label: string; data: number; leaf: boolean; depth: number };

const NODES: Record<NodeKey, Node> = {
  a: { x: 90, y: 65, label: 'a', data: EX.inputs.a, leaf: true, depth: 0 },
  b: { x: 90, y: 245, label: 'b', data: EX.inputs.b, leaf: true, depth: 0 },
  e: { x: 270, y: 155, label: 'e', data: VALUE.e, leaf: false, depth: 1 },
  c: { x: 270, y: 325, label: 'c', data: EX.inputs.c, leaf: true, depth: 0 },
  d: { x: 450, y: 155, label: 'd', data: VALUE.d, leaf: false, depth: 2 },
  f: { x: 450, y: 325, label: 'f', data: EX.inputs.f, leaf: true, depth: 0 },
  L: { x: 625, y: 155, label: 'L', data: VALUE.L, leaf: false, depth: 3 },
};

type Edge = {
  id: string;
  from: NodeKey;
  to: NodeKey;
  local: string;
  accum: string;
  localStart: number;
  accumStart: number;
};

/** backward order: L → d,f → e,c → a,b (reverse topological) */
const EDGES: Edge[] = [
  { id: 'dL', from: 'd', to: 'L', local: '∂L/∂d = f = −2', accum: '∂L/∂d = −2', localStart: 96, accumStart: 186 },
  { id: 'fL', from: 'f', to: 'L', local: '∂L/∂f = d = 4', accum: '∂L/∂f = 4', localStart: 104, accumStart: 195 },
  { id: 'ed', from: 'e', to: 'd', local: '∂d/∂e = 1', accum: '∂L/∂e = −2', localStart: 112, accumStart: 204 },
  { id: 'cd', from: 'c', to: 'd', local: '∂d/∂c = 1', accum: '∂L/∂c = −2', localStart: 120, accumStart: 213 },
  { id: 'ae', from: 'a', to: 'e', local: '∂e/∂a = b = −3', accum: '∂L/∂a = 6', localStart: 128, accumStart: 222 },
  { id: 'be', from: 'b', to: 'e', local: '∂e/∂b = a = 2', accum: '∂L/∂b = −4', localStart: 136, accumStart: 231 },
];

const gradOf = (k: NodeKey): number | null =>
  k === 'a' || k === 'b' || k === 'c' || k === 'f' ? GRAD[k] : null;

const fmt = (n: number) =>
  (n < 0 ? '−' : '') + Math.abs(n).toFixed(2);

const fmtInt = (n: number) => (n < 0 ? '−' : '') + Math.abs(n);

const edgeLabelPos = (e: Edge) => {
  const A = NODES[e.from];
  const B = NODES[e.to];
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  // keep labels off the line and away from the nodes
  const vertical = Math.abs(A.y - B.y) > 40;
  const nearL = e.to === 'L' && !vertical;
  return {
    x: mx + (nearL ? -12 : 0),
    y: my + (vertical ? -7 : -8),
    anchor: 'middle' as const,
  };
};

function GradTable({ compact }: { compact: boolean }) {
  const leaves: Array<'a' | 'b' | 'c' | 'f'> = ['a', 'b', 'c', 'f'];
  return (
    <div style={{ width: '100%', fontFamily: mono }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '24px 118px 150px' : '32px 156px 196px',
          columnGap: 10,
          rowGap: 2,
          fontSize: compact ? 9 : 10,
        }}
      >
        <span style={{ color: MUTED }}>leaf</span>
        <span style={{ color: MUTED }}>micrograd.grad</span>
        <span style={{ color: MUTED }}>central diff (h=1e−6)</span>
        {leaves.map((k) => (
          <div key={k} style={{ display: 'contents' }}>
            <span style={{ color: INK }}>{k}</span>
            <span style={{ color: TEAL }}>{fmt(GRAD[k])}</span>
            <span style={{ color: '#C9D2E0' }}>{fmt(DIFF[k])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BackpropScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;

  const caption =
    stage === 1
      ? tr(
          locale,
          '前向：每个数是一个 Value，运算顺手记下谁生了我；表达式就是计算图。',
          'Forward: every number is a Value; each op records its parents. The expression is the graph.',
        )
      : stage === 2
        ? tr(
            locale,
            '每个运算自带局部导数：乘法的 ∂ 是另一边，加法的 ∂ 是 1。',
            'Every op carries its local derivative: for × it is the other operand, for + it is 1.',
          )
        : stage === 3
          ? tr(
              locale,
              '反向：从 L 倒着走拓扑序，out.grad × 局部导数，累加到输入——链式法则。',
              'Backward: walk the reverse topological order; out.grad × local derivative, accumulated into inputs.',
            )
          : tr(
              locale,
              '梯度 = 让 L 下降最快的方向；中心差分验证，再用 −grad 更新一步。',
              'The gradient is the steepest ascent direction; central differences verify it, then step along −grad.',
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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.3</span>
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
            {tr(locale, '反向传播 · 链式法则', 'Backpropagation · chain rule')}
          </span>
        </div>
        <span
          style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}
        >
          micrograd @ {micrograd.commit.slice(0, 7)}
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
        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          <svg viewBox="0 0 715 380" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            {EDGES.map((e) => {
              const A = NODES[e.from];
              const B = NODES[e.to];
              const active = stage >= 3;
              const lp = edgeLabelPos(e);
              const localIn = reveal(frame, e.localStart, 12);
              const accumIn = reveal(frame, e.accumStart, 12);
              const showLocal = stage === 2;
              const showAccum = stage >= 3;
              const pulseStart = e.accumStart;
              const p = clamp01((frame - pulseStart) / 26);
              const px = lerp(B.x, A.x, p);
              const py = lerp(B.y, A.y, p);
              return (
                <g key={e.id}>
                  <line
                    x1={A.x}
                    y1={A.y}
                    x2={B.x}
                    y2={B.y}
                    stroke={active ? TEAL : LINE}
                    strokeWidth={active ? 1.6 : 1.2}
                    opacity={active ? 0.55 : 0.9}
                  />
                  {stage >= 3 && p > 0 && p < 1 && (
                    <circle cx={px} cy={py} r={4} fill={TEAL} opacity={0.9} />
                  )}
                  {showLocal && localIn > 0 && (
                    <text
                      x={lp.x}
                      y={lp.y}
                      textAnchor={lp.anchor}
                      fontFamily={mono}
                      fontSize={10}
                      fill={WARM}
                      stroke={CARD}
                      strokeWidth={3}
                      paintOrder="stroke"
                      opacity={localIn}
                    >
                      {e.local}
                    </text>
                  )}
                  {showAccum && accumIn > 0 && (
                    <text
                      x={lp.x}
                      y={lp.y}
                      textAnchor={lp.anchor}
                      fontFamily={mono}
                      fontSize={10}
                      fill={TEAL}
                      stroke={CARD}
                      strokeWidth={3}
                      paintOrder="stroke"
                      opacity={accumIn}
                    >
                      {e.accum}
                    </text>
                  )}
                </g>
              );
            })}

            {(Object.keys(NODES) as NodeKey[]).map((k) => {
              const n = NODES[k];
              const solid = reveal(frame, 8 + n.depth * 10, 14);
              const grad = gradOf(k);
              const isL = k === 'L';
              return (
                <g key={k} opacity={solid}>
                  <rect
                    x={n.x - 46}
                    y={n.y - 29}
                    width={92}
                    height={58}
                    rx={9}
                    fill={isL ? 'rgba(95,208,168,0.10)' : PANEL}
                    stroke={stage >= 3 && grad !== null ? TEAL : isL ? TEAL : LINE}
                    strokeWidth={isL || (stage >= 3 && grad !== null) ? 1.4 : 1}
                  />
                  <text
                    x={n.x}
                    y={n.y - 12}
                    textAnchor="middle"
                    fontFamily={mono}
                    fontSize={10}
                    fill={MUTED}
                  >
                    {n.label}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 7}
                    textAnchor="middle"
                    fontFamily={mono}
                    fontSize={17}
                    fill={INK}
                  >
                    {fmtInt(n.data)}
                  </text>
                  {stage >= 3 && grad !== null && (
                    <text
                      x={n.x}
                      y={n.y + 24}
                      textAnchor="middle"
                      fontFamily={mono}
                      fontSize={10}
                      fill={TEAL}
                    >
                      grad {fmt(grad)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 8,
            minHeight: 112,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            justifyContent: 'center',
            fontFamily: mono,
          }}
        >
          {stage === 1 && (
            <>
              <div style={{ fontSize: 14, color: INK }}>
                L = (a·b + c) · f = (2·−3 + 10) · −2 ={' '}
                <span style={{ color: TEAL }}>−8</span>
              </div>
              <div style={{ fontSize: 11, color: MUTED }}>
                e = a·b = −6 · d = e + c = 4 · every op keeps _prev
              </div>
            </>
          )}
          {stage === 2 && (
            <>
              <div style={{ fontSize: 12 }}>
                <span style={{ color: WARM }}>∂e/∂a = b = −3</span>
                <span style={{ color: MUTED }}> · </span>
                <span style={{ color: WARM }}>∂e/∂b = a = 2</span>
              </div>
              <div style={{ fontSize: 12 }}>
                <span style={{ color: WARM }}>∂d/∂e = 1</span>
                <span style={{ color: MUTED }}> · </span>
                <span style={{ color: WARM }}>∂d/∂c = 1</span>
                <span style={{ color: MUTED }}> · </span>
                <span style={{ color: WARM }}>∂L/∂d = f = −2</span>
                <span style={{ color: MUTED }}> · </span>
                <span style={{ color: WARM }}>∂L/∂f = d = 4</span>
              </div>
              <div style={{ fontSize: 10, color: MUTED }}>
                {tr(
                  locale,
                  '乘法改一边的梯度要×另一边；加法把梯度原样分给两个输入',
                  'for × scale by the other operand; for + pass the gradient through unchanged',
                )}
              </div>
            </>
          )}
          {stage === 3 && (
            <>
              <div style={{ fontSize: 13, color: INK }}>
                ∂L/∂a = ∂L/∂d · ∂d/∂e · ∂e/∂a = (−2)·(1)·(−3) ={' '}
                <span style={{ color: TEAL }}>6</span>
              </div>
              <div style={{ fontSize: 11, color: MUTED }}>
                a.grad = {fmt(GRAD.a)} · b.grad = {fmt(GRAD.b)} · c.grad = {fmt(GRAD.c)} · f.grad ={' '}
                {fmt(GRAD.f)}
              </div>
              <div style={{ fontSize: 10, color: MUTED }}>
                {tr(
                  locale,
                  '每个节点的 grad 是「∂L/∂该节点」；叶子拿到梯度，中间节点只负责转发',
                  'each node’s grad is ∂L/∂node; leaves receive it, intermediates just relay it',
                )}
              </div>
            </>
          )}
          {stage >= 4 && (
            <>
              <GradTable compact={false} />
              <div style={{ fontSize: 10, color: '#C9D2E0' }}>
                SGD: a ← 2.0 − 0.1×6.0 = {fmt(EX.sgd.a_after)} · L: {fmtInt(EX.sgd.L_before)} →{' '}
                {fmt(EX.sgd.L_after)}
              </div>
            </>
          )}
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
            'code: micrograd engine.py · 真跑梯度与中心差分校验',
            'code: micrograd engine.py · real gradients, checked with central differences',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
