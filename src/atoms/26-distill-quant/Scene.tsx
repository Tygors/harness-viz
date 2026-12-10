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
type Scheme = {
  name: string;
  bits: number;
  group: number | null;
  rel_mse: number;
  rel_fro: number;
  cos: number;
  max_abs: number;
  schemes?: number;
  top8_overlap?: number;
};
type DQData = {
  distill: {
    teacher: { arch: number[]; params: number; val_acc: number };
    student_hard: { arch: number[]; params: number; val_acc: number };
    student_soft: { arch: number[]; params: number; val_acc: number };
    temperature: number;
    alpha: number;
    curves: { teacher: CurvePoint[]; hard: CurvePoint[]; soft: CurvePoint[] };
    example: { label: number; pixels: number[][]; teacher_logits: number[]; teacher: number[]; hard: number[]; soft: number[] };
  };
  quant: {
    repo: string;
    tensors: Record<string, { name: string; shape: number[] }>;
    schemes: { expert_down_proj: Scheme[]; router_gate: Scheme[] };
    model_params: number;
    memory_gb: Record<string, number>;
  };
};

const DATA = dq as unknown as DQData;
const K = DATA.distill;
const Q = DATA.quant;
const EX = K.example;

const PCT = (x: number) => `${(x * 100).toFixed(1)}%`;
const ERR = (x: number) => {
  const v = x * 100;
  return `${v.toFixed(v < 0.01 ? 3 : 2)}%`;
};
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

function QuantMatrix({ p }: { p: number }) {
  const cols = 16;
  const rows = 16;
  const cells = Array.from({ length: rows * cols }, (_, i) => ((i * 37 + 11) % 19) - 9);
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {[0, 1].map((grp) => (
          <div key={grp} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, 6px)`,
                gridAutoRows: '6px',
                gap: 1,
              }}
            >
              {cells.slice(grp * 128, grp * 128 + 128).map((v, i) => (
                <div
                  key={i}
                  style={{
                    borderRadius: 1,
                    background: v === 0 ? '#1A2330' : v > 0 ? `${ACCENT}${v > 5 ? 'ee' : '88'}` : `${WARM}${v < -5 ? 'ee' : '88'}`,
                  }}
                />
              ))}
            </div>
            <span style={{ fontFamily: mono, fontSize: 7, color: MUTED, whiteSpace: 'nowrap' }}>
              s{grp}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Label>{tr('zh', '64 个权重 / 组', '64 weights / group')}</Label>
        <Label color={ACCENT}>q ∈ [-7, 7]</Label>
        <Label color={MUTED}>{tr('zh', '每组 1 个 fp16 scale', '1 fp16 scale per group')}</Label>
        <Label>{tr('zh', '解量化：q × scale', 'dequant: q × scale')}</Label>
      </div>
    </div>
  );
}

function MemoryBars({ p, locale }: { p: number; locale: 'zh' | 'en' }) {
  const rows = [
    { label: 'bf16', v: Q.memory_gb.bf16, color: PINK },
    { label: 'int8', v: Q.memory_gb.int8, color: ACCENT },
    { label: 'int4', v: Q.memory_gb.int4, color: TEAL },
    { label: `int4 g64`, v: Q.memory_gb.int4_group64, color: VIOLET },
  ];
  const max = Q.memory_gb.bf16;
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, width: 54, flex: 'none' }}>{r.label}</span>
          <div style={{ flex: 1, height: 11, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${(r.v / max) * p * 100}%`, minWidth: 2, height: '100%', background: r.color }} />
          </div>
          <span style={{ fontFamily: mono, fontSize: 8.5, color: INK, width: 48, textAlign: 'right', flex: 'none' }}>
            {r.v.toFixed(1)} GB
          </span>
        </div>
      ))}
      <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
        {tr(locale, '35.95B 参数 · 4bit 约为 bf16 的 1/4', '35.95B params · 4bit ≈ 1/4 of bf16')}
      </span>
    </div>
  );
}

