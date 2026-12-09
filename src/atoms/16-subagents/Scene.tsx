import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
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

type Sub = {
  name: string;
  tool: string;
  task: { zh: string; en: string };
  summary: { zh: string; en: string };
  color: string;
};
const SUBS: Sub[] = [
  {
    name: 'research',
    tool: 'web_search',
    task: { zh: '调研市场数据', en: 'gather market data' },
    summary: { zh: '市场要点 ×6', en: '6 key points' },
    color: ACCENT,
  },
  {
    name: 'write',
    tool: 'render.py',
    task: { zh: '撰写简报草稿', en: 'draft the brief' },
    summary: { zh: 'draft.md', en: 'draft.md' },
    color: WARM,
  },
  {
    name: 'verify',
    tool: 'run_tests',
    task: { zh: '核对数据与引用', en: 'check data & citations' },
    summary: { zh: 'checks ✓', en: 'checks ✓' },
    color: TEAL,
  },
];

function SubCard({
  sub,
  on,
  summary,
  locale,
}: {
  sub: Sub;
  on: boolean;
  summary: number;
  locale: Locale;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        background: on ? '#121C2E' : PANEL,
        border: `1px dashed ${on ? sub.color : LINE}`,
        borderRadius: 10,
        padding: 10,
        opacity: on ? 1 : 0.6,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 6,
          minWidth: 0,
        }}
      >
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            color: on ? sub.color : INK,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub.name}
        </span>
        <span
          style={{
            flex: 'none',
            fontFamily: mono,
            fontSize: 9,
            color: MUTED,
            whiteSpace: 'nowrap',
          }}
        >
          isolated
        </span>
      </div>
      <div
        style={{
          fontFamily: mono,
          fontSize: 10,
          color: MUTED,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        tools: <span style={{ color: INK }}>{sub.tool}</span>
      </div>
      <div
        style={{
          fontFamily: mono,
          fontSize: 10,
          color: TEAL,
          opacity: 0.7,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        ↺ {tr(locale, '自己的循环', 'own loop')}
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          background: '#0B1220',
          border: `1px solid ${LINE}`,
          borderRadius: 7,
          padding: '6px 7px',
          fontFamily: mono,
          fontSize: 9,
          color: MUTED,
          overflow: 'hidden',
        }}
      >
        <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          task: <span style={{ color: INK }}>{sub.task[locale]}</span>
        </div>
        <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          ↳ thought → tool → obs
        </div>
        <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          ↳ …
        </div>
      </div>
      <div
        style={{
          marginTop: 'auto',
          opacity: summary,
          transform: `translateY(${(1 - summary) * 4}px)`,
          background: '#0B1A14',
          border: `1px solid ${TEAL}55`,
          borderRadius: 7,
          padding: '5px 7px',
          fontFamily: mono,
          fontSize: 10,
          color: TEAL,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        summary: {sub.summary[locale]}
      </div>
    </div>
  );
}

export function SubagentsScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const spawnIn = reveal(frame, 100, 14);
  const summaryIn = reveal(frame, 190, 16);
  const ctxPct = 14 + summaryIn * 8;

  const task = tr(
    locale,
    '写一份有数据支撑的市场简报',
    'Write a market brief backed by data',
  );

  const caption =
    stage === 1
      ? tr(
          locale,
          '单个 agent 的上下文有限：任务一长就臃肿、跑偏、被无关细节稀释；拆开上下文就是「上下文工程」',
          'A single agent’s context is finite: long tasks bloat, drift, and get diluted by irrelevant detail; splitting context is context engineering',
        )
      : stage === 2
        ? tr(
            locale,
            'orchestrator 拆解任务，为每个子任务 spawn 一个子代理：全新隔离的上下文 + 只给它需要的工具',
            'The orchestrator decomposes the task and spawns a subagent per subtask: a fresh isolated context + only the tools it needs',
          )
        : stage === 3
          ? tr(
              locale,
              '子代理并行跑各自的多步循环，主上下文全程干净；回来的只是压缩摘要，不是整段 transcript',
              'Subagents run their own loops in parallel while the main context stays clean; what comes back is a compressed summary, not the transcript',
            )
          : tr(
              locale,
              '形态：orchestrator-workers / 流水线 / 并行 / 互相验证；A2A 管 agent↔agent、MCP 管 agent↔tool；换来并行与隔离，代价是协调与成本',
              'Shapes: orchestrator-workers / pipeline / parallel / cross-verification; A2A is agent↔agent, MCP is agent↔tool; you trade coordination cost for parallelism and isolation',
            );

  const dotColor = stage === 3 ? TEAL : stage === 4 ? ACCENT : MUTED;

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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.7</span>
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
            {tr(locale, '子代理 / 多智能体', 'Subagents / multi-agent')}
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
          {tr(locale, 'context isolation · A2A agent↔agent', 'context isolation · A2A agent↔agent')}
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
              fontSize: 11,
              color: MUTED,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '1 主 + 3 子', '1 main + 3 subs')}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* ORCHESTRATOR */}
          <div
            style={{
              flex: 'none',
              background: PANEL,
              border: `1px solid ${stage >= 2 ? ACCENT : LINE}`,
              borderRadius: 10,
              padding: 11,
              boxShadow: stage >= 2 ? `0 0 0 1px ${ACCENT}22, 0 10px 24px ${ACCENT}18` : 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 8,
                minWidth: 0,
              }}
            >
              <span style={{ fontFamily: mono, fontSize: 12, letterSpacing: 1, color: ACCENT, flex: 'none' }}>
                ORCHESTRATOR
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
                {tr(locale, '主 agent · 计划 + 摘要', 'main agent · plan + summaries')}
              </span>
              <span
                style={{
                  marginLeft: 'auto',
                  flex: 'none',
                  fontFamily: mono,
                  fontSize: 9,
                  color: MUTED,
                  border: `1px solid ${LINE}`,
                  borderRadius: 999,
                  padding: '2px 7px',
                  whiteSpace: 'nowrap',
                }}
              >
                A2A
              </span>
            </div>
            <div
              style={{
                marginTop: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                minWidth: 0,
              }}
            >
              <span style={{ fontFamily: mono, fontSize: 10, color: MUTED, flex: 'none' }}>
                main_ctx
              </span>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: 5,
                  borderRadius: 3,
                  background: LINE,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${ctxPct}%`,
                    height: '100%',
                    background: ACCENT,
                  }}
                />
              </div>
              <span
                style={{
                  flex: 'none',
                  fontFamily: mono,
                  fontSize: 10,
                  color: MUTED,
                  whiteSpace: 'nowrap',
                }}
              >
                {Math.round(ctxPct)}% · {tr(locale, '保持小', 'stays small')}
              </span>
            </div>
          </div>

          {/* spawn / summary arrows */}
          <div style={{ flex: 'none', display: 'flex', gap: 8 }}>
            {SUBS.map((s) => {
              const back = stage >= 3;
              return (
                <div
                  key={s.name}
                  style={{
                    flex: '1 1 0',
                    minWidth: 0,
                    textAlign: 'center',
                    fontFamily: mono,
                    fontSize: 10,
                    color: back ? TEAL : ACCENT,
                    opacity: stage >= 2 ? spawnIn : 0.25,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {back
                    ? `↑ ${tr(locale, '摘要', 'summary')}`
                    : `↓ ${tr(locale, '子任务', 'subtask')}`}
                </div>
              );
            })}
          </div>

          {/* SUBAGENTS */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
            {SUBS.map((s) => (
              <SubCard key={s.name} sub={s} on={stage >= 2} summary={summaryIn} locale={locale} />
            ))}
          </div>

          {/* patterns */}
          <div
            style={{
              flex: 'none',
              borderTop: `1px solid ${LINE}`,
              paddingTop: 9,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontFamily: mono,
                fontSize: 10,
                letterSpacing: 1,
                color: MUTED,
                flex: 'none',
              }}
            >
              patterns
            </span>
            {['orchestrator-workers', 'pipeline', 'parallel', 'verify'].map((p) => (
              <span
                key={p}
                style={{
                  fontFamily: mono,
                  fontSize: 10,
                  color: MUTED,
                  border: `1px solid ${LINE}`,
                  borderRadius: 6,
                  padding: '2px 7px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}
              >
                {p}
              </span>
            ))}
            <span
              style={{
                marginLeft: 'auto',
                fontFamily: mono,
                fontSize: 10,
                color: stage === 4 ? ACCENT : MUTED,
                opacity: stage === 4 ? 1 : 0.5,
                whiteSpace: 'nowrap',
                flex: 'none',
              }}
            >
              {tr(locale, 'A2A agent↔agent · MCP agent↔tool', 'A2A agent↔agent · MCP agent↔tool')}
            </span>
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
        </div>
      </div>
    </AbsoluteFill>
  );
}
