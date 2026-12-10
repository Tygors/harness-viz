import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { BASE_INSTRUCT, baseInstructCase } from '../../data/baseInstruct';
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
const shorten = (text: string, n: number) => {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
};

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
        <span
          style={{
            fontFamily: mono,
            fontSize: 10,
            letterSpacing: 1,
            color: active ? color : MUTED,
            flex: 'none',
          }}
        >
          {title}
        </span>
        <span
          style={{
            marginLeft: 'auto',
            flex: 'none',
            fontFamily: mono,
            fontSize: 8,
            color: active ? color : MUTED,
            border: `1px solid ${active ? color : LINE}44`,
            borderRadius: 999,
            padding: '1px 5px',
            whiteSpace: 'nowrap',
          }}
        >
          {badge}
        </span>
      </div>
      <div
        style={{
          marginTop: 3,
          fontSize: 9,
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

function RunRow({
  label,
  sub,
  color,
  active,
  current,
  prompt,
  output,
  meta,
  note,
  compact = false,
}: {
  label: string;
  sub: string;
  color: string;
  active: boolean;
  current: boolean;
  prompt: string;
  output: string;
  meta: string;
  note: string;
  compact?: boolean;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 5,
        background: current ? '#121C2E' : PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 10,
        padding: compact ? '7px 9px' : '9px 11px',
        opacity: active ? 1 : 0.5,
        boxShadow: current ? `0 0 0 1px ${color}33, 0 10px 24px ${color}1c` : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            letterSpacing: 1,
            color: active ? color : MUTED,
            flex: 'none',
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: 9,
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
            whiteSpace: 'nowrap',
          }}
        >
          {meta}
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
        {prompt}
      </div>

      <div
        style={{
          fontFamily: mono,
          fontSize: compact ? 12 : 13,
          lineHeight: 1.5,
          color: INK,
          whiteSpace: 'normal',
          overflow: 'hidden',
          flex: '1 1 0',
          minHeight: 0,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <span style={{ minWidth: 0 }}>{output}</span>
      </div>

      <div style={{ flex: 'none', fontFamily: mono, fontSize: 9, color: MUTED }}>{note}</div>
    </div>
  );
}

export function BaseInstructScene({ focus = 'all', locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const shown: Array<'en' | 'zh'> = focus === 'all' ? ['en', 'zh'] : [focus];
  const baseName = BASE_INSTRUCT.baseShort || 'base';
  const instName = BASE_INSTRUCT.instructShort || 'chat';
  const quant = BASE_INSTRUCT.pair.quant || '4bit';

  const baseIn = reveal(frame, 10, 18);
  const chatIn = reveal(frame, 96, 18);

  const caption =
    stage === 1
      ? tr(
          locale,
          '预训练：在 Qwen base 上做 next-token → base 只会续写，不「回答」也不知何时停。Qwen 原始预训练代码未公开',
          'Pretraining: next-token on the Qwen base → base only continues; it does not answer or know when to stop. Qwen\'s original pretraining code is not public',
        )
      : stage === 2
        ? tr(
            locale,
            'SFT：用「指令 → 回答」成对数据继续训练；右栏 Unsloth 只对 assistant 回复计 loss，教它到点停',
            'SFT: train on (instruction → response) pairs; Unsloth\'s train_on_responses_only updates only on the assistant reply, teaching it to stop',
          )
        : stage === 3
          ? tr(
              locale,
              '对齐：用偏好对（chosen / rejected）做 DPO。右栏是 Unsloth（Qwen 官方推荐）的真实代码；Qwen 内部 trainer 未开源',
              'Alignment: DPO on preference pairs (chosen / rejected). The code panel uses Unsloth (Qwen\'s official recommendation); Qwen\'s internal trainer is not public',
            )
          : tr(
              locale,
              '结果：base 一直续写，chat 答完即停；工具调用依赖「按格式输出 + 到点停」，所以 agent 一定用 instruct / chat',
              'So: base keeps writing, chat answers-and-stops; tool calling needs "output a format + stop", so an agent always uses instruct / chat',
            );

  const strip =
    stage === 1
      ? {
          label: 'data',
          chips: [tr(locale, 'raw text', 'raw text'), tr(locale, 'next-token', 'next-token')],
          color: MUTED,
        }
      : stage === 2
        ? {
            label: 'data',
            chips: [
              tr(locale, '(instruction, response)', '(instruction, response)'),
              tr(locale, 'chat template', 'chat template'),
            ],
            color: ACCENT,
          }
        : stage === 3
          ? {
              label: 'align',
              chips: ['chosen', 'rejected', 'DPO β'],
              color: WARM,
            }
          : {
              label: tr(locale, 'why it matters', 'why it matters'),
              chips: [
                tr(locale, 'tool_use JSON schema', 'tool_use JSON schema'),
                tr(locale, 'stop when done', 'stop when done'),
                tr(locale, '→ 5.1 tool use', '→ 5.1 tool use'),
              ],
              color: TEAL,
            };

  const baseActive = stage === 1 || stage === 4;
  const chatActive = stage >= 2;
  const dotColor = stage === 4 ? TEAL : stage === 3 ? WARM : stage === 2 ? ACCENT : MUTED;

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

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          flex: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.6</span>
          <span
            style={{
              fontSize: 19,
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
        <span
          style={{
            fontFamily: mono,
            fontSize: 9,
            color: MUTED,
            flex: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {baseName} vs {instName} · {quant}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '14px 0' }} />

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
          padding: 14,
        }}
      >
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Node
            title="PRETRAIN"
            sub={tr(locale, 'raw text · next-token', 'raw text · next-token')}
            badge="base"
            color={ACCENT}
            active={stage >= 1}
            current={stage === 1}
          />
          <span style={{ flex: 'none', fontFamily: mono, fontSize: 9, color: MUTED }}>+SFT →</span>
          <Node
            title="SFT"
            sub={tr(locale, '(instruction, response)', '(instruction, response)')}
            badge="instruct"
            color={ACCENT}
            active={stage >= 2}
            current={stage === 2}
          />
          <span style={{ flex: 'none', fontFamily: mono, fontSize: 9, color: MUTED }}>+DPO →</span>
          <Node
            title="ALIGN"
            sub={tr(locale, 'chosen vs rejected', 'chosen vs rejected')}
            badge="chat"
            color={TEAL}
            active={stage >= 3}
            current={stage === 3}
          />
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
          {shown.map((loc) => {
            const run = baseInstructCase(loc);
            const limit =
              focus === 'all' ? (loc === 'zh' ? 70 : 110) : loc === 'zh' ? 110 : 190;
            return (
              <div
                key={loc}
                style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                <div
                  style={{
                    flex: 'none',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 6,
                    paddingLeft: 2,
                  }}
                >
                  <span
                    style={{
                      fontFamily: mono,
                      fontSize: 10,
                      letterSpacing: 1,
                      color: loc === 'en' ? ACCENT : TEAL,
                    }}
                  >
                    {loc === 'en' ? 'EN' : '中文'}
                  </span>
                </div>

                <div
                  style={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    opacity: 0.55 + 0.45 * baseIn,
                  }}
                >
                  <RunRow
                    label="BASE"
                    sub={`${baseName} · ${quant}`}
                    color={MUTED}
                    active={baseActive}
                    current={stage === 1}
                    prompt={`prompt  ${run.basePrompt}`}
                    output={`→ ${shorten(run.base.generatedText, limit)}`}
                    meta={`${run.base.generatedCount} tok · ${
                      run.base.stopped ? 'stopped' : 'no stop'
                    }`}
                    note={tr(locale, '不「回答」· 继续写', 'no “answer” · keeps writing')}
                    compact={focus === 'all'}
                  />
                </div>

                <div
                  style={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    opacity: 0.55 + 0.45 * chatIn,
                  }}
                >
                  <RunRow
                    label="CHAT"
                    sub={`${instName} · ${quant}`}
                    color={ACCENT}
                    active={chatActive}
                    current={stage === 2 || stage === 3}
                    prompt={`user  ${run.user}`}
                    output={`→ ${shorten(run.instruct.generatedText, limit)}`}
                    meta={`${run.instruct.generatedCount} tok · ${
                      run.instruct.stopped ? 'stopped' : 'max tokens'
                    }`}
                    note={tr(locale, '按指令回答 · 到点停', 'answers as told · stops')}
                    compact={focus === 'all'}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: mono,
              fontSize: 9,
              letterSpacing: 1,
              color: MUTED,
              flex: 'none',
            }}
          >
            {strip.label}
          </span>
          {strip.chips.map((c) => (
            <span
              key={c}
              style={{
                fontFamily: mono,
                fontSize: 9,
                color: strip.color,
                border: `1px solid ${strip.color}33`,
                background: PANEL,
                borderRadius: 6,
                padding: '2px 6px',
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

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            lineHeight: 1.4,
            color: '#C9D2E0',
            flex: 'none',
          }}
        >
          <span
            style={{ width: 6, height: 6, borderRadius: '50%', background: dotColor, flex: 'none' }}
          />
          <span style={{ minWidth: 0 }}>{caption}</span>
        </div>

        <div
          style={{
            flex: 'none',
            fontFamily: mono,
            fontSize: 8,
            color: MUTED,
            opacity: 0.85,
          }}
        >
          {tr(
            locale,
            `behavior: ${baseName} / ${instName}（Qwen 真跑，${quant} 贪心解码）· code: Unsloth（Qwen 官方推荐）`,
            `behavior: ${baseName} / ${instName} (real Qwen run, ${quant} greedy) · code: Unsloth (Qwen's official recommendation)`,
          )}
        </div>

      </div>
    </AbsoluteFill>
  );
}
