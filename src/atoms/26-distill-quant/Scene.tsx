import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import dq from '../../data/distill-quant.json';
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
const PINK = '#F472B6';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const progressAt = (frame: number, start: number) => easeOut(clamp01((frame - start) / 40));

type CurvePoint = { epoch: number; val_loss: number; val_acc: number };
type Toy = {
  teacher: { arch: number[]; params: number; val_acc: number };
  student_hard: { arch: number[]; params: number; val_acc: number };
  student_soft: { arch: number[]; params: number; val_acc: number };
  temperature: number;
  alpha: number;
  curves: { teacher: CurvePoint[]; hard: CurvePoint[]; soft: CurvePoint[] };
  example: { label: number; pixels: number[][]; teacher_logits: number[]; teacher: number[]; hard: number[]; soft: number[] };
};
type QuantScheme = { name: string; bits: number; group: number | null; ppl: number; nll: number };
type FullQuant = {
  model: string;
  params: number;
  quantized_params: number;
  quantized_share: number;
  text: string;
  eval_tokens: number;
  schemes: QuantScheme[];
  generations: Record<string, string>;
};
type DQData = { toy: Toy; full_quant: FullQuant };

const DATA = dq as unknown as DQData;
const K = DATA.toy;
const Q = DATA.full_quant;
const EX = K.example;

const qs = (name: string) => Q.schemes.find((s) => s.name === name)!;
const bf16 = qs('bf16');
const pplDelta = (name: string) => {
  const d = (qs(name).ppl / bf16.ppl - 1) * 100;
  return d < 0.05 && d > -0.05 ? '±0.0%' : `${d > 0 ? '+' : ''}${d.toFixed(1)}%`;
};
const PPL = (x: number) => (x >= 1e5 ? x.toExponential(2) : x.toFixed(2));
const nRest = Q.params - Q.quantized_params;
const memBf16 = (Q.params * 2) / 1e9;
const memInt4 = (Q.quantized_params * (0.5 + 2 / 64) + nRest * 2) / 1e9;
const memAllInt4 = (Q.params * (0.5 + 2 / 64)) / 1e9;

const PCT = (x: number) => `${(x * 100).toFixed(1)}%`;
const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;

function softmaxT(logits: number[], T: number) {
  const m = Math.max(...logits);
  const ex = logits.map((v) => Math.exp((v - m) / T));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / s);
}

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

function Panel({ active, accent, children }: { active: boolean; accent: string; children: ReactNode }) {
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

function PixelGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'center' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 8px)',
          gridAutoRows: '8px',
          gap: 1,
          padding: 3,
          border: `1px solid ${LINE}`,
          borderRadius: 4,
          background: '#080B10',
        }}
      >
        {EX.pixels.flatMap((row, r) =>
          row.map((v, c) => (
            <div
              key={`${r}-${c}`}
              style={{
                borderRadius: 1,
                background: v <= 3 ? '#151B25' : `rgba(236,234,228,${0.12 + (v / 16) * 0.88})`,
              }}
            />
          )),
        )}
      </div>
      <Label color={TEAL}>
        {tr('zh', '真值 ', 'truth ')}
        {EX.label}
      </Label>
    </div>
  );
}

