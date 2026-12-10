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

function Node({
  title,
  sub,
  badge,
  color,
  active,
  current,
}: {
  title: string;
  sub: string;
  badge: string;
  color: string;
  active: boolean;
  current: boolean;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        background: current ? '#121C2E' : PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 9,
        padding: '7px 9px',
        opacity: active ? 1 : 0.5,
        boxShadow: current ? `0 0 0 1px ${color}33, 0 8px 20px ${color}22` : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
        <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1, color: active ? color : MUTED, flex: 'none' }}>
          {title}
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
            padding: '1px 6px',
            whiteSpace: 'nowrap',
          }}
        >
          {badge}
        </span>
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

function Card({
  title,
  sub,
  color,
  active,
  footer,
  children,
}: {
  title: string;
  sub: string;
  color: string;
  active: boolean;
  footer: string;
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
        gap: 7,
        background: PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 10,
        padding: 11,
        boxShadow: active ? `0 0 0 1px ${color}22, 0 12px 28px ${color}1c` : 'none',
        opacity: active ? 1 : 0.7,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0, flex: 'none' }}>
        <span style={{ fontFamily: mono, fontSize: 12, letterSpacing: 1, color: active ? color : MUTED, flex: 'none' }}>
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
      </div>
      {children}
      <span style={{ flex: 'none', fontFamily: mono, fontSize: 10, color: MUTED }}>{footer}</span>
    </div>
  );
}