function ErrorRows({ p, locale }: { p: number; locale: 'zh' | 'en' }) {
  const rows = [...Q.schemes.expert_down_proj].sort((a, b) => a.rel_mse - b.rel_mse);
  const maxLog = Math.log10(0.131349 / 1e-5);
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Label>{tr(locale, '真实 expert 权重 · rel MSE（对数条）', 'real expert weight · rel MSE (log bars)')}</Label>
      {rows.map((r) => (
        <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, width: 96, flex: 'none' }}>{r.name}</span>
          <div style={{ flex: 1, height: 8, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
            <div
              style={{
                width: `${(Math.max(0.001, Math.log10(r.rel_mse / 1e-5)) / maxLog) * p * 100}%`,
                minWidth: 2,
                height: '100%',
                background: r.bits === 8 ? ACCENT : r.group ? TEAL : WARM,
              }}
            />
          </div>
          <span style={{ fontFamily: mono, fontSize: 8, color: INK, width: 48, textAlign: 'right', flex: 'none' }}>
            {ERR(r.rel_mse)}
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
              '量化是另一条路：35.95B 参数按字节折算 bf16 71.9 GB → int4 18.0 GB；分组 scale 是精度与开销的旋钮。',
              'Quantization is the other route: over all 35.95B params, bf16 71.9 GB → int4 18.0 GB by byte arithmetic; group scales trade overhead for accuracy.',
            )
          : tr(
              locale,
              '误差不是均匀的：第 0 层 expert 权重 int4 分组 64 只有 0.94%，但 router 的 int4 每张量只剩 47% top-8 重合。',
              'Error is uneven: layer-0 expert weights at int4 g64 are 0.94%, but its router at int4 per-tensor keeps only 47% top-8 overlap.',
            );

  const router = Q.schemes.router_gate;
  const rInt8 = router.find((r) => r.name === 'int8 per-tensor')!;
  const rG128 = router.find((r) => r.name === 'int4 group 128')!;
  const rPt = router.find((r) => r.name === 'int4 per-tensor')!;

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
            {tr(locale, '蒸馏与量化 · 把模型变小，同时尽量不掉分', 'distillation & quantization · smaller, less loss')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          scope: digits MLP KD + layer-0 expert/router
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
            title="QUANTIZE"
            big="4×"
            unit={tr(locale, '更小', 'smaller')}
            sub={tr(locale, 'bf16 → int4 + 分组 scale', 'bf16 → int4 + group scales')}
          />
          <MemoryBars p={p3} locale={locale} />
          <div style={{ width: 250, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <QuantMatrix p={p3} />
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED, whiteSpace: 'nowrap' }}>
              {Q.tensors.expert_down_proj.name} · 2048×512 bf16
            </span>
          </div>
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
            title="ERRORS"
            big={ERR(Q.schemes.expert_down_proj.find((r) => r.name === 'int4 group 64')!.rel_mse)}
            unit="int4 g64"
            sub={tr(locale, '第 0 层 expert · rel MSE · 非整模型', 'layer-0 expert · rel MSE · not full model')}
          />
          <ErrorRows p={p4} locale={locale} />
          <div style={{ width: 262, flex: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Label color={VIOLET}>{tr(locale, 'router top-8 重合率', 'router top-8 overlap')}</Label>
            {[
              { label: 'int8 pt', v: rInt8.top8_overlap!, color: ACCENT },
              { label: 'int4 g128', v: rG128.top8_overlap!, color: TEAL },
              { label: 'int4 pt', v: rPt.top8_overlap!, color: WARM },
            ].map((r) => (
              <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, width: 54, flex: 'none' }}>{r.label}</span>
                <div style={{ flex: 1, height: 9, background: '#1A2330', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${r.v * p4 * 100}%`, height: '100%', background: r.color }} />
                </div>
                <span style={{ fontFamily: mono, fontSize: 8, color: r.color, width: 38, textAlign: 'right', flex: 'none' }}>
                  {PCT(r.v)}
                </span>
              </div>
            ))}
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED, whiteSpace: 'nowrap' }}>
              {tr(locale, 'router 最敏感：分组 scale 是刚需', 'router is most sensitive: group scales matter')}
            </span>
            <div style={{ display: 'flex', gap: 5, marginTop: 2 }}>
              <Chip text="FP8" color={TEAL} />
              <Chip text="GPTQ-Int4" color={VIOLET} />
              <Chip text="4bit QLoRA" color={ACCENT} />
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
            'code: PyTorch KD + group-wise int4 · 真值：digits MLP 蒸馏 + 第 0 层 1 expert/router 权重 · 非整模型量化评测',
            'code: PyTorch KD + group-wise int4 · truth: digits MLP KD + one layer-0 expert/router · not a full-model quant eval',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
