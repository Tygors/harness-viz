import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { tr } from '../../i18n/ui';
import { enTokens, zhTokens } from '../01-tokenization/meta';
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
const MAX = 10;
const showToken = (t: string) => (t === ' ' ? '␣' : t);

function TokenBox({
  token,
  active,
  color,
  compact,
}: {
  token: string;
  active: boolean;
  color: string;
  compact: boolean;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        padding: compact ? '5px 2px' : '8px 3px',
        textAlign: 'center',
        fontFamily: mono,
        fontSize: compact ? 11 : 15,
        color: active ? color : INK,
        background: active ? `${color}14` : PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 5,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {showToken(token)}
    </div>
  );
}

function Badge({ color, children }: { color: string; children: string }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 9,
        color,
        border: `1px solid ${color}33`,
        background: PANEL,
        borderRadius: 6,
        padding: '2px 6px',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

export function TrainDataScene({ focus = 'all', locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const shown: Array<'en' | 'zh'> = focus === 'all' ? ['en', 'zh'] : [focus];
  const compact = focus === 'all';
  const sweep = clamp01((frame - 90) / 60);

  const caption =
    stage === 1
      ? tr(
          locale,
          '文本先变成 token id；同一串 token 既当 x，也当 y 的来源。',
          'Turn text into token ids; the same sequence is the source of both x and y.',
        )
      : stage === 2
        ? tr(
            locale,
            'x = ids[:-1]，y = ids[1:]；位置 t 的 x 要预测 y[t] = 下一个 token。',
            'x = ids[:-1], y = ids[1:]; at position t, x predicts y[t] = the next token.',
          )
        : stage === 3
          ? tr(
              locale,
              '训练时随机截取窗口；一个 batch 是多个 window，x / y 形状一致。',
              'Training samples random windows; one batch holds several windows, with x / y the same shape.',
            )
          : tr(
              locale,
              '模型对每个位置输出 logits；loss 对所有位置求平均——每个 token 都在学下一个 token。',
              'The model emits logits at every position; loss averages over all positions — every token learns the next one.',
            );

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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.1</span>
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
            {tr(locale, '训练数据 · x → y', 'Training data · x → y')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          x = ids[:-1] · y = ids[1:]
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
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10 }}>
          {shown.map((loc) => {
            const all = (loc === 'en' ? enTokens : zhTokens).slice(0, MAX);
            const xs = all.slice(0, -1);
            const ys = all.slice(1);
            const n = xs.length;
            const active = Math.min(n - 1, Math.floor(sweep * n));
            const windowSize = Math.min(8, n);

            return (
              <div
                key={loc}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: compact ? 8 : 12,
                }}
              >
                <div style={{ flex: 'none', display: 'flex', alignItems: 'baseline', gap: 6 }}>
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
                  <span style={{ fontFamily: mono, fontSize: 9, color: MUTED }}>
                    {loc === 'en' ? 'char-level' : 'word / subword'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 3, opacity: stage === 1 ? 1 : 0.55 }}>
                  {all.map((t, i) => (
                    <TokenBox
                      key={`${t}-${i}`}
                      token={t}
                      active={stage === 1}
                      color={ACCENT}
                      compact={compact}
                    />
                  ))}
                </div>

                <div
                  style={{
                    display: stage === 1 ? 'none' : 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    marginTop: 4,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontFamily: mono, fontSize: 10, color: MUTED, width: 18 }}>x</span>
                    <div style={{ flex: 1, display: 'flex', gap: 3, minWidth: 0 }}>
                      {xs.map((t, i) => {
                        const inWindow = stage === 3 && i < windowSize;
                        const activeCol = stage === 2 && i === active;
                        const allOn = stage === 4;
                        const color = allOn ? TEAL : inWindow ? WARM : ACCENT;
                        return (
                          <TokenBox
                            key={`x-${t}-${i}`}
                            token={t}
                            active={activeCol || inWindow || allOn}
                            color={color}
                            compact={compact}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 4 }}>
                    <span style={{ width: 18, flex: 'none' }} />
                    <div style={{ flex: 1, display: 'flex', gap: 3, minWidth: 0 }}>
                      {xs.map((_, i) => {
                        const visible =
                          stage === 2 ? i === active : stage === 3 ? i < windowSize : stage === 4;
                        return (
                          <div
                            key={`a-${i}`}
                            style={{
                              flex: 1,
                              textAlign: 'center',
                              fontFamily: mono,
                              fontSize: 10,
                              color: visible ? (stage === 4 ? TEAL : WARM) : LINE,
                              opacity: visible ? 1 : 0.25,
                            }}
                          >
                            ↓
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontFamily: mono, fontSize: 10, color: MUTED, width: 18 }}>y</span>
                    <div style={{ flex: 1, display: 'flex', gap: 3, minWidth: 0 }}>
                      {ys.map((t, i) => {
                        const inWindow = stage === 3 && i < windowSize;
                        const activeCol = stage === 2 && i === active;
                        const allOn = stage === 4;
                        const color = allOn ? TEAL : inWindow ? WARM : ACCENT;
                        return (
                          <TokenBox
                            key={`y-${t}-${i}`}
                            token={t}
                            active={activeCol || inWindow || allOn}
                            color={color}
                            compact={compact}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div style={{ flex: 'none', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {stage === 3 && <Badge color={WARM}>{`window ${windowSize} · batch 4`}</Badge>}
                  {stage === 4 && <Badge color={TEAL}>loss = mean CE · B×T</Badge>}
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
            gap: 8,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: stage === 4 ? TEAL : stage === 3 ? WARM : ACCENT,
              flex: 'none',
            }}
          />
          <span style={{ fontSize: 12, lineHeight: 1.4, color: '#C9D2E0', minWidth: 0 }}>{caption}</span>
        </div>

        <div style={{ flex: 'none', fontFamily: mono, fontSize: 8, color: MUTED, opacity: 0.85 }}>
          {tr(
            locale,
            'code: nanoGPT get_batch · EN 字符级 / 中文词-子词 token',
            'code: nanoGPT get_batch · EN char-level / ZH word-subword tokens',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