function Bubble({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div
      style={{
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        border: `1px solid ${color}66`,
        background: `${color}14`,
        borderRadius: 7,
        padding: '6px 9px',
        fontFamily: mono,
        fontSize: 11,
        lineHeight: 1.4,
        color: INK,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {children}
    </div>
  );
}

function RoleRow({ role, text, color }: { role: string; text: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
      <span
        style={{
          flex: 'none',
          fontFamily: mono,
          fontSize: 9,
          color,
          border: `1px solid ${color}55`,
          background: `${color}14`,
          borderRadius: 5,
          padding: '1px 6px',
          whiteSpace: 'nowrap',
        }}
      >
        {role}
      </span>
      <span
        style={{
          minWidth: 0,
          fontFamily: mono,
          fontSize: 10,
          color: '#C9D2E0',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {text}
      </span>
    </div>
  );
}

export function BaseInstructScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const baseIn = reveal(frame, 14, 18);
  const chatIn = reveal(frame, 96, 18);

  const caption =
    stage === 1
      ? tr(
          locale,
          '预训练：在海量原始文本上做「预测下一个 token」→ base。它只会续写，不「回答」也不知何时停',
          'Pretraining: "predict the next token" on massive raw text → base. It only continues; it does not answer and does not know when to stop',
        )
      : stage === 2
        ? tr(
            locale,
            'SFT（指令微调）：用「指令 → 回答」成对数据继续训练，教它按指令作答、到点停 → instruct',
            'SFT (instruction tuning): keep training on (instruction → response) pairs, teaching it to answer as told and stop → instruct',
          )
        : stage === 3
          ? tr(
              locale,
              '对齐（RLHF / DPO）+ 对话模板：用人类偏好再调，并用 system / user / assistant 区分角色 → chat',
              'Alignment (RLHF / DPO) + chat template: train on human preferences and separate system / user / assistant roles → chat',
            )
          : tr(
              locale,
              '所以：base 续写 vs chat 按指令停；工具调用靠「JSON schema + 到点停」，agent 一定用 instruct / chat',
              'So: base continues vs chat answers-and-stops; tool calling needs "JSON schema + stop", so an agent always uses instruct / chat',
            );

  const dotColor = stage === 4 ? TEAL : stage >= 2 ? ACCENT : MUTED;

  const strip =
    stage < 3
      ? {
          label: 'data',
          chips: [
            tr(locale, 'raw text', 'raw text'),
            tr(locale, '(instruction, response)', '(instruction, response)'),
            tr(locale, 'human preferences', 'human preferences'),
          ],
          color: MUTED,
        }
      : stage === 3
        ? {
            label: 'chat template',
            chips: ['system', 'user', 'assistant', '<|im_start|>…<|im_end|>'],
            color: ACCENT,
          }
        : {
            label: tr(locale, 'why it matters', 'why it matters'),
            chips: [
              tr(locale, 'tool_use 的 JSON schema', 'tool_use JSON schema'),
              tr(locale, '按时机停', 'stop when done'),
              tr(locale, '→ 5.1 工具调用', '→ 5.1 tool use'),
            ],
            color: TEAL,
          };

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

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>3.6</span>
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
            {tr(locale, '预训练 → 微调 → 对齐', 'Pretrain → SFT → align')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {tr(locale, 'Base · Instruct · Chat', 'base · instruct · chat')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '18px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 16,
        }}
      >
        {/* pipeline: pretrain -> SFT -> align */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Node
            title="PRETRAIN"
            sub={tr(locale, 'raw text · next-token', 'raw text · next-token')}
            badge="base"
            color={ACCENT}
            active={stage >= 1}
            current={stage === 1}
          />
          <span style={{ flex: 'none', fontFamily: mono, fontSize: 10, color: MUTED, whiteSpace: 'nowrap' }}>
            +SFT →
          </span>
          <Node
            title="SFT"
            sub={tr(locale, '(instruction, response)', '(instruction, response)')}
            badge="instruct"
            color={ACCENT}
            active={stage >= 2}
            current={stage === 2}
          />
          <span style={{ flex: 'none', fontFamily: mono, fontSize: 10, color: MUTED, whiteSpace: 'nowrap' }}>
            +RLHF/DPO →
          </span>
          <Node
            title="ALIGN"
            sub={tr(locale, 'human preferences', 'human preferences')}
            badge="chat"
            color={TEAL}
            active={stage >= 3}
            current={stage === 3}
          />
        </div>

        {/* outcome: base vs chat */}
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 12 }}>
          <Card
            title="BASE"
            sub={tr(locale, '预训练产物 · 只会续写', 'pretrained · completion only')}
            color={MUTED}
            active={stage === 1}
            footer={tr(locale, '不「回答」 · 不停', 'no “answer” · never stops')}
          >
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, opacity: baseIn }}>
              <Bubble color={MUTED}>The capital of France is</Bubble>
              <div style={{ textAlign: 'center', fontFamily: mono, fontSize: 13, color: MUTED }}>↓</div>
              <Bubble color={ACCENT}>Paris. The capital of Spain is Madrid. The capital of…</Bubble>
              <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
                ↻ {tr(locale, '一直续写下去', 'just keeps writing')}
              </span>
            </div>
          </Card>

          <Card
            title="CHAT / INSTRUCT"
            sub={tr(locale, 'SFT + 对齐后 · 按指令回答', 'after SFT + alignment · answers')}
            color={ACCENT}
            active={stage >= 2}
            footer={tr(locale, '按指令回答 · 到点停', 'answers as told · stops')}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 7,
                opacity: chatIn,
                transform: `translateY(${(1 - chatIn) * 6}px)`,
              }}
            >
              <RoleRow role="system" text={tr(locale, 'You are a helpful assistant.', 'You are a helpful assistant.')} color={MUTED} />
              <RoleRow role="user" text={tr(locale, 'What is the capital of France?', 'What is the capital of France?')} color={ACCENT} />
              <RoleRow role="assistant" text="Paris." color={TEAL} />
              <span style={{ fontFamily: mono, fontSize: 10, color: TEAL }}>
                ■ {tr(locale, '到点停', 'stops here')}
              </span>
            </div>
          </Card>
        </div>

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
          <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1, color: MUTED, flex: 'none' }}>
            {strip.label}
          </span>
          {strip.chips.map((c) => (
            <span
              key={c}
              style={{
                fontFamily: mono,
                fontSize: 10,
                color: strip.color,
                border: `1px solid ${strip.color}33`,
                background: PANEL,
                borderRadius: 6,
                padding: '3px 7px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              }}
            >
              {c}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, lineHeight: 1.4, color: '#C9D2E0', flex: 'none' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: dotColor, flex: 'none' }} />
          <span style={{ minWidth: 0 }}>{caption}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
