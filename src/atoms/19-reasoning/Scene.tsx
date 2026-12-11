import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { reasoningCase, thinkLines } from '../../data/reasoning';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
import type { SceneProps } from '../types';
import { fonts, palette } from '../../scene/theme';


const mono = fonts.mono;
const sans = fonts.sans;
const BG = palette.bg;
const CARD = palette.surface;
const PANEL = palette.surfaceAlt;
const LINE = palette.border;
const INK = palette.ink;
const MUTED = palette.muted;
const ACCENT = palette.accent;
const WARM = palette.warm;
const TEAL = palette.teal;
const RED = palette.red;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 14) => clamp01((frame - start) / dur);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const k = (n: number) => n.toLocaleString('en-US');

function Badge({
  ok,
  frame,
  at,
  locale,
}: {
  ok: boolean;
  frame: number;
  at: number;
  locale: Locale;
}) {
  const on = reveal(frame, at, 10);
  const color = ok ? TEAL : RED;
  return (
    <span
      style={{
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontFamily: mono,
        fontSize: 11,
        color,
        border: `1px solid ${color}55`,
        background: `${color}14`,
        borderRadius: 999,
        padding: '2px 9px',
        opacity: on,
      }}
    >
      {ok ? '✓' : '✗'} {tr(locale, ok ? '对' : '错', ok ? 'correct' : 'wrong')}
    </span>
  );
}

function LaneHead({
  tag,
  tagColor,
  name,
  meter,
}: {
  tag: string;
  tagColor: string;
  name: string;
  meter: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
      <span
        style={{
          flex: 'none',
          fontFamily: mono,
          fontSize: 11,
          letterSpacing: 0.8,
          color: tagColor,
          border: `1px solid ${tagColor}55`,
          borderRadius: 999,
          padding: '2px 8px',
          whiteSpace: 'nowrap',
        }}
      >
        {tag}
      </span>
      <span style={{ fontSize: 16, fontWeight: 600, color: INK, whiteSpace: 'nowrap' }}>{name}</span>
      <span
        style={{
          marginLeft: 'auto',
          flex: 'none',
          fontFamily: mono,
          fontSize: 11,
          color: MUTED,
          whiteSpace: 'nowrap',
        }}
      >
        {meter}
      </span>
    </div>
  );
}

