import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { AGENT_RUN } from '../../data/agentRun';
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
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type Pt = [number, number];
type Edge = { id: string; p0: Pt; p1: Pt; p2: Pt; color: string };

const bezier = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
};

const NODES = [
  {
    id: 'context',
    label: 'CONTEXT',
    sub: { zh: 'system · 工具 · 记忆 · 历史', en: 'system · tools · memory · history' },
    x: 24,
    y: 19,
    color: ACCENT,
  },
  {
    id: 'tools',
    label: 'TOOLS',
    sub: { zh: 'read_file · edit_file · run_tests', en: 'read_file · edit_file · run_tests' },
    x: 76,
    y: 19,
    color: ACCENT,
  },
  {
    id: 'policy',
    label: 'POLICY',
    sub: { zh: 'allow / deny · 沙箱', en: 'allow / deny · sandbox' },
    x: 85,
    y: 52,
    color: WARM,
  },
  {
    id: 'execute',
    label: 'EXECUTE',
    sub: { zh: '隔离执行', en: 'isolated run' },
    x: 68,
    y: 82,
    color: ACCENT,
  },
  {
    id: 'trace',
    label: 'TRACE',
    sub: { zh: '事件 · 回放', en: 'events · replay' },
    x: 32,
    y: 82,
    color: TEAL,
  },
] as const;

const EDGES: Edge[] = [
  { id: 'ctx', p0: [24, 19], p1: [34, 32], p2: [46, 44], color: ACCENT },
  { id: 'propose', p0: [54, 44], p1: [66, 30], p2: [76, 19], color: ACCENT },
  { id: 'gate', p0: [80, 24], p1: [87, 36], p2: [85, 52], color: WARM },
  { id: 'run', p0: [85, 58], p1: [80, 74], p2: [68, 82], color: ACCENT },
  { id: 'trail', p0: [62, 84], p1: [50, 90], p2: [32, 82], color: TEAL },
  { id: 'back', p0: [28, 76], p1: [17, 48], p2: [24, 19], color: ACCENT },
];

const ACTIVE_EDGES: Record<number, string[]> = {
  1: ['ctx'],
  2: ['propose'],
  3: ['gate', 'run'],
  4: ['trail', 'back'],
};

const STAGE_START: Record<number, number> = { 1: 10, 2: 100, 3: 190, 4: 255 };

