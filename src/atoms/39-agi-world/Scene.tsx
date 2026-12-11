import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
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

function Chip({ text, color }: { text: string; color: string }) {
  return (
    <span
      style={{
        flex: 'none',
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

// The active chip label needs the locale; kept local to the scene below.
function useT(locale: 'en' | 'zh') {
  return (zh: string, en: string) => (locale === 'zh' ? zh : en);
}

function AxisMap({ locale }: { locale: 'en' | 'zh' }) {
  const t = useT(locale);
  const pts: Array<[number, number, string, string]> = [
    [160, 194, 'single-task model', t('单任务模型', 'single-task model')],
    [330, 204, 'chat LLM', t('聊天 LLM', 'chat LLM')],
    [388, 164, 'coding agent', t('编码 agent', 'coding agent')],
    [292, 112, 'embodied robot', t('具身机器人', 'embodied robot')],
    [470, 86, 'AGI?', 'AGI?'],
  ];
  return (
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED }}>
        ↑ {t('自主性 / 跨度', 'autonomy / horizon')}
      </span>
      <div style={{ flex: 1, minHeight: 0 }}>
      <svg viewBox="0 0 560 260" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
      <line x1="110" y1="220" x2="542" y2="220" stroke={LINE} />
      <line x1="110" y1="28" x2="110" y2="220" stroke={LINE} />
      <line x1="320" y1="28" x2="320" y2="220" stroke={`${LINE}88`} strokeDasharray="3 5" />
      <line x1="110" y1="124" x2="542" y2="124" stroke={`${LINE}88`} strokeDasharray="3 5" />
      <text x="326" y="250" textAnchor="middle" fontFamily={mono} fontSize="10.5" fill={MUTED}>
        {t('任务广度', 'task breadth')} →
      </text>
      <text x="112" y="234" fontFamily={mono} fontSize="9" fill={MUTED}>{t('窄', 'narrow')}</text>
      <text x="536" y="234" textAnchor="end" fontFamily={mono} fontSize="9" fill={MUTED}>{t('广', 'broad')}</text>
      <text x="116" y="216" fontFamily={mono} fontSize="9" fill={MUTED}>{t('工具', 'tool')}</text>
      <text x="116" y="36" fontFamily={mono} fontSize="9" fill={MUTED}>{t('自驱', 'self-directed')}</text>
      <rect x="360" y="42" width="170" height="126" rx="12" fill={`${ACCENT}0C`} stroke={`${ACCENT}88`} strokeDasharray="5 4" />
      <text x="382" y="61" fontFamily={mono} fontSize="10" fill={ACCENT}>
        {t('AGI? · 定义决定门槛', 'AGI? · bar depends on definition')}
      </text>
      {pts.map(([x, y, , label]) => (
        <g key={label}>
          <circle cx={x} cy={y} r="4.5" fill={ACCENT} />
          <text x={x + 9} y={y + 4} fontFamily={mono} fontSize="10.5" fill={INK}>
            {label}
          </text>
        </g>
      ))}
      <text x="110" y="18" fontFamily={mono} fontSize="9.5" fill={MUTED}>
        {t('位置是示意，不是测量值', 'positions are illustrative, not measured')}
      </text>
      </svg>
      </div>
    </div>
  );
}

function Term({ tag, sub, body, color }: { tag: string; sub: string; body: string; color: string }) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        borderRadius: 9,
        border: `1px solid ${color}44`,
        background: `${color}0A`,
        padding: '8px 10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
        <span style={{ fontFamily: mono, fontSize: 14, color }}>{tag}</span>
        <span style={{ fontFamily: mono, fontSize: 10, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
      </div>
      <span style={{ fontSize: 12, color: INK, lineHeight: 1.35 }}>{body}</span>
    </div>
  );
}

function FlowBox({ label, sub, color }: { label: string; sub: string; color: string }) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        borderRadius: 8,
        border: `1px solid ${color}55`,
        background: `${color}10`,
        padding: '8px 6px',
        textAlign: 'center',
      }}
    >
      <span style={{ fontFamily: mono, fontSize: 12, color }}>{label}</span>
      <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
    </div>
  );
}