function ProbRow({
  title,
  probs,
  color,
  p,
  showAll,
}: {
  title: string;
  probs: number[];
  color: string;
  p: number;
  showAll: boolean;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Label color={color}>{title}</Label>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 46 }}>
        {probs.map((v, i) => {
          const trueCls = i === EX.label;
          const rival = i === 1;
          const vis = showAll || trueCls || rival;
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, width: 16 }}>
              <div
                style={{
                  width: 13,
                  height: Math.max(1, 40 * v * p),
                  borderRadius: 1.5,
                  background: !vis ? `${MUTED}30` : trueCls ? TEAL : rival ? WARM : `${color}88`,
                }}
              />
              <span style={{ fontFamily: mono, fontSize: 6.5, color: MUTED }}>{i}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Sparkline({ p }: { p: number }) {
  const W = 306;
  const H = 128;
  const l = 28;
  const r = 8;
  const t = 8;
  const b = 16;
  const maxEp = 240;
  const x = (ep: number) => l + (ep / maxEp) * (W - l - r);
  const y = (acc: number) => t + (1 - (acc - 0.2) / 0.8) * (H - t - b);
  const pts = (c: CurvePoint[]) => c.map((q) => `${x(q.epoch)},${y(q.val_acc)}`).join(' ');
  const clip = (c: CurvePoint[]) => c.filter((q) => q.epoch <= maxEp * p);
  const rows = [
    { name: 'teacher', c: clip(K.curves.teacher), color: TEAL, dash: true },
    { name: 'hard', c: clip(K.curves.hard), color: WARM, dash: false },
    { name: 'KD', c: clip(K.curves.soft), color: ACCENT, dash: false },
  ];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: 126, display: 'block' }}
    >
      {[0.2, 0.6, 1.0].map((v) => (
        <g key={v}>
          <line x1={l} x2={W - r} y1={y(v)} y2={y(v)} stroke={LINE} strokeWidth={0.7} />
          <text x={l - 4} y={y(v) + 2.5} textAnchor="end" fontSize={6.5} fill={MUTED} fontFamily={mono}>
            {v.toFixed(1)}
          </text>
        </g>
      ))}
      {[0, 120, 240].map((e) => (
        <text key={e} x={x(e)} y={H - 4} textAnchor="middle" fontSize={6.5} fill={MUTED} fontFamily={mono}>
          {e}
        </text>
      ))}
      {rows.map((row) => (
        <polyline
          key={row.name}
          points={pts(row.c)}
          fill="none"
          stroke={row.color}
          strokeWidth={row.name === 'teacher' ? 1.6 : 2}
          strokeDasharray={row.dash ? '4 3' : undefined}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

function ExampleCard({ p }: { p: number }) {
  const hardTop = Math.max(...EX.hard);
  const hardTopCls = EX.hard.indexOf(hardTop);
  const softTop = Math.max(...EX.soft);
  const softTopCls = EX.soft.indexOf(softTop);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        border: `1px solid ${LINE}`,
        borderRadius: 6,
        padding: '5px 7px',
        background: '#0A0F16',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Label color={TEAL}>{tr('zh', '同一样本', 'same sample')}</Label>
        <Label color={MUTED}>
          {tr('zh', '真值 ', 'truth ')}
          {EX.label}
        </Label>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ fontFamily: mono, fontSize: 8, color: WARM, width: 38 }}>hard</span>
        <span style={{ flex: 1, height: 7, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
          <span
            style={{
              display: 'block',
              width: `${hardTop * p * 100}%`,
              height: '100%',
              background: hardTopCls === EX.label ? TEAL : WARM,
            }}
          />
        </span>
        <span style={{ fontFamily: mono, fontSize: 8, color: hardTopCls === EX.label ? TEAL : WARM, width: 92 }}>
          {tr('zh', '选 ', 'picks ')}
          {hardTopCls} · {PCT(hardTop)} {hardTopCls === EX.label ? '✓' : '✗'}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ fontFamily: mono, fontSize: 8, color: ACCENT, width: 38 }}>KD</span>
        <span style={{ flex: 1, height: 7, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
          <span
            style={{
              display: 'block',
              width: `${softTop * p * 100}%`,
              height: '100%',
              background: softTopCls === EX.label ? TEAL : ACCENT,
            }}
          />
        </span>
        <span style={{ fontFamily: mono, fontSize: 8, color: softTopCls === EX.label ? TEAL : ACCENT, width: 92 }}>
          {tr('zh', '选 ', 'picks ')}
          {softTopCls} · {PCT(softTop)} {softTopCls === EX.label ? '✓' : '✗'}
        </span>
      </div>
    </div>
  );
}

function DistillPanel({ active, p, locale }: { active: boolean; p: number; locale: 'zh' | 'en' }) {
  const t1 = EX.teacher;
  const t4 = softmaxT(EX.teacher_logits, K.temperature);
  return (
    <Panel active={active} accent={TEAL}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
        <Chip text="DISTILL · digits" color={TEAL} filled />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: INK }}>teacher → soft targets</span>
        <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          {K.teacher.params.toLocaleString()} params · {PCT(K.teacher.val_acc)}
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 14, alignItems: 'center' }}>
        <PixelGrid />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
          <ProbRow
            title={tr(locale, 'T = 1（teacher 原始概率）', 'T = 1 (teacher probs)')}
            probs={t1}
            color={TEAL}
            p={p}
            showAll={false}
          />
          <ProbRow
            title={tr(locale, `T = ${K.temperature}（软目标）`, `T = ${K.temperature} (soft targets)`)}
            probs={t4}
            color={ACCENT}
            p={p}
            showAll
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <Label color={TEAL}>{tr(locale, '真值 6', 'truth 6')}</Label>
            <Label color={WARM}>{tr(locale, '竞争类 1', 'rival 1')}</Label>
            <Label>{tr(locale, '温度把暗知识放大', 'temperature exposes dark knowledge')}</Label>
          </div>
        </div>
      </div>

      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
        {tr(
          locale,
          `softmax(logits / T)：80/20 → 48/34/14（6/1/8）`,
          `softmax(logits / T): 80/20 → 48/34/14 (6/1/8)`,
        )}
      </span>
    </Panel>
  );
}