function NodeCard({
  node,
  active,
  locale,
}: {
  node: (typeof NODES)[number];
  active: boolean;
  locale: Locale;
}) {
  const { color } = node;
  return (
    <div
      style={{
        position: 'absolute',
        left: `${node.x}%`,
        top: `${node.y}%`,
        transform: 'translate(-50%,-50%)',
        width: '24%',
        minWidth: 106,
        maxWidth: 190,
        opacity: active ? 1 : 0.5,
      }}
    >
      <div
        style={{
          background: PANEL,
          border: `1px solid ${active ? color : LINE}`,
          borderRadius: 10,
          padding: '9px 10px',
          minWidth: 0,
          boxShadow: active ? `0 0 0 1px ${color}22, 0 10px 26px ${color}22` : 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: mono,
            fontSize: 11,
            letterSpacing: 1,
            color: active ? color : MUTED,
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: active ? color : LINE,
              flex: 'none',
            }}
          />
          {node.label}
        </div>
        <div
          style={{
            marginTop: 4,
            fontSize: 11,
            lineHeight: 1.35,
            color: MUTED,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {node.sub[locale]}
        </div>
      </div>
    </div>
  );
}

export function HarnessScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 245 ? 3 : 4;
  const agentStep = stage >= 4 ? 2 : 1;
  const activeEdges = ACTIVE_EDGES[stage];
  const glow = stage >= 2 ? 0.5 + 0.5 * Math.sin(frame / 12) : 0.2;

  const isActive = (id: string) =>
    (id === 'context' && (stage === 1 || stage === 4)) ||
    (id === 'tools' && stage === 2) ||
    (id === 'policy' && stage === 3) ||
    (id === 'execute' && stage === 3) ||
    (id === 'trace' && stage === 4);

  const task = tr(
    locale,
    '修好 tests/test_auth.py 里失败的测试',
    'Fix the failing test in tests/test_auth.py',
  );

  const callIn = reveal(frame, 100, 18);
  const finalIn = reveal(frame, 270, 18);

  const events = [
    { at: 130, text: `run_tests → ${AGENT_RUN.importError.split(': ')[0]}`, color: WARM },
    { at: 195, text: tr(locale, '策略：放行', 'policy: allow'), color: ACCENT },
    { at: 250, text: `edit_file → ${AGENT_RUN.editResult.split(' (')[0].replace('auth.py ', '')}`, color: TEAL },
    { at: 285, text: `tests: ${AGENT_RUN.passResult}`, color: TEAL },
  ];

  const caption =
    stage === 1
      ? tr(
          locale,
          '任务是输入；harness 把 system、工具、记忆和历史拼成上下文',
          'The task is input; the harness assembles system, tools, memory, and history into context',
        )
      : stage === 2
        ? tr(
            locale,
            '模型只输出提案：文本或 tool_call；它不碰文件、不执行命令',
            'The model only proposes: text or a tool_call — it never touches files or runs commands',
          )
        : stage === 3
          ? tr(
              locale,
              '策略门先查权限和沙箱；通过后才在隔离环境里执行工具',
              'The policy gate checks permission and sandbox first; only then does the tool run in isolation',
            )
          : tr(
              locale,
              'observation 写回上下文，事件进 trace；循环有步数上限，防止跑飞',
              'The observation returns to context and events go to trace; a step budget keeps the loop bounded',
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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>
            5.4
          </span>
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
            {tr(locale, 'Harness：模型循环的外壳', 'Harness: the shell around the loop')}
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
            '任务 → 上下文 → 提案 → 权限 → 执行 → trace',
            'task → ctx → propose → gate → run → trace',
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
            <span style={{ color: INK, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {task}
            </span>
          </div>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 12,
              color: stage === 3 ? WARM : stage === 4 ? TEAL : ACCENT,
            }}
          >
            step {agentStep}/8
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: 760, height: '100%' }}>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            >
              <circle
                cx="50"
                cy="50"
                r="31"
                fill="none"
                stroke={LINE}
                strokeDasharray="2 4"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                opacity={0.5}
              />
              {EDGES.map((edge) => {
                const active = activeEdges.includes(edge.id);
                return (
                  <path
                    key={edge.id}
                    d={`M ${edge.p0[0]} ${edge.p0[1]} Q ${edge.p1[0]} ${edge.p1[1]} ${edge.p2[0]} ${edge.p2[1]}`}
                    fill="none"
                    stroke={active ? edge.color : LINE}
                    strokeWidth={active ? 2 : 1.25}
                    strokeOpacity={active ? 0.95 : 0.55}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>

            {NODES.map((node) => (
              <NodeCard key={node.id} node={node} active={isActive(node.id)} locale={locale} />
            ))}

            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%,-50%)',
                width: '30%',
                maxWidth: 200,
                aspectRatio: '1',
                borderRadius: '50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                textAlign: 'center',
                background: `radial-gradient(circle at 50% 40%, ${PANEL}, ${BG} 72%)`,
                border: `1px solid ${stage >= 2 ? ACCENT : LINE}`,
                boxShadow: `0 0 ${34 + 18 * glow}px rgba(76,125,255,${0.18 + 0.22 * glow})`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: '-9%',
                  border: '1px dashed rgba(76,125,255,0.24)',
                  borderRadius: '50%',
                }}
              />
              <div
                style={{
                  fontFamily: mono,
                  fontSize: 12,
                  letterSpacing: 2,
                  color: stage >= 2 ? ACCENT : MUTED,
                }}
              >
                MODEL
              </div>
              <div style={{ fontSize: 11, color: MUTED }}>
                {tr(locale, '只提案', 'proposes only')}
              </div>
            </div>

            {activeEdges.map((id, i) => {
              const edge = EDGES.find((e) => e.id === id);
              if (!edge) return null;
              const start = STAGE_START[stage];
              const phase =
                frame < start ? 0 : ((frame - start) / 70 + i * 0.45) % 1;
              const [x, y] = bezier(edge.p0, edge.p1, edge.p2, easeOut(phase));
              const opacity = frame < start ? 0 : Math.sin(Math.PI * phase);
              return (
                <div
                  key={id}
                  style={{
                    position: 'absolute',
                    left: `${x}%`,
                    top: `${y}%`,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: edge.color,
                    boxShadow: `0 0 12px ${edge.color}`,
                    transform: 'translate(-50%,-50%)',
                    opacity,
                  }}
                />
              );
            })}

            {callIn > 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '29%',
                  transform: `translate(-50%,-50%) translateY(${(1 - callIn) * 6}px)`,
                  opacity: callIn,
                  background: PANEL,
                  border: `1px solid ${ACCENT}`,
                  borderRadius: 8,
                  padding: '6px 9px',
                  fontFamily: mono,
                  fontSize: 11,
                  color: INK,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '46%',
                }}
              >
                <span style={{ color: MUTED }}>tool_call </span>
                run_tests(&quot;tests/test_auth.py&quot;)
              </div>
            )}

            {finalIn > 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '67%',
                  transform: `translate(-50%,-50%) translateY(${(1 - finalIn) * 6}px)`,
                  opacity: finalIn,
                  background: PANEL,
                  border: `1px solid ${TEAL}`,
                  borderRadius: 999,
                  padding: '5px 10px',
                  fontFamily: mono,
                  fontSize: 11,
                  color: TEAL,
                }}
              >
                final ✓ fixed
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: mono,
              fontSize: 11,
              letterSpacing: 1,
              color: MUTED,
              flex: 'none',
            }}
          >
            trace
          </span>
          {events.map((event) => {
            const t = reveal(frame, event.at, 14);
            return (
              <span
                key={event.text}
                style={{
                  opacity: t,
                  transform: `translateY(${(1 - t) * 5}px)`,
                  fontFamily: mono,
                  fontSize: 11,
                  color: event.color,
                  background: PANEL,
                  border: `1px solid ${event.color}33`,
                  borderRadius: 6,
                  padding: '3px 7px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}
              >
                {event.text}
              </span>
            );
          })}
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
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
}
