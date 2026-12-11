import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import lora from '../../data/lora.json';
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

type Test = { lang: string; src: string; before: string; after: string };
type Data = {
  model: string;
  params: number;
  trainable: number;
  trainable_share: number;
  lora: { r: number; alpha: number; dropout: number; target_modules: string };
  steps: number;
  lr: number;
  seconds: number;
  losses: number[];
  adapter_bytes: number;
  tests: Test[];
};
const DATA = lora as unknown as Data;
const fmt = (n: number) => Math.round(n).toLocaleString();
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const first = DATA.losses[0];
const last = DATA.losses[DATA.losses.length - 1];
const minLoss = Math.min(...DATA.losses);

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
        letterSpacing: 0.5,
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

function Band({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '9px 13px',
        opacity: active ? 1 : 0.55,
      }}
    >
      {children}
    </div>
  );
}

function Header({ title, big, unit, sub }: { title: string; big: string; unit: string; sub: string }) {
  return (
    <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.9, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 24, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 10.5, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function LossCurve({ active }: { active: number }) {
  const W = 240;
  const H = 74;
  const max = Math.max(...DATA.losses) * 1.05;
  const pts = DATA.losses.map((v, i) => [
    (i / (DATA.losses.length - 1)) * W,
    H - (v / max) * H,
  ]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L ${W} ${H} L 0 ${H} Z`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="lora-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TEAL} stopOpacity="0.35" />
          <stop offset="100%" stopColor={TEAL} stopOpacity="0.02" />
        </linearGradient>
        <clipPath id="lora-reveal">
          <rect x="0" y="0" width={W * active} height={H} />
        </clipPath>
      </defs>
      <path d={area} fill="url(#lora-fill)" clipPath="url(#lora-reveal)" />
      <path d={line} fill="none" stroke={TEAL} strokeWidth="1.7" vectorEffect="non-scaling-stroke" clipPath="url(#lora-reveal)" />
    </svg>
  );
}

export function LoraScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);

  const test = locale === 'zh' ? DATA.tests.find((t) => t.lang === 'zh')! : DATA.tests.find((t) => t.lang === 'en')!;
  const share = DATA.trainable_share;

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.8</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, 'LoRA · 只训练小补丁', 'LoRA · train a small patch')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {DATA.model} · PEFT
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '13px 0' }} />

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
          padding: 11,
        }}
      >
        {/* 1 · freeze base + A/B */}
        <Band active={stage === 1}>
          <Header
            title="BASE"
            big={fmt(DATA.params)}
            unit={tr(locale, '参数', 'params')}
            sub={tr(locale, '全部冻结', 'all frozen')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Label color={MUTED}>{tr(locale, '冻结的 W', 'frozen W')}</Label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 12px)', gap: 2 }}>
                {Array.from({ length: 48 }).map((_, i) => (
                  <span key={i} style={{ width: 12, height: 12, borderRadius: 2, background: `${MUTED}22`, border: `1px solid ${MUTED}33`, opacity: p1 }} />
                ))}
              </div>
            </div>
            <span style={{ fontFamily: mono, fontSize: 16, color: MUTED }}>+</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Label color={ACCENT}>B</Label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 14px)', gap: 2 }}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} style={{ width: 14, height: 8, borderRadius: 1, background: `${ACCENT}${i % 3 ? '77' : 'CC'}`, opacity: p1 }} />
                  ))}
                </div>
              </div>
              <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>×</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Label color={WARM}>A</Label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 7px)', gap: 2 }}>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span key={i} style={{ width: 7, height: 8, borderRadius: 1, background: `${WARM}${i % 2 ? '77' : 'CC'}`, opacity: p1 }} />
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Label color={ACCENT}>ΔW = B·A</Label>
              <Label>{tr(locale, '低秩更新', 'low-rank update')}</Label>
              <Chip text={`r=${DATA.lora.r}`} color={TEAL} />
            </div>
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={MUTED}>{tr(locale, '基座不动', 'base stays')}</Label>
            <span style={{ fontFamily: mono, fontSize: 14, color: INK }}>{fmt(DATA.params)}</span>
            <Label>{tr(locale, '只训练 A/B', 'only A/B trainable')}</Label>
            <Label color={TEAL}>{fmt(DATA.trainable)}</Label>
          </div>
        </Band>

        {/* 2 · parameter share */}
        <Band active={stage === 2}>
          <Header
            title="ADAPTER"
            big={pct(share)}
            unit={tr(locale, '可训练', 'trainable')}
            sub={`r ${DATA.lora.r} · α ${DATA.lora.alpha}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', height: 24, borderRadius: 4, overflow: 'hidden', background: '#182230' }}>
              <div style={{ width: `${share * 100 * p2}%`, minWidth: p2 > 0.9 ? 3 : 0, background: TEAL }} />
              <div style={{ flex: 1, background: `${MUTED}33` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={TEAL}>
                {tr(locale, '可训练 ', 'trainable ')}
                {fmt(DATA.trainable)}
              </Label>
              <Label>
                {tr(locale, '总参数 ', 'total ')}
                {fmt(DATA.params)}
              </Label>
              <Label color={TEAL}>{pct(share)}</Label>
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'baseline' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Label>{tr(locale, 'adapter', 'adapter')}</Label>
                <span style={{ fontFamily: mono, fontSize: 14, color: TEAL }}>{(DATA.adapter_bytes / 1e6).toFixed(1)} MB</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Label>{tr(locale, '基座 fp16', 'base fp16')}</Label>
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>{((DATA.params * 2) / 1e9).toFixed(2)} GB</span>
              </div>
            </div>
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>PEFT</Label>
            <Chip text={`r=${DATA.lora.r}`} color={TEAL} filled />
            <Chip text={`α=${DATA.lora.alpha}`} color={WARM} />
            <Label>{tr(locale, 'all-linear', 'all-linear')}</Label>
          </div>
        </Band>

        {/* 3 · train */}
        <Band active={stage === 3}>
          <Header
            title="TRAIN"
            big={`${DATA.steps}`}
            unit={tr(locale, '步', 'steps')}
            sub={`loss ${first} → ${last}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
              <LossCurve active={p3} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Label>{tr(locale, '0', '0')}</Label>
                <Label color={TEAL}>
                  {first} → {last}
                </Label>
                <Label>{DATA.steps}</Label>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Chip text={tr(locale, '原句', 'input')} color={ACCENT} />
                <span style={{ fontFamily: mono, fontSize: 8.7, color: '#C9D2E0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {test.src}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                <Chip text="before" color={PINK} />
                <span style={{ fontFamily: mono, fontSize: 8.5, color: '#9FAABC', lineHeight: 1.3 }}>{test.before}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                <Chip text="after" color={TEAL} filled />
                <span style={{ fontFamily: mono, fontSize: 8.7, color: INK, lineHeight: 1.3 }}>{test.after}</span>
              </div>
            </div>
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={WARM}>{tr(locale, '最低 ', 'min ')}{minLoss}</Label>
            <Chip text={`${DATA.seconds.toFixed(1)} s`} color={WARM} />
            <Label>{tr(locale, '20 对中英样本', '20 bilingual pairs')}</Label>
            <Label>lr {DATA.lr}</Label>
          </div>
        </Band>

        {/* 4 · serve */}
        <Band active={stage === 4}>
          <Header
            title="SERVE"
            big="1"
            unit={tr(locale, '个基座', 'base')}
            sub={tr(locale, '多个 adapter 热插拔', 'swap adapters per task')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '7px 9px', border: `1px solid ${MUTED}`, borderRadius: 6, background: '#0A0F16', opacity: p4 }}>
              <Label color={MUTED}>Qwen3.5-0.8B-Base</Label>
              <span style={{ fontFamily: mono, fontSize: 11, color: INK }}>{(DATA.params * 2 / 1e9).toFixed(2)} GB</span>
              <Label>{tr(locale, '冻结', 'frozen')}</Label>
            </div>
            <span style={{ fontFamily: mono, fontSize: 16, color: MUTED }}>+</span>
            {['support', 'code', 'tone'].map((name, i) => (
              <div
                key={name}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                  padding: '6px 8px',
                  border: `1px solid ${[TEAL, WARM, VIOLET][i]}`,
                  borderRadius: 6,
                  background: '#0A0F16',
                  opacity: p4,
                }}
              >
                <Label color={[TEAL, WARM, VIOLET][i]}>{name}</Label>
                <span style={{ fontFamily: mono, fontSize: 9, color: INK }}>
                  {(DATA.adapter_bytes / 1e6).toFixed(1)} MB
                </span>
              </div>
            ))}
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>{tr(locale, '不复制基座的技能', 'skills, one base')}</Label>
            <Label>{tr(locale, '按任务挂载 / 卸载', 'mount / unmount per task')}</Label>
            <Label color={WARM}>{tr(locale, '容量有限', 'bounded capacity')}</Label>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