function StudentPanel({ active, p, locale }: { active: boolean; p: number; locale: 'zh' | 'en' }) {
  return (
    <Panel active={active} accent={ACCENT}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
        <Chip text="KD · MLP" color={ACCENT} filled />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: INK }}>student · hard vs soft</span>
        <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          {K.student_soft.params.toLocaleString()} params · 400 labels
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
        <Sparkline p={p} />
        <div style={{ display: 'flex', gap: 12 }}>
          <span style={{ fontFamily: mono, fontSize: 9, color: TEAL }}>
            teacher {PCT(K.teacher.val_acc)}
          </span>
          <span style={{ fontFamily: mono, fontSize: 9, color: WARM }}>
            hard {PCT(K.student_hard.val_acc)}
          </span>
          <span style={{ fontFamily: mono, fontSize: 9, color: ACCENT }}>
            KD {PCT(K.student_soft.val_acc)} (+{((K.student_soft.val_acc - K.student_hard.val_acc) * 100).toFixed(1)} pp)
          </span>
        </div>
        <ExampleCard p={p} />
      </div>

      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
        {tr(
          locale,
          '同初始化、同 400 标签：软目标把 94.2% 推到 96.9%',
          'same init, same 400 labels: soft targets lift 94.2% → 96.9%',
        )}
      </span>
    </Panel>
  );
}

const PPL_ROWS = [
  { name: 'bf16', color: PINK },
  { name: 'int8 group 128', color: ACCENT },
  { name: 'int4 group 64', color: TEAL },
  { name: 'int4 group 128', color: VIOLET },
  { name: 'int4 per-tensor', color: WARM },
];

function PplTable({ p, locale }: { p: number; locale: 'zh' | 'en' }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Label>
        {tr(locale, '整模型 PPL（同 4K token；条 = PPL−14）', 'full-model PPL (same 4K tokens; bar = PPL−14)')}
      </Label>
      {PPL_ROWS.map((row) => {
        const s = qs(row.name);
        const crazy = s.ppl > 1e5;
        const w = crazy ? 1 : Math.max(0.02, (s.ppl - 14) / 4);
        return (
          <div key={row.name} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, width: 100, flex: 'none' }}>{row.name}</span>
            <div style={{ flex: 1, height: 10, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ width: `${w * p * 100}%`, minWidth: 2, height: '100%', background: crazy ? `${WARM}55` : row.color }} />
            </div>
            <span style={{ fontFamily: mono, fontSize: 9, color: crazy ? WARM : INK, width: 62, textAlign: 'right', flex: 'none' }}>
              {PPL(s.ppl)}
            </span>
            <span style={{ fontFamily: mono, fontSize: 8, color: crazy ? WARM : MUTED, width: 46, textAlign: 'right', flex: 'none' }}>
              {crazy ? '×245k' : pplDelta(row.name)}
            </span>
          </div>
        );
      })}
      <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
        {tr(locale, 'int8 基本无损；int4 分组还能用；per-tensor 直接崩', 'int8 is free; group int4 works; per-tensor collapses')}
      </span>
    </div>
  );
}

