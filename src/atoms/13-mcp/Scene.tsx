import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
import { mcpCapture } from './meta';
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

type Server = { name: string; tools: string[]; color: string };
const SERVERS: Server[] = [
  { name: 'filesystem', tools: [...mcpCapture.tools], color: ACCENT },
  { name: 'github', tools: ['create_pr', 'list_issues'], color: TEAL },
  { name: 'postgres', tools: ['query', 'describe'], color: WARM },
];

type Msg = { dir: '→' | '←'; label: string; text: string; color: string; at: number };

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
        opacity: active ? 1 : 0.74,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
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
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minWidth: 0,
          }}
        >
          {sub}
        </span>
      </div>
      {children}
    </div>
  );
}

function Box({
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
        background: on ? '#121C2E' : 'transparent',
        border: `1px solid ${on ? color : LINE}`,
        borderRadius: 8,
        padding: '8px 9px',
        minWidth: 0,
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
          color: on ? color : MUTED,
        }}
      >
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: on ? color : LINE,
            flex: 'none',
          }}
        />
        {label}
      </div>
      <div
        style={{
          marginTop: 3,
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

export function McpScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 95 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;

  const task = tr(
    locale,
    '修好 tests/test_auth.py 里失败的测试',
    'Fix the failing test in tests/test_auth.py',
  );

  const messages: Msg[] = [
    {
      dir: '→',
      label: 'initialize',
      text: `{protocolVersion:"${mcpCapture.protocolVersion}"}`,
      color: ACCENT,
      at: 100,
    },
    {
      dir: '←',
      label: 'result',
      text: `capabilities → tools/resources/prompts · ${mcpCapture.serverName}`,
      color: TEAL,
      at: 126,
    },
    { dir: '→', label: 'tools/list', text: '', color: ACCENT, at: 186 },
    {
      dir: '←',
      label: 'result',
      text: `[${mcpCapture.tools.join(', ')}]`,
      color: TEAL,
      at: 208,
    },
    {
      dir: '→',
      label: 'tools/call',
      text: `${mcpCapture.call.name} {path:"${mcpCapture.call.path}"}`,
      color: WARM,
      at: 256,
    },
    {
      dir: '←',
      label: 'result',
      text: `content: "${mcpCapture.call.content}"`,
      color: TEAL,
      at: 274,
    },
  ];

  const visible = messages.filter((m) => frame >= m.at - 6);
  const obsIn = reveal(frame, 284, 16);

  const caption =
    stage === 1
      ? tr(
          locale,
          'MCP 是开放协议：host × tool 原本要 N×M 套私有对接，现在 host 实现一个 client，按同一协议连所有 server',
          'MCP is an open protocol: where host × tool needed N×M private adapters, a host now implements one client and reaches all servers over one protocol',
        )
      : stage === 2
        ? tr(
            locale,
            '先握手：initialize 交换协议版本与 capabilities（tools / resources / prompts），双方知道能说什么',
            'Connect first: initialize exchanges protocol version and capabilities (tools / resources / prompts) so both sides agree on what can be said',
          )
        : stage === 3
          ? tr(
              locale,
              '再发现：tools/list 把工具名 + JSON schema 发回来，模型据此选工具——正是 5.1 的工具，只是标准化了',
              'Then discover: tools/list returns names + JSON schemas; the model picks a tool — the same tools as 5.1, now standardized',
            )
          : tr(
              locale,
              '最后调用：tools/call 执行并回 content，结果作为 observation 回到上下文；同一协议也承载 resources 与 prompts',
              'Finally call: tools/call runs and returns content, which becomes an observation in context; the same protocol also carries resources and prompts',
            );

  const dotColor = stage === 4 ? WARM : stage === 3 ? TEAL : ACCENT;
  const selected = 0;
  const toolsOn = stage >= 3;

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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.5</span>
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
            {tr(locale, 'MCP：统一插座', 'MCP: one socket')}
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
          {tr(locale, 'N×M → N+M · JSON-RPC 2.0', 'N×M → N+M · JSON-RPC 2.0')}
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
            {tr(locale, '3 个 server', '3 servers')}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
          <Column
            title="HOST"
            sub={tr(locale, '应用 / agent', 'app / agent')}
            active={stage === 1 || stage === 4}
            color={stage === 4 ? TEAL : ACCENT}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Box
                label="MODEL"
                sub={tr(locale, '只提案', 'proposes only')}
                color={ACCENT}
                on={stage >= 1}
              />
              <div style={{ textAlign: 'center', fontFamily: mono, fontSize: 13, color: MUTED }}>
                ↓
              </div>
              <Box label="MCP CLIENT" sub="JSON-RPC" color={ACCENT} on={stage >= 2} />
              <div
                style={{
                  opacity: obsIn,
                  transform: `translateY(${(1 - obsIn) * 5}px)`,
                  marginTop: 2,
                  background: '#0B1A14',
                  border: `1px solid ${TEAL}66`,
                  borderRadius: 7,
                  padding: '5px 8px',
                  fontFamily: mono,
                  fontSize: 10,
                  color: TEAL,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                obs · def parse_token_str(…)
              </div>
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '模型不直连 server', 'model never talks to servers')}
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
              color: stage >= 4 ? WARM : ACCENT,
              opacity: stage >= 2 ? 0.9 : 0.25,
            }}
          >
            ⇄
          </div>

          <Column
            title="CHANNEL"
            sub="JSON-RPC 2.0"
            active={stage >= 2}
            color={stage === 4 ? WARM : ACCENT}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
                overflow: 'hidden',
              }}
            >
              {visible.length === 0 ? (
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    fontFamily: mono,
                    fontSize: 11,
                    lineHeight: 1.5,
                    color: MUTED,
                    padding: '0 6px',
                  }}
                >
                  {tr(
                    locale,
                    '一个协议，替换 N×M 套私有对接',
                    'one protocol replaces N×M private glue',
                  )}
                </div>
              ) : (
                visible.map((m) => {
                  const t = reveal(frame, m.at, 14);
                  return (
                    <div
                      key={m.label + m.at}
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 6,
                        minWidth: 0,
                        opacity: t,
                        transform: `translateY(${(1 - t) * 4}px)`,
                      }}
                    >
                      <span
                        style={{
                          flex: 'none',
                          fontFamily: mono,
                          fontSize: 12,
                          color: m.color,
                          width: 12,
                          textAlign: 'center',
                        }}
                      >
                        {m.dir}
                      </span>
                      <span
                        style={{
                          flex: 'none',
                          fontFamily: mono,
                          fontSize: 10,
                          letterSpacing: 0.5,
                          color: m.color,
                          background: `${m.color}14`,
                          border: `1px solid ${m.color}33`,
                          borderRadius: 5,
                          padding: '2px 6px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {m.label}
                      </span>
                      {m.text ? (
                        <span
                          style={{
                            minWidth: 0,
                            fontFamily: mono,
                            fontSize: 10,
                            lineHeight: 1.35,
                            color: '#C9D2E0',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {m.text}
                        </span>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(
                locale,
                `stdio · JSON-RPC 2.0 · ${mcpCapture.protocolVersion}`,
                `stdio · JSON-RPC 2.0 · ${mcpCapture.protocolVersion}`,
              )}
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
            title="SERVERS"
            sub={tr(locale, 'tools · resources · prompts', 'tools · resources · prompts')}
            active={stage >= 3}
            color={WARM}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, minHeight: 0 }}>
              {SERVERS.map((server, i) => {
                const on = i === selected && stage >= 2;
                const showTools = i === selected && toolsOn;
                return (
                  <div
                    key={server.name}
                    style={{
                      background: on ? '#121C2E' : 'transparent',
                      border: `1px solid ${on ? server.color : LINE}`,
                      borderRadius: 7,
                      padding: '6px 8px',
                      minWidth: 0,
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
                          color: on ? server.color : INK,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {server.name}
                      </span>
                      <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none' }}>
                        MCP
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: 3,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        minWidth: 0,
                        fontFamily: mono,
                        fontSize: 10,
                        color: showTools ? '#C9D2E0' : MUTED,
                        opacity: showTools ? 1 : 0.55,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      <span style={{ color: showTools ? server.color : MUTED, flex: 'none' }}>
                        tools
                      </span>
                      <span
                        style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}
                      >
                        {server.tools.join(' · ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '一个 client ↔ 一个 server', 'one client ↔ one server')}
            </span>
          </Column>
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
              color: stage === 4 ? WARM : MUTED,
              opacity: stage === 4 ? 1 : 0.5,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '工具调用 5.1 · 标准化', 'tool use 5.1 · standardized')}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