export function ReasoningScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const c = reasoningCase(locale);
  const trace = thinkLines(c.thinking.think);
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;

  const answerChars = [...c.direct.answer];
  const shown = Math.round(easeOut(reveal(frame, 18, 36)) * answerChars.length);
  const caretOn = Math.floor(frame / 15) % 2 === 0;

  const caption =
    step === 0
      ? tr(
          locale,
          '同一模型、同一问题：只切 enable_thinking 这个开关。',
          'Same model, same question — the only switch is enable_thinking.',
        )
      : step === 1
        ? c.direct.correct
          ? tr(
              locale,
              '直答这次对了；但它只有一次前向，没有草稿可回退检查。',
              'Direct got it right this time — but it is one forward pass with no scratchpad to fall back on.',
            )
          : tr(
              locale,
              '直答踩坑：一次前向直接定对错，没有中间步骤可检查。',
              'Direct missed: one forward pass decides right or wrong, with no intermediate steps to check.',
            )
        : step === 2
          ? tr(
              locale,
              'thinking：先把推理写成 think token，再输出答案——token 与延迟随之上涨。',
              'Thinking: write the reasoning as think tokens first, then answer — tokens and latency go up.',
            )
          : tr(
              locale,
              '思考强度 = 思考 token 预算：太小会截断在思考里、没有答案；做大换稳健，但更慢更贵。',
              'Thinking effort = the thinking-token budget: too small cuts off mid-thought with no answer; more buys steadiness, slower and costlier.',
            );

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Backdrop />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          fontFamily: sans,
          color: INK,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 30, flex: 'none' }}>
          <span
            style={{
              fontFamily: mono,
              fontSize: 11,
              letterSpacing: '0.12em',
              color: MUTED,
              textTransform: 'uppercase',
            }}
          >
            {tr(locale, '推理 · 两种模式', 'reasoning · two modes')}
          </span>
          <span
            style={{
              fontFamily: mono,
              fontSize: 11,
              letterSpacing: 0.8,
              color: MUTED,
              border: `1px solid ${LINE}`,
              borderRadius: 999,
              padding: '2px 8px',
            }}
          >
            {tr(locale, '同一问题 · 两种模式', 'one question · two modes')}
          </span>
          <span
            style={{
              marginLeft: 'auto',
              fontFamily: mono,
              fontSize: 11,
              color: TEAL,
              border: `1px solid ${TEAL}44`,
              background: `${TEAL}10`,
              borderRadius: 999,
              padding: '2px 8px',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '真实运行', 'real run')} · {c.lang === 'zh' ? 'Qwen3.5-9B' : 'Qwen3.5-9B'}
          </span>
        </div>

        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: PANEL,
            border: `1px solid ${LINE}`,
            borderRadius: 4,
            padding: '9px 12px',
          }}
        >
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 11,
              color: ACCENT,
              letterSpacing: 1,
            }}
          >
            Q
          </span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.45 }}>{c.question}</span>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 11,
              color: TEAL,
              border: `1px solid ${TEAL}44`,
              borderRadius: 999,
              padding: '2px 8px',
              whiteSpace: 'nowrap',
            }}
          >
            gold {c.gold}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              flex: '1 1 0',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              background: CARD,
              border: `1px solid ${frame >= 90 ? WARM : LINE}`,
              boxShadow: frame >= 90 ? `0 0 0 1px ${WARM}22, 0 10px 26px ${WARM}12` : 'none',
              borderRadius: 11,
              padding: '10px 13px',
            }}
          >
            <LaneHead
              tag="thinking OFF"
              tagColor={WARM}
              name={tr(locale, '直接答 · direct', 'Direct answer')}
              meter={`${c.direct.tokens} tok · ${c.direct.seconds}s`}
            />
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '0 4px',
              }}
            >
              <span style={{ flex: 'none', fontFamily: mono, fontSize: 11, color: MUTED }}>
                {tr(locale, '一次前向', 'one pass')} →
              </span>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: mono,
                  fontSize: 26,
                  color: WARM,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                <span>{answerChars.slice(0, shown).join('')}</span>
                <span style={{ color: ACCENT, opacity: caretOn ? 1 : 0.15 }}>▌</span>
              </div>
              <Badge ok={c.direct.correct} frame={frame} at={90} locale={locale} />
            </div>
            <div
              style={{
                flex: 'none',
                fontSize: 11,
                color: MUTED,
                borderTop: `1px solid ${LINE}`,
                paddingTop: 6,
              }}
            >
              {tr(
                locale,
                '没有中间草稿：省 token、最快，但错了也没有可检查的步骤。',
                'No scratchpad: fewest tokens, fastest — but nothing to inspect or fall back on.',
              )}
            </div>
          </div>

          <div
            style={{
              flex: '1.25 1 0',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 7,
              background: CARD,
              border: `1px solid ${frame >= 180 ? ACCENT : LINE}`,
              boxShadow: frame >= 180 ? `0 0 0 1px ${ACCENT}22, 0 10px 26px ${ACCENT}16` : 'none',
              borderRadius: 11,
              padding: '10px 13px',
              opacity: 0.55 + 0.45 * reveal(frame, 176, 12),
            }}
          >
            <LaneHead
              tag="thinking ON"
              tagColor={ACCENT}
              name={tr(locale, '先想再答 · think → answer', 'Think first, then answer')}
              meter={`think ${k(c.thinking.think_tokens)} tok + ans ${c.thinking.answer_tokens} tok · ${c.thinking.seconds}s`}
            />
            <div
              style={{
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: mono,
                fontSize: 11,
                color: MUTED,
                letterSpacing: 0.6,
              }}
            >
              <span>{tr(locale, '真实思考片段', 'real trace')}</span>
              <span style={{ flex: 1, height: 1, background: LINE }} />
              {trace.more > 0 && (
                <span>
                  {tr(locale, `还有 ${trace.more} 行`, `+${trace.more} more lines`)}
                </span>
              )}
            </div>
            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
                background: PANEL,
                border: `1px solid ${LINE}`,
                borderRadius: 4,
                padding: '7px 9px',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {trace.lines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: mono,
                    fontSize: 11,
                    lineHeight: 1.35,
                    color: INK,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    opacity: reveal(frame, 186 + i * 3, 9),
                  }}
                >
                  {line}
                </div>
              ))}
              {c.thinking.truncated && (
                <div
                  style={{
                    marginTop: 'auto',
                    fontFamily: mono,
                    fontSize: 11,
                    color: RED,
                    opacity: reveal(frame, 220, 8),
                  }}
                >
                  {tr(locale, '（预算用尽，思考被截断）', '(budget exhausted, thinking cut off)')}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 'none' }}>
              <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
                {tr(locale, '答案', 'answer')} →
              </span>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 17,
                  color: c.thinking.answer ? ACCENT : RED,
                  opacity: reveal(frame, 226, 10),
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {c.thinking.answer || tr(locale, '（无答案）', '(no answer)')}
              </span>
              <span style={{ marginLeft: 'auto' }}>
                <Badge ok={c.thinking.correct} frame={frame} at={180} locale={locale} />
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            flex: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
            background: PANEL,
            border: `1px solid ${frame >= 250 ? ACCENT : LINE}`,
            borderRadius: 4,
            padding: '8px 12px',
            opacity: 0.6 + 0.4 * reveal(frame, 246, 10),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>
              {tr(locale, '思考强度 = 思考 token 预算', 'Thinking effort = thinking-token budget')}
            </span>
            <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
              max_new_tokens
            </span>
            <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 11, color: MUTED }}>
              {tr(locale, '真实运行 · 同一问题', 'real runs · same question')}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {c.budgets.map((b, i) => {
              const on = reveal(frame, 252 + i * 12, 9);
              const ratio = Math.min(1, b.max_new ? b.tokens / b.max_new : 0);
              const color = b.truncated ? RED : TEAL;
              return (
                <div
                  key={b.max_new}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    border: `1px solid ${LINE}`,
                    borderRadius: 4,
                    background: CARD,
                    padding: '6px 9px',
                    opacity: 0.35 + 0.65 * on,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontFamily: mono, fontSize: 13, color: INK }}>
                      {k(b.max_new)}
                    </span>
                    <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
                      {tr(locale, 'token 预算', 'token budget')}
                    </span>
                    <span
                      style={{
                        marginLeft: 'auto',
                        fontFamily: mono,
                        fontSize: 11,
                        color: MUTED,
                      }}
                    >
                      {b.seconds}s
                    </span>
                  </div>
                  <div style={{ height: 5, borderRadius: 3, background: PANEL, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${ratio * 100}%`,
                        height: '100%',
                        background: color,
                        opacity: 0.8,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: mono,
                      fontSize: 11,
                      color,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {b.truncated
                      ? tr(locale, `用了 ${k(b.tokens)} · 截断无答案`, `${k(b.tokens)} used · cut, no answer`)
                      : b.has_answer
                        ? tr(locale, `用了 ${k(b.tokens)} · ${b.answer}`, `${k(b.tokens)} used · ${b.answer}`)
                        : tr(locale, `用了 ${k(b.tokens)} · 无答案`, `${k(b.tokens)} used · no answer`)}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: MUTED }}>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                flex: 'none',
                background: frame >= 250 ? ACCENT : MUTED,
              }}
            />
            {tr(
              locale,
              '更多思考 token → 延迟与成本上涨；太小会在思考中途截断。推理模型不是魔法，是把推理期算力花在「想」上。',
              'More thinking tokens → more latency and cost; too small gets cut mid-thought. Reasoning is not magic — it spends inference-time compute on thinking.',
            )}
          </div>
        </div>

        <div
          style={{
            flex: 'none',
            height: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            fontSize: 13,
            color: INK,
            padding: '0 2px',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              flex: 'none',
              background: step === 3 ? ACCENT : step === 2 ? ACCENT : step === 1 ? WARM : INK,
            }}
          />
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
}
