import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import zhData from '../../data/groundtruth/zh.json';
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

const FMT = zhData.nextToken.formattedPrompt;
const IDS = zhData.nextToken.ids as number[];
const USER = zhData.nextToken.prompt;
const NEXT = zhData.nextToken.candidates[0];

const FMT_PARTS = FMT.split(
  /(<\|im_start\|>user|<\|im_end\||<\|im_start\|>assistant|<think>|<\/think>)/g,
).filter(Boolean);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 14) =>
  clamp01((frame - start) / dur);

function RoleCard({
  label,
  text,
  color,
  dashed,
  opacity,
  flex = 1,
}: {
  label: string;
  text: string;
  color: string;
  dashed?: boolean;
  opacity: number;
  flex?: number;
}) {
  return (
    <div
      style={{
        flex,
        minWidth: 0,
        opacity,
        transform: `translateY(${(1 - opacity) * 8}px)`,
        padding: '12px 14px',
        borderRadius: 10,
        background: PANEL,
        border: `1px ${dashed ? 'dashed' : 'solid'} ${color}`,
      }}
    >
      <div
        style={{
          fontFamily: mono,
          fontSize: 12,
          letterSpacing: 0.8,
          color,
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 13,
          lineHeight: 1.45,
          color: dashed ? MUTED : INK,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {text}
      </div>
    </div>
  );
}

export function PromptTemplateScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const rolesIn = reveal(frame, 0);
  const fmtIn = reveal(frame, 55);
  const idsIn = reveal(frame, 145);
  const nextIn = reveal(frame, 225);

  const caption =
    frame < 55
      ? tr(
          locale,
          '角色：system（可选）/ user / assistant，模板决定边界',
          'Roles: system (optional) / user / assistant — the template sets the boundaries',
        )
      : frame < 145
        ? tr(
            locale,
            'apply_chat_template 把消息包成特殊 token 序列（MiniMind 用 <|im_start|> / <|im_end|>）',
            'apply_chat_template wraps messages in special tokens (MiniMind uses <|im_start|> / <|im_end|>)',
          )
        : frame < 225
          ? tr(
              locale,
              'tokenizer 只看到 ids；同一句话在不同模板下 id 序列不同',
              'The tokenizer only sees ids; another template yields a different id sequence',
            )
          : tr(
              locale,
              '生成从 assistant 标记后开始；MiniMind 还会注入空 <think>…</think>，给推理模型留思考位',
              'Generation starts after the assistant marker; MiniMind injects an empty <think> block for reasoning',
            );

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 50,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>
            4.3
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, '提示词与对话模板', 'Prompts & chat templates')}
          </span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>Chat template</span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          messages → template → ids
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '20px 0 22px' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', gap: 12 }}>
          <RoleCard
            label={tr(locale, 'system · 可选', 'system · optional')}
            text={tr(locale, '角色 / 规则，可省略', 'role / rules — optional')}
            color={MUTED}
            dashed
            opacity={0.55 + 0.45 * rolesIn}
          />
          <RoleCard
            label="user"
            text={`"${USER}"`}
            color={ACCENT}
            opacity={rolesIn}
            flex={1.7}
          />
          <RoleCard
            label="assistant"
            text={tr(locale, '从这里开始生成', 'generation starts here')}
            color={WARM}
            opacity={rolesIn}
          />
        </div>
        <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.5, opacity: rolesIn }}>
          {tr(
            locale,
            '本例只传了 user；加 system 会在最前面多一段 <|im_start|>system … <|im_end|>。',
            'This run passes only user; a system message would add a leading <|im_start|>system … <|im_end|> block.',
          )}
        </div>

        <div style={{ opacity: fmtIn, transform: `translateY(${(1 - fmtIn) * 8}px)` }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: 7,
            }}
          >
            <span style={{ fontSize: 12, color: MUTED, letterSpacing: 0.8 }}>
              formatted prompt · apply_chat_template(...)
            </span>
            <span style={{ fontFamily: mono, fontSize: 11, color: ACCENT }}>
              {IDS.length} tokens
            </span>
          </div>
          <div
            style={{
              fontFamily: mono,
              fontSize: 15,
              lineHeight: 1.6,
              background: PANEL,
              border: `1px solid ${LINE}`,
              borderRadius: 10,
              padding: '14px 16px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {FMT_PARTS.map((part, i) => {
              const special = /^<\|im_start\|>\w+$|^<\|im_end\|>$|^<\/?think>$/.test(part);
              const color = part.startsWith('<|im_start|>user')
                ? ACCENT
                : part.startsWith('<|im_start|>assistant')
                  ? WARM
                  : part === '<think>' || part === '</think>'
                    ? TEAL
                    : part === '<|im_end|>'
                      ? MUTED
                      : INK;
              return (
                <span key={i} style={{ color, fontWeight: special ? 600 : 400 }}>
                  {part}
                </span>
              );
            })}
          </div>
        </div>

        <div
          style={{
            opacity: idsIn,
            transform: `translateY(${(1 - idsIn) * 8}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, color: MUTED, letterSpacing: 0.8 }}>ids</span>
          {IDS.slice(0, 16).map((id, i) => (
            <span
              key={i}
              style={{
                fontFamily: mono,
                fontSize: 12,
                color: i < 5 ? ACCENT : INK,
                background: PANEL,
                border: `1px solid ${LINE}`,
                borderRadius: 5,
                padding: '3px 7px',
              }}
            >
              {id}
            </span>
          ))}
          <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>
            +{IDS.length - 16}
          </span>
        </div>

        <div
          style={{
            opacity: nextIn,
            transform: `translateY(${(1 - nextIn) * 8}px)`,
            display: 'flex',
            alignItems: 'baseline',
            gap: 12,
            flexWrap: 'wrap',
            paddingTop: 12,
            borderTop: `1px solid ${LINE}`,
          }}
        >
          <span style={{ fontSize: 12, color: MUTED, letterSpacing: 0.8 }}>
            {tr(locale, 'assistant 之后的下一个 token', 'next token after assistant')}
          </span>
          <span style={{ fontFamily: mono, fontSize: 30, fontWeight: 600, color: WARM }}>
            {NEXT.display}
          </span>
          <span style={{ fontFamily: mono, fontSize: 14, color: WARM }}>
            {(NEXT.prob * 100).toFixed(2)}%
          </span>
          <span style={{ fontSize: 12, color: MUTED }}>
            {tr(
              locale,
              'MiniMind 先放一个空 <think>…</think>；推理模型在这里写 CoT',
              'MiniMind injects an empty <think> block; reasoning models write CoT here',
            )}
          </span>
        </div>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 15,
            color: '#C9D2E0',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: frame >= 225 ? ACCENT : frame >= 145 ? WARM : INK,
              flex: 'none',
            }}
          />
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
}
