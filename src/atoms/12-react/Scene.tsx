import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { REACT_LLM, reactAction } from '../../data/reactLlm';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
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

type Row = {
  kind: 'thought' | 'action' | 'observation' | 'final';
  label: string;
  text: string;
  color: string;
  at: number;
};

function CycleNode({
  label,
  sub,
  color,
  on,
}: {
  label: string;
  sub: string;
  color: string;
  on: boolean;
}) {
  return (
    <div
      style={{
        border: `1px solid ${on ? color : LINE}`,
        background: on ? '#121C2E' : PANEL,
        borderRadius: 9,
        padding: '7px 10px',
        opacity: on ? 1 : 0.55,
        boxShadow: on ? `0 0 0 1px ${color}22, 0 8px 20px ${color}18` : 'none',
      }}
    >
      <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1, color: on ? color : MUTED }}>
        {label}
      </div>
      <div
        style={{
          marginTop: 2,
          fontSize: 10,
          color: MUTED,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {sub}
      </div>
    </div>
  );
}

export function ReactScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 175 ? 2 : frame < 245 ? 3 : 4;

  const task = tr(
    locale,
    '修好 tests/test_auth.py 里失败的测试',
    'Fix the failing test in tests/test_auth.py',
  );

  // 真实 Qwen3.5-9B（thinking）轨迹，压缩成 3 个 Thought/Action/Observation 循环 + Final：
  // #1 读文件 → #2 首次改错 → #3 测试 0/5 失败 → #5 改对 → #6 5 passed → #7 Final
  const R = REACT_LLM.rows;
  const g = (n: number) => R.find((r) => r.n === n);
  const rows: Row[] = [
    { kind: 'thought', label: 'Thought', text: g(1)?.thought ?? '', color: ACCENT, at: 98 },
    { kind: 'action', label: 'Action', text: reactAction(g(1)), color: WARM, at: 112 },
    { kind: 'observation', label: 'Observation', text: g(1)?.observation ?? '', color: TEAL, at: 126 },
    { kind: 'thought', label: 'Thought', text: g(2)?.thought ?? '', color: ACCENT, at: 150 },
    { kind: 'action', label: 'Action', text: reactAction(g(2)), color: WARM, at: 164 },
    { kind: 'observation', label: 'Observation', text: g(3)?.observation ?? '', color: TEAL, at: 178 },
    { kind: 'thought', label: 'Thought', text: g(5)?.thought ?? '', color: ACCENT, at: 200 },
    { kind: 'action', label: 'Action', text: reactAction(g(5)), color: WARM, at: 214 },
    { kind: 'observation', label: 'Observation', text: g(6)?.observation ?? '', color: TEAL, at: 228 },
    { kind: 'final', label: 'Final Answer', text: REACT_LLM.final, color: INK, at: 268 },
  ];

  const visible = rows.filter((r) => frame >= r.at - 4);

  const caption =
    stage === 1
      ? tr(
          locale,
          'ReAct 的约定：推理写成 Thought，动作写成 Action，工具结果回填 Observation，三者循环',
          'The ReAct convention: reasoning as a Thought, action as an Action, tool results fed back as Observations — in a loop',
        )
      : stage === 2
        ? tr(
            locale,
            '模型先给出可读的 Thought（为什么这么做），再把选择落成一个 Action；它只提案，不执行',
            'The model states a readable Thought (why), then commits to an Action; it only proposes, it does not execute',
          )
        : stage === 3
          ? tr(
              locale,
              '宿主执行 Action，把 Observation 写回；下一轮 Thought 基于新观察继续——这就是循环',
              'The host runs the Action and writes the Observation back; the next Thought reasons over it — that is the loop',
            )
          : tr(
              locale,
              '模型给出 Final Answer，循环结束；承载上下文、执行、权限与 trace 的，就是 5.4 的 harness',
              'A Final Answer ends the loop; the shell that owns context, execution, permissions, and trace is the harness in 5.4',
            );

  const dotColor = stage === 3 ? TEAL : stage === 4 ? ACCENT : WARM;
  const stepLabel = stage <= 2 ? 1 : stage === 3 ? 2 : 3;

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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.3</span>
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
            {tr(locale, 'Agent / ReAct', 'Agent / ReAct')}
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
          {tr(
            locale,
            'Thought → Action → Observation ↺',
            'Thought → Action → Observation ↺',
          )}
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flex: 'none',
          }}
        >
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: PANEL,
              border: `1px solid ${LINE}`,
              borderRadius: 999,
              padding: '7px 12px',
              fontFamily: mono,
              fontSize: 12,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: MUTED, flex: 'none' }}>task</span>
            <span style={{ color: INK, overflow: 'hidden', textOverflow: 'ellipsis' }}>{task}</span>
          </div>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 12,
              color: stage === 3 ? TEAL : stage === 4 ? ACCENT : WARM,
            }}
          >
            step {stepLabel}/8
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 12 }}>
          <div
            style={{
              flex: 'none',
              width: '26%',
              minWidth: 132,
              maxWidth: 210,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <CycleNode
              label="THOUGHT"
              sub={tr(locale, '为什么', 'why')}
              color={ACCENT}
              on={stage >= 2}
            />
            <div style={{ textAlign: 'center', fontFamily: mono, fontSize: 13, color: MUTED }}>↓</div>
            <CycleNode
              label="ACTION"
              sub={tr(locale, '做什么', 'what')}
              color={WARM}
              on={stage >= 2}
            />
            <div style={{ textAlign: 'center', fontFamily: mono, fontSize: 13, color: MUTED }}>↓</div>
            <CycleNode
              label="OBSERVATION"
              sub={tr(locale, '结果', 'result')}
              color={TEAL}
              on={stage >= 3}
            />
            <div
              style={{
                textAlign: 'center',
                fontFamily: mono,
                fontSize: 10,
                color: stage >= 3 ? TEAL : MUTED,
                opacity: stage >= 3 ? 0.9 : 0.5,
              }}
            >
              ↺ {tr(locale, '回到 Thought', 'back to Thought')}
            </div>
          </div>

          <div
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 7,
              background: PANEL,
              border: `1px solid ${LINE}`,
              borderRadius: 10,
              padding: 12,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 8,
                fontFamily: mono,
                fontSize: 10,
                letterSpacing: 1,
                color: MUTED,
                flex: 'none',
              }}
            >
              <span>scratchpad · {REACT_LLM.short}</span>
              <span style={{ whiteSpace: 'nowrap' }}>Thought · Action · Observation</span>
            </div>

            <div style={{ height: 1, background: LINE, flex: 'none' }} />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
                minHeight: 0,
                overflow: 'hidden',
              }}
            >
              {visible.map((row) => {
                const t = reveal(frame, row.at, 16);
                const isFinal = row.kind === 'final';
                return (
                  <div
                    key={row.label + row.at}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 8,
                      minWidth: 0,
                      opacity: t,
                      transform: `translateY(${(1 - t) * 5}px)`,
                      ...(isFinal
                        ? {
                            marginTop: 2,
                            borderTop: `1px solid ${LINE}`,
                            paddingTop: 8,
                          }
                        : null),
                    }}
                  >
                    <span
                      style={{
                        flex: 'none',
                        fontFamily: mono,
                        fontSize: 10,
                        color: row.color,
                        border: `1px solid ${row.color}44`,
                        background: `${row.color}14`,
                        borderRadius: 5,
                        padding: '2px 6px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.label}
                    </span>
                    <span
                      style={{
                        minWidth: 0,
                        fontFamily: mono,
                        fontSize: 11,
                        lineHeight: 1.45,
                        color: isFinal ? INK : '#C9D2E0',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {row.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            lineHeight: 1.4,
            color: '#C9D2E0',
            flex: 'none',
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
              color: stage === 4 ? ACCENT : MUTED,
              opacity: stage === 4 ? 1 : 0.5,
              whiteSpace: 'nowrap',
            }}
          >
            harness → 5.4
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