export function AgiWorldScene({ locale = 'zh' }: SceneProps) {
  const t = useT(locale);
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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>7.2</span>
          <span style={{ fontSize: 22, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {t('AGI、具身与世界模型', 'AGI, embodiment, and world models')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {t('术语 · 闭环 · 证据', 'terms · loops · evidence')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE }} />

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* terms + axes */}
        <div style={{ flex: 1.08, minHeight: 0, display: 'flex', gap: 10, opacity: ghost(p1) * (step === 0 ? 1 : 0.82) }}>
          <Card
            title={t('能力地图', 'CAPABILITY MAP')}
            sub={t('广度 × 自主性', 'breadth × autonomy')}
            color={ACCENT}
            active={step === 0}
            style={{ flex: 1.15 }}
          >
            <AxisMap locale={locale} />
          </Card>
          <Card
            title={t('三个标签', 'THREE LABELS')}
            sub={t('不是三个开关', 'not three switches')}
            color={VIOLET}
            active={step === 0}
            style={{ flex: 1 }}
          >
            <Term
              tag="ANI"
              sub={t('窄', 'narrow')}
              color={TEAL}
              body={t('在固定任务上很强，换任务就脆；今天的生产系统大多在这里。', 'Strong on a fixed task, brittle outside it; most production systems live here today.')}
            />
            <Term
              tag="AGI"
              sub={t('通用', 'general')}
              color={VIOLET}
              body={t('新任务、可迁移、能自主推进；没有公认的门槛，定义本身就是争论。', 'New tasks, transfer, self-directed progress; no agreed bar — the definition is the debate.')}
            />
            <Term
              tag="ASI"
              sub={t('超人类', 'superhuman')}
              color={ROSE}
              body={t('在几乎所有维度超过人类；目前是推测性的目标，不是可测事实。', 'Beyond humans on nearly every axis; a speculative target, not a measurable fact.')}
            />
          </Card>
        </div>

        {/* embodied + world model */}
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10 }}>
          <Card
            title={t('具身智能', 'EMBODIED AI')}
            sub={t('感知 → 行动', 'perception → action')}
            color={TEAL}
            active={step === 1}
            style={{ flex: 1, opacity: ghost(p2) * (step === 1 ? 1 : 0.8) }}
          >
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 7, justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <FlowBox label={t('世界', 'world')} sub="state" color={MUTED} />
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
                <FlowBox label={t('传感器', 'sensors')} sub="observe" color={TEAL} />
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
                <FlowBox label={t('策略', 'policy')} sub="π(a|s)" color={ACCENT} />
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
                <FlowBox label={t('执行器', 'actuators')} sub="act" color={MUTED} />
              </div>
              <div style={{ fontFamily: mono, fontSize: 10, color: MUTED, textAlign: 'center' }}>
                ↺ {t('行动改变世界，再变成下一次观测', 'actions change the world, then become the next observation')}
              </div>
              <span style={{ fontSize: 12, color: INK, lineHeight: 1.35 }}>
                {t(
                  '模型不是具身；闭环才是。sim2real、延迟、安全都在环里。',
                  'The model is not embodied; the loop is. sim2real, latency, and safety live inside it.',
                )}
              </span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text="sim2real" color={TEAL} />
                <Chip text={t('安全', 'safety')} color={TEAL} />
                <Chip text={t('机器人 / 工具', 'robot / tools')} color={MUTED} />
              </div>
            </div>
          </Card>

          <Card
            title={t('世界模型', 'WORLD MODEL')}
            sub={t('预测 → 规划', 'predict → plan')}
            color={VIOLET}
            active={step === 2}
            style={{ flex: 1, opacity: ghost(p3) * (step === 2 ? 1 : 0.8) }}
          >
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 7, justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <FlowBox label="sₜ" sub="state" color={MUTED} />
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
                <FlowBox label="p(sₜ₊₁|sₜ,aₜ)" sub="learn" color={VIOLET} />
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
                <FlowBox label={t('想象 rollout', 'imagine')} sub="rollout" color={ACCENT} />
                <span style={{ fontFamily: mono, fontSize: 14, color: MUTED }}>→</span>
                <FlowBox label={t('规划 / 行动', 'plan / act')} sub="do" color={WARM} />
              </div>
              <div style={{ fontFamily: mono, fontSize: 10, color: MUTED, textAlign: 'center' }}>
                ↺ {t('在想象里试，再回到真实世界', 'try it in imagination, then return to the world')}
              </div>
              <span style={{ fontSize: 12, color: INK, lineHeight: 1.35 }}>
                {t(
                  '能预测不等于能规划：误差会累积，学到的世界也可能不真。',
                  'Prediction is not planning: errors compound, and a learned world may be wrong.',
                )}
              </span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text={t('扩散 6.3', 'diffusion 6.3')} color={VIOLET} />
                <Chip text={t('自回归 2.4', 'AR 2.4')} color={VIOLET} />
                <Chip text={t('复合误差', 'compounding error')} color={MUTED} />
              </div>
            </div>
          </Card>
        </div>

        {/* evidence */}
        <Card
          title={t('证据清单', 'EVIDENCE CHECKLIST')}
          sub={t('什么才算「更通用」', 'what would count as “more general”')}
          color={WARM}
          active={step === 3}
          style={{ flex: 0.78, opacity: ghost(p4) * (step === 3 ? 1 : 0.8) }}
        >
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
            {[
              [t('新任务不重训', 'new tasks, no retrain'), '✓'],
              [t('长时程自主', 'long-horizon autonomy'), '↺'],
              [t('跨领域迁移', 'cross-domain transfer'), '⇄'],
              [t('安全 / 可验证', 'safety / verifiable'), '◇'],
            ].map(([label, icon]) => (
              <div
                key={label}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  borderRadius: 8,
                  border: `1px solid ${LINE}`,
                  background: PANEL,
                  padding: '8px 9px',
                }}
              >
                <span style={{ fontFamily: mono, fontSize: 16, color: WARM }}>{icon}</span>
                <span style={{ fontSize: 12, color: INK, lineHeight: 1.3 }}>{label}</span>
              </div>
            ))}
          </div>
          <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED, lineHeight: 1.4 }}>
            {t(
              'benchmark 是代理：ARC-AGI / OSWorld / 具身仿真；读分数要带 CI、污染与 harness（7.1）。时间表不是事实。',
              'Benchmarks are proxies: ARC-AGI / OSWorld / embodied sims. Read scores with CI, contamination, and the harness (7.1). Timelines are not facts.',
            )}
          </span>
        </Card>
      </div>
    </AbsoluteFill>
  );
}