function Coverage({ p, locale }: { p: number; locale: 'zh' | 'en' }) {
  const rows = [
    { label: 'bf16', v: memBf16, color: PINK },
    { label: tr(locale, '本次 int4', 'this int4'), v: memInt4, color: TEAL },
    { label: tr(locale, '全参数 int4*', 'all-int4*'), v: memAllInt4, color: VIOLET },
  ];
  return (
    <div style={{ width: 300, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
      <Label color={ACCENT}>
        {tr(locale, '参数量覆盖 58.3%（仅 LM Linear）', '58.3% of params (LM Linear only)')}
      </Label>
      <div style={{ display: 'flex', height: 12, borderRadius: 3, overflow: 'hidden', background: '#1A2330' }}>
        <div style={{ width: `${Q.quantized_share * p * 100}%`, background: TEAL }} />
        <div style={{ flex: 1, background: `${MUTED}44` }} />
      </div>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, width: 72, flex: 'none' }}>{r.label}</span>
          <div style={{ flex: 1, height: 8, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${(r.v / memBf16) * p * 100}%`, minWidth: 2, height: '100%', background: r.color }} />
          </div>
          <span style={{ fontFamily: mono, fontSize: 8, color: INK, width: 46, textAlign: 'right', flex: 'none' }}>
            {r.v.toFixed(2)} GB
          </span>
        </div>
      ))}
      <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
        {tr(locale, '* 假设 embedding/head/vision 也 int4（未实测）。', '* assumes embeddings/head/vision are int4 too (not measured).')}
      </span>
    </div>
  );
}

function Generations({ p, locale }: { p: number; locale: 'zh' | 'en' }) {
  const b = Q.generations['bf16'] ?? '';
  const q4 = Q.generations['int4 group 64'] ?? '';
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 10 }}>
      {[
        { label: 'bf16', text: b, color: PINK },
        { label: 'int4 g64', text: q4, color: TEAL },
      ].map((g) => (
        <div
          key={g.label}
          style={{
            flex: 1,
            minWidth: 0,
            border: `1px solid ${LINE}`,
            borderRadius: 6,
            background: '#0A0F16',
            padding: '7px 9px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Chip text={g.label} color={g.color} />
            <Label>“The universe is”</Label>
          </div>
          <span style={{ fontSize: 9.5, lineHeight: 1.45, color: '#C9D2E0', opacity: p }}>
            {g.text}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DistillQuantScene({ locale = 'zh' }: SceneProps) {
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
          'teacher 先输出概率分布；温度 T=4 把 80/20 软化成 48/34/14，6 和 1 的相似度被保留。',
          'The teacher emits a distribution; T=4 softens 80/20 into 48/34/14, preserving the 6↔1 similarity.',
        )
      : stage === 2
        ? tr(
            locale,
            '同一个 1,210 参数的学生：只学 one-hot 得 94.2%，学软目标得 96.9%——软目标把暗知识传了过去。',
            'Same 1,210-param student: one-hot gets 94.2%, soft targets get 96.9% — dark knowledge transferred.',
          )
        : stage === 3
          ? tr(
              locale,
              '整模型量化：Qwen3.5-0.8B-Base bf16 PPL 14.38；int8 14.38，int4 分组 17.17（+19%），per-tensor 3.5e6。',
              'Full-model PTQ: Qwen3.5-0.8B-Base bf16 PPL 14.38; int8 14.38, int4 group 17.17 (+19%), per-tensor 3.5e6.',
            )
          : tr(
              locale,
              '只量化 LM Linear（58.3% 参数），体积 1.71→0.98 GB；int4 分组生成仍连贯，per-tensor 直接崩。',
              'Only LM Linears are quantized (58.3% of params): 1.71→0.98 GB; group int4 stays coherent, per-tensor collapses.',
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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.9</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '蒸馏与量化 · 软目标与 4-bit 的真实代价', 'distillation & quantization · soft targets and the real cost of 4-bit')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          digits KD + full Qwen3.5-0.8B PTQ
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
          <DistillPanel active={stage === 1} p={p1} locale={locale} />
          <StudentPanel active={stage === 2} p={p2} locale={locale} />
        </div>

        <div
          style={{
            flex: 0.9,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: PANEL,
            border: `1px solid ${stage === 3 ? TEAL : LINE}`,
            borderRadius: 10,
            padding: '9px 14px',
            opacity: stage === 3 ? 1 : 0.7,
          }}
        >
          <Header
            title="FULL PTQ"
            big={PPL(qs('int4 group 64').ppl)}
            unit="PPL"
            sub="Qwen3.5-0.8B-Base · 4K tokens"
          />
          <PplTable p={p3} locale={locale} />
          <Coverage p={p3} locale={locale} />
        </div>

        <div
          style={{
            flex: 1.02,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: PANEL,
            border: `1px solid ${stage === 4 ? WARM : LINE}`,
            borderRadius: 10,
            padding: '9px 14px',
            opacity: stage === 4 ? 1 : 0.7,
          }}
        >
          <Header
            title="GENERATION"
            big={memInt4.toFixed(2)}
            unit="GB"
            sub={tr(locale, '58.3% 参数 int4 · bf16 1.71 GB', '58.3% params int4 · bf16 1.71 GB')}
          />
          <Generations p={p4} locale={locale} />
          <div style={{ width: 286, flex: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 8.5 }}>
              <span style={{ color: MUTED }}>int8 g128</span>
              <span style={{ color: ACCENT }}>{pplDelta('int8 group 128')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 8.5 }}>
              <span style={{ color: MUTED }}>int4 g64</span>
              <span style={{ color: TEAL }}>{pplDelta('int4 group 64')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 8.5 }}>
              <span style={{ color: MUTED }}>int4 per-tensor</span>
              <span style={{ color: WARM }}>×245k</span>
            </div>
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
              {tr(
                locale,
                '分组 scale 是刚需；embedding/head/norm/vision 仍 bf16，所以只缩 1.75×。',
                'Group scales are essential; embeddings/head/norms/vision stay bf16, so this is 1.75×, not 4×.',
              )}
            </span>
            <div style={{ display: 'flex', gap: 5, marginTop: 2 }}>
              <Chip text="GPTQ" color={VIOLET} />
              <Chip text="AWQ" color={TEAL} />
              <Chip text="int8 free" color={ACCENT} />
            </div>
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
              background: stage === 4 ? WARM : stage === 3 ? TEAL : stage === 2 ? ACCENT : TEAL,
              flex: 'none',
            }}
          />
          <span style={{ fontSize: 12, lineHeight: 1.4, color: '#C9D2E0', minWidth: 0 }}>{caption}</span>
        </div>

        <div style={{ flex: 'none', fontFamily: mono, fontSize: 8, color: MUTED, opacity: 0.85 }}>
          {tr(
            locale,
            'code: PyTorch KD + full-model PTQ · 真值：digits MLP 蒸馏 + 整模型 Qwen3.5-0.8B-Base perplexity',
            'code: PyTorch KD + full-model PTQ · truth: digits MLP KD + full Qwen3.5-0.8B-Base perplexity',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
