import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { AGENT_LLM } from '../../data/agentLlm';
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

const TOOLS = [
  { name: 'read_file', params: 'path', color: ACCENT },
  { name: 'run_tests', params: 'path', color: ACCENT },
  { name: 'edit_file', params: 'path · patch', color: ACCENT },
];

function Column({
  title,
  sub,
  active,
  color,
  children,
}: {
  title: string;
  sub: string;
  active: boolean;
  color: string;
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
        padding: 10,
        boxShadow: active ? `0 0 0 1px ${color}22, 0 10px 24px ${color}18` : 'none',
        opacity: active ? 1 : 0.72,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1, color: active ? color : MUTED }}>
          {title}
        </span>
        <span
          style={{
            fontSize: 10,
            color: MUTED,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub}
        </span>
      </div>
      {children}
    </div>
  );
}

export function ToolUseScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 245 ? 3 : 4;
  const callIn = reveal(frame, 104, 16);
  const execIn = reveal(frame, 190, 14);
  const resultIn = reveal(frame, 214, 14);
  const msg2In = reveal(frame, 128, 14);
  const msg4In = reveal(frame, 258, 16);
  const finalIn = reveal(frame, 276, 16);

  const task = tr(
    locale,
    '修好 tests/test_auth.py 里失败的测试',
    'Fix the failing test in tests/test_auth.py',
  );

  const caption =
    stage === 1
      ? tr(
          locale,
          '工具是一份随请求发出去的 JSON schema：名字、说明、参数；模型据此决定要不要调用',
          'A tool is a JSON schema sent with the request: name, description, parameters. The model uses it to decide',
        )
      : stage === 2
        ? tr(
            locale,
            '模型只回结构化 tool_use：工具名 + 参数；它不执行，也不知道结果',
            'The model returns only a structured tool_use: name + input. It does not run it or know the result',
          )
        : stage === 3
          ? tr(
              locale,
              '宿主先校验 schema 与权限，再在自己的环境里执行；模型全程不碰文件',
              'The host validates schema and permission, then executes in its own environment; the model never touches files',
            )
          : tr(
              locale,
              '结果以 tool 角色写回消息，模型看到 observation 再决定下一步或收尾',
              'The result returns as a tool message; the model reads the observation and decides what comes next',
            );

  const dotColor = stage === 3 ? WARM : stage === 4 ? TEAL : ACCENT;

  const chips = [
    { key: 'user', label: 'user', value: tr(locale, '修好失败的测试', 'fix the failing test'), color: MUTED, show: 1 },
    { key: 'model', label: 'model', value: 'tool_use · run_tests', color: ACCENT, show: msg2In },
    { key: 'tool', label: 'tool', value: AGENT_LLM.firstError, color: WARM, show: resultIn },
    { key: 'next', label: 'model', value: tr(locale, '下一轮', 'next turn'), color: TEAL, show: msg4In },
  ];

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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.1</span>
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
            {tr(locale, '工具调用', 'Tool use')}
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
            'schema → tool_use → 执行 → observation',
            'schema → tool_use → execute → observation',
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
              fontSize: 11,
              color: MUTED,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '3 个工具', '3 tools')} · {AGENT_LLM.short}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
          <Column
            title="REQUEST"
            sub={tr(locale, '随 prompt 发出的 tools', 'tools sent with prompt')}
            active={stage === 1}
            color={ACCENT}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minHeight: 0 }}>
              {TOOLS.map((tool) => {
                const selected = stage >= 2 && tool.name === 'run_tests';
                return (
                  <div
                    key={tool.name}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 6,
                      minWidth: 0,
                      background: selected ? '#121C2E' : 'transparent',
                      border: `1px solid ${selected ? ACCENT : LINE}`,
                      borderRadius: 7,
                      padding: '6px 8px',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: mono,
                        fontSize: 11,
                        color: selected ? ACCENT : INK,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {tool.name}
                    </span>
                    <span
                      style={{
                        fontFamily: mono,
                        fontSize: 10,
                        color: MUTED,
                        flex: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tool.params}
                    </span>
                  </div>
                );
              })}
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, 'JSON schema · 不是代码', 'JSON schema · not code')}
            </span>
          </Column>

          <div
            style={{
              flex: 'none',
              width: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: mono,
              fontSize: 15,
              color: ACCENT,
              opacity: stage >= 2 ? 0.9 : 0.25,
            }}
          >
            →
          </div>

          <Column
            title="MODEL"
            sub={tr(locale, '只提案', 'proposes only')}
            active={stage === 2}
            color={ACCENT}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {stage < 2 ? (
                <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, textAlign: 'center' }}>
                  {tr(locale, '等待响应…', 'waiting…')}
                </span>
              ) : (
                <>
                  <div
                    style={{
                      opacity: callIn,
                      transform: `translateY(${(1 - callIn) * 5}px)`,
                      background: '#121C2E',
                      border: `1px solid ${ACCENT}`,
                      borderRadius: 8,
                      padding: '8px 9px',
                      fontFamily: mono,
                      fontSize: 11,
                      lineHeight: 1.55,
                      color: INK,
                      whiteSpace: 'pre',
                      maxHeight: '100%',
                    }}
                  >
                    <div>{'{'}</div>
                    <div>{'  "type": "tool_use",'}</div>
                    <div>
                      <span style={{ color: MUTED }}>{'  "name": '}</span>
                      <span style={{ color: ACCENT }}>{'"run_tests"'}</span>
                      <span>{','}</span>
                    </div>
                    <div>{'  "input": {'}</div>
                    <div>
                      <span style={{ color: MUTED }}>{'    "path": '}</span>
                      <span>{'"tests/test_auth.py"'}</span>
                    </div>
                    <div>{'  }'}</div>
                    <div>{'}'}</div>
                  </div>
                  <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
                    stop_reason = <span style={{ color: ACCENT }}>"tool_use"</span>
                  </span>
                </>
              )}
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: WARM }}>
              {tr(locale, '不碰文件 · 不执行命令', 'no files · no commands')}
            </span>
          </Column>

          <div
            style={{
              flex: 'none',
              width: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: mono,
              fontSize: 15,
              color: WARM,
              opacity: stage >= 3 ? 0.9 : 0.25,
            }}
          >
            →
          </div>

          <Column
            title="HOST"
            sub={tr(locale, '校验 + 执行', 'validate + run')}
            active={stage === 3 || stage === 4}
            color={stage === 4 ? TEAL : WARM}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, minHeight: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: mono,
                  fontSize: 11,
                  color: execIn > 0 ? TEAL : MUTED,
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: execIn > 0 ? TEAL : LINE,
                    flex: 'none',
                  }}
                />
                {execIn > 0
                  ? tr(locale, 'schema ✓ · 允许执行', 'schema ✓ · allowed')
                  : tr(locale, '等待调用…', 'waiting for call…')}
              </div>
              <div
                style={{
                  fontFamily: mono,
                  fontSize: 11,
                  color: INK,
                  opacity: execIn > 0 ? 1 : 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                run_tests(&quot;tests/test_auth.py&quot;)
              </div>
              <div
                style={{
                  opacity: resultIn,
                  transform: `translateY(${(1 - resultIn) * 5}px)`,
                  background: '#1A1508',
                  border: `1px solid ${WARM}66`,
                  borderRadius: 7,
                  padding: '7px 8px',
                  fontFamily: mono,
                  fontSize: 11,
                  lineHeight: 1.45,
                  minWidth: 0,
                }}
              >
                <div style={{ color: WARM }}>{AGENT_LLM.firstError.split(': ')[0]}</div>
                <div
                  style={{
                    color: INK,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {AGENT_LLM.firstError.split(': ').slice(1).join(': ')}
                </div>
              </div>
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '模型不接触执行环境', 'model never touches the runtime')}
            </span>
          </Column>
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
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
            messages
          </span>
          {chips.map((chip) => (
            <span
              key={chip.key}
              style={{
                opacity: chip.show,
                transform: `translateY(${(1 - Math.min(1, chip.show)) * 4}px)`,
                fontFamily: mono,
                fontSize: 10,
                color: chip.color,
                background: PANEL,
                border: `1px solid ${chip.color}33`,
                borderRadius: 6,
                padding: '3px 7px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              }}
            >
              <span style={{ color: MUTED }}>{chip.label} · </span>
              {chip.value}
            </span>
          ))}
          <span
            style={{
              opacity: finalIn,
              fontFamily: mono,
              fontSize: 10,
              color: ACCENT,
              whiteSpace: 'nowrap',
              flex: 'none',
            }}
          >
            {tr(locale, '→ 最终文本', '→ final text')}
          </span>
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
