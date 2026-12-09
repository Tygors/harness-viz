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
const PANEL = '#0C1119';
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';
const TEAL = '#5FD0A8';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 16) => clamp01((frame - start) / dur);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// 旋钮在工作流（左）与 Agent（右）之间按步骤平滑移动
const KF: [number, number][] = [
  [0, 16],
  [180, 16],
  [222, 82],
  [250, 82],
  [292, 32],
];
const knobPos = (f: number) => {
  if (f >= 292) return 32;
  for (let i = 0; i < KF.length - 1; i++) {
    const [fa, pa] = KF[i];
    const [fb, pb] = KF[i + 1];
    if (f <= fb) return pa + (pb - pa) * easeOut((f - fa) / (fb - fa));
  }
  return 32;
};

function Pill({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
        border: `1px solid ${color}55`,
        background: `${color}14`,
        borderRadius: 7,
        padding: '5px 9px',
        fontFamily: mono,
        fontSize: 11,
        color: INK,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {children}
    </div>
  );
}

function Arr({ label, up = false, color = MUTED }: { label?: string; up?: boolean; color?: string }) {
  return (
    <div
      style={{
        flex: 'none',
        textAlign: 'center',
        fontFamily: mono,
        fontSize: 11,
        lineHeight: 1.2,
        color,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {up ? '↑' : '↓'}
      {label ? <span style={{ fontSize: 9, marginLeft: 4, color: MUTED }}>{label}</span> : null}
    </div>
  );
}

function Card({
  title,
  sub,
  control,
  color,
  active,
  children,
}: {
  title: string;
  sub: string;
  control: string;
  color: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        background: PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 10,
        padding: 12,
        boxShadow: active ? `0 0 0 1px ${color}22, 0 12px 28px ${color}1c` : 'none',
        opacity: active ? 1 : 0.7,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0, flex: 'none' }}>
        <span
          style={{
            fontFamily: mono,
            fontSize: 12,
            letterSpacing: 1,
            color: active ? color : MUTED,
            flex: 'none',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: 10,
            color: MUTED,
            minWidth: 0,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub}
        </span>
        <span
          style={{
            marginLeft: 'auto',
            flex: 'none',
            fontFamily: mono,
            fontSize: 9,
            color: active ? color : MUTED,
            border: `1px solid ${active ? color : LINE}44`,
            borderRadius: 999,
            padding: '2px 7px',
            whiteSpace: 'nowrap',
          }}
        >
          {control}
        </span>
      </div>
      {children}
    </div>
  );
}

export function WorkflowVsAgentScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const workflowIn = reveal(frame, 12, 18);
  const agentIn = reveal(frame, 186, 20);
  const agentOn = frame >= 186;
  const pos = knobPos(frame);

  const caption =
    stage === 1
      ? tr(
          locale,
          '同一模型、同一套工具；差别只在谁掌握控制流——工作流由代码编排步骤，Agent 由模型在循环里决定下一步',
          'Same model, same tools; the only difference is who owns the control flow — code orchestrates a workflow, the model decides the next step in an agent loop',
        )
      : stage === 2
        ? tr(
            locale,
            '工作流：路径预先写死——链式、路由、并行、编排者；每步可测试、可缓存、可审计，但走不出这张图',
            'Workflow: the path is fixed in code — chaining, routing, parallelization, orchestrator; every step is testable, cacheable, auditable, but it cannot leave the diagram',
          )
        : stage === 3
          ? tr(
              locale,
              'Agent：模型在循环里临场选动作，路径运行时才长出来；更灵活也更贵，错误会累积，需要 harness 兜底',
              'Agent: the model picks actions on the fly in a loop; the path emerges at runtime — flexible but costlier, errors compound, so it needs the harness',
            )
          : tr(
              locale,
              '先找最简方案：单次调用 → 工作流 → 只在任务开放、路径无法写死时才上 Agent；能写死的就别交给模型',
              'Start simplest: single call → workflow → only use an agent when the task is open-ended and the path cannot be predefined; if you can write it, do not hand it over',
            );

  const dotColor = stage === 3 ? WARM : stage === 4 ? TEAL : ACCENT;

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 44,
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
          gap: 16,
          flex: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.2</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '工作流 vs Agent', 'Workflow vs agent')}
          </span>
        </div>
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            color: MUTED,
            flex: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {tr(locale, '谁掌握控制流 · code ↔ model', 'who owns the control flow · code ↔ model')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '18px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 12 }}>
          {/* WORKFLOW */}
          <Card
            title="WORKFLOW"
            sub={tr(locale, '路径写死在代码里', 'path fixed in code')}
            control="code"
            color={ACCENT}
            active={stage <= 2}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 5,
                opacity: workflowIn,
                transform: `translateY(${(1 - workflowIn) * 6}px)`,
              }}
            >
              <Pill color={ACCENT}>input</Pill>
              <Arr />
              <Pill color={ACCENT}>LLM · extract</Pill>
              <Arr />
              <Pill color={WARM}>router</Pill>
              <div style={{ display: 'flex', gap: 8, minWidth: 0 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Pill color={ACCENT}>LLM · A</Pill>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Pill color={ACCENT}>LLM · B</Pill>
                </div>
              </div>
              <Arr label="merge" />
              <Pill color={ACCENT}>compose</Pill>
              <Arr />
              <Pill color={TEAL}>output</Pill>
            </div>
            <span style={{ flex: 'none', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '可测试 · 可缓存 · 可审计', 'testable · cacheable · auditable')}
            </span>
          </Card>

          {/* AGENT */}
          <Card
            title="AGENT"
            sub={tr(locale, '路径运行时才长出来', 'path emerges at runtime')}
            control="model"
            color={WARM}
            active={stage >= 3}
          >
            <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: agentOn ? 'none' : 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontFamily: mono,
                  fontSize: 11,
                  lineHeight: 1.5,
                  color: MUTED,
                  opacity: 1 - agentIn,
                }}
              >
                {tr(locale, '↺ 循环，运行时决定', '↺ a loop, decided at runtime')}
              </div>

              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: agentOn ? 'flex' : 'none',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 5,
                  opacity: agentIn,
                  transform: `translateY(${(1 - agentIn) * 6}px)`,
                }}
              >
                <Pill color={ACCENT}>MODEL · propose</Pill>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontFamily: mono,
                    fontSize: 9,
                    color: MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  <span>↑ observation</span>
                  <span>↓ tool_call</span>
                </div>
                <Pill color={WARM}>host runs tool</Pill>
                <div
                  style={{
                    textAlign: 'center',
                    fontFamily: mono,
                    fontSize: 10,
                    color: TEAL,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  ↺ loop · stop when done
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 6,
                    minWidth: 0,
                  }}
                >
                  {[tr(locale, '步数上限', 'step budget'), 'trace'].map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontFamily: mono,
                        fontSize: 9,
                        color: MUTED,
                        border: `1px solid ${LINE}`,
                        borderRadius: 999,
                        padding: '2px 7px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <span style={{ flex: 'none', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '需要 5.4 harness 兜底', 'needs the 5.4 harness')}
            </span>
          </Card>
        </div>

        {/* 控制流谱：代码 ←→ 模型 */}
        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingTop: 2,
          }}
        >
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 10,
              color: pos < 50 ? ACCENT : MUTED,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '代码写死路径', 'code owns the path')}
          </span>
          <div style={{ position: 'relative', flex: 1, minWidth: 0, height: 18 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                height: 3,
                transform: 'translateY(-50%)',
                borderRadius: 2,
                background: `linear-gradient(90deg, ${ACCENT}66, ${WARM}66)`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: `${pos}%`,
                top: '50%',
                transform: 'translate(-50%,-50%)',
                width: 13,
                height: 13,
                borderRadius: '50%',
                background: pos > 50 ? WARM : ACCENT,
                boxShadow: `0 0 12px ${pos > 50 ? WARM : ACCENT}`,
              }}
            />
          </div>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 10,
              color: pos > 50 ? WARM : MUTED,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '模型临场决定', 'model owns the path')}
          </span>
        </div>

        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            lineHeight: 1.4,
            color: '#C9D2E0',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: dotColor,
              flex: 'none',
            }}
          />
          <span style={{ minWidth: 0 }}>{caption}</span>
          <span
            style={{
              marginLeft: 'auto',
              flex: 'none',
              fontFamily: mono,
              fontSize: 10,
              color: stage === 4 ? TEAL : MUTED,
              opacity: stage === 4 ? 1 : 0.5,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '→ 5.3 ReAct · 5.4 harness', '→ 5.3 ReAct · 5.4 harness')}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
