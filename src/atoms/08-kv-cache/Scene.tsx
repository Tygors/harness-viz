import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';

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
const reveal = (frame: number, start: number, dur = 14) => clamp01((frame - start) / dur);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const PROMPT = ['The', 'capital', 'of', 'France', 'is'];
const GEN = ['Paris', '.', 'It', 'is', 'the'];
/** 第 i 个生成 token 被采样出来的帧 */
const SAMPLE_AT = [62, 112, 148, 185, 225];
/** 第 i 个生成 token 作为输入被喂回去的帧（位置 = 5 + i） */
const FEED_AT = [70, 120, 155, 195, 232];
/** 第 i 个生成 token 的 K/V 写入 cache 的帧 */
const CACHE_AT = [88, 132, 170, 207, 242];
/** prompt 五个位置的 K/V 写入 cache 的帧（prefill 并行，错开显示） */
const PROMPT_CACHE_AT = [26, 32, 38, 44, 50];
const TOTAL = PROMPT.length + GEN.length;
const POSITIONS = Array.from({ length: TOTAL }, (_, i) => i);

const cacheStartAt = (i: number) =>
  i < PROMPT.length ? PROMPT_CACHE_AT[i] : CACHE_AT[i - PROMPT.length];
const cacheFilled = (i: number, frame: number) => frame >= cacheStartAt(i);

function Stat({
  label,
  value,
  unit,
  sub,
  color,
}: {
  label: string;
  value: number | string;
  unit: string;
  sub: string;
  color: string;
}) {
  return (
    <div
      style={{
        background: PANEL,
        border: `1px solid ${LINE}`,
        borderRadius: 10,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        minWidth: 0,
      }}
    >
      <span style={{ fontSize: 11, color: MUTED, letterSpacing: 0.8 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
        <span style={{ fontFamily: mono, fontSize: 32, fontWeight: 600, color }}>{value}</span>
        {unit && <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>{unit}</span>}
      </div>
      <span style={{ fontSize: 10, color: MUTED }}>{sub}</span>
    </div>
  );
}

function CostRow({
  label,
  labelColor,
  groups,
  colors,
  groupLabels,
  total,
  frame,
  start,
}: {
  label: string;
  labelColor: string;
  groups: number[];
  colors: string[];
  groupLabels: string[];
  total: string;
  frame: number;
  start: number;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={{ width: 130, flex: 'none', fontSize: 15, color: labelColor }}>{label}</span>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {groups.map((n, gi) => {
            const on = reveal(frame, start + gi * 4, 10);
            return (
              <div
                key={gi}
                style={{ flex: n, display: 'flex', gap: 2, minWidth: 0, opacity: 0.15 + 0.85 * on }}
              >
                {Array.from({ length: n }).map((_, k) => (
                  <div
                    key={k}
                    style={{
                      flex: 1,
                      height: 24,
                      minWidth: 2,
                      borderRadius: 3,
                      background: colors[gi],
                      opacity: 0.45 + 0.55 * on,
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {groupLabels.map((l, gi) => (
            <span
              key={gi}
              style={{
                flex: groups[gi],
                textAlign: 'center',
                fontFamily: mono,
                fontSize: 10,
                color: MUTED,
              }}
            >
              {l}
            </span>
          ))}
        </div>
      </div>
      <span
        style={{
          width: 64,
          flex: 'none',
          textAlign: 'right',
          fontFamily: mono,
          fontSize: 18,
          color: labelColor,
        }}
      >
        {total}
      </span>
    </div>
  );
}

const LOG_ROWS = [
  { at: 62, kind: 'prefill', input: 'prompt ×5', output: 'Paris' },
  { at: 112, kind: 'decode', input: 'Paris', output: '.' },
  { at: 148, kind: 'decode', input: '.', output: 'It' },
  { at: 185, kind: 'decode', input: 'It', output: 'is' },
  { at: 225, kind: 'decode', input: 'is', output: 'the' },
];

function LoopLog({ frame }: { frame: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
      <span
        style={{
          fontFamily: mono,
          fontSize: 10,
          color: MUTED,
          letterSpacing: 1,
          textAlign: 'center',
          marginBottom: 2,
        }}
      >
        forward → sample
      </span>
      {LOG_ROWS.map((r, i) => {
        const on = frame >= r.at;
        const next = i + 1 < LOG_ROWS.length ? LOG_ROWS[i + 1].at : Infinity;
        const current = on && frame < next;
        const tone = r.kind === 'prefill' ? ACCENT : WARM;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '4px 10px',
              borderRadius: 6,
              background: current
                ? r.kind === 'prefill'
                  ? 'rgba(76,125,255,0.10)'
                  : 'rgba(242,184,75,0.10)'
                : 'transparent',
              border: `1px solid ${current ? (r.kind === 'prefill' ? 'rgba(76,125,255,0.4)' : 'rgba(242,184,75,0.4)') : 'transparent'}`,
              opacity: on ? 1 : 0.2,
            }}
          >
            <span style={{ fontFamily: mono, fontSize: 10, width: 52, color: tone }}>{r.kind}</span>
            <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>{r.input}</span>
            <span style={{ fontSize: 11, color: MUTED }}>→</span>
            <span style={{ fontFamily: mono, fontSize: 13, color: on ? INK : MUTED }}>{r.output}</span>
          </div>
        );
      })}
    </div>
  );
}

function StreamBar({ frame, genCount }: { frame: number; genCount: number }) {
  const caretOn = frame % 30 < 15;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '10px 14px',
        background: PANEL,
        border: `1px solid ${LINE}`,
        borderRadius: 10,
      }}
    >
      <span style={{ fontFamily: mono, fontSize: 11, color: ACCENT, letterSpacing: 1, flex: 'none' }}>
        流式输出
      </span>
      <div
        style={{
          fontFamily: mono,
          fontSize: 16,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          minWidth: 0,
        }}
      >
        <span style={{ color: MUTED }}>{PROMPT.join(' ')} </span>
        {GEN.slice(0, genCount).map((t, i) => (
          <span key={`${t}-${i}`} style={{ color: WARM }}>
            {/^[.,!?]/.test(t) ? '' : ' '}
            {t}
          </span>
        ))}
        <span style={{ color: ACCENT, opacity: caretOn ? 1 : 0.15 }}>▌</span>
      </div>
      <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 10, color: MUTED, flex: 'none' }}>
        1 token / chunk
      </span>
    </div>
  );
}

export function KvCacheScene() {
  const frame = useCurrentFrame();

  const genCount = SAMPLE_AT.filter((t) => frame >= t).length;
  const cacheCount = POSITIONS.reduce((n, i) => n + (cacheFilled(i, frame) ? 1 : 0), 0);

  let feedIndex = -1;
  for (let i = 0; i < FEED_AT.length; i++) if (frame >= FEED_AT[i]) feedIndex = i;
  const decoding = feedIndex >= 0;
  const fedPositions = decoding ? [PROMPT.length + feedIndex] : PROMPT.map((_, i) => i);

  const forwardCount = decoding ? 1 : PROMPT.length;
  const attnShape = decoding ? `1×${cacheCount}` : `${PROMPT.length}×${PROMPT.length}`;
  const fedLabel = decoding ? `decode · 只喂「${GEN[feedIndex]}」` : `prefill · 并行 ${PROMPT.length} 个`;
  const liveColor = decoding ? WARM : ACCENT;

  const overlayIn = reveal(frame, 248, 15);

  const caption =
    frame < 70
      ? 'prefill：prompt 一次并行过模型，5 个位置的 K/V 存入 cache，吐出第 1 个 token'
      : frame < 170
        ? 'decode：只把新 token 喂进去；Q 只算 1 个，K/V 读 cache，attention 分数是 1×T'
        : frame < 250
          ? '循环：每步采样 1 个 → 立刻流式返回 → 接回输入；cache 每步 +1'
          : '无 cache 每步重算整个前缀；有 cache 每步只前向 1 个新 token';

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 54,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>
            2.4
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>自回归</span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Streaming + KV cache
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          prefill → decode → stream
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          position: 'relative',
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
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>context + KV cache</span>
            <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
              每层一份 K/V，长度 = 已处理的 token 数
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
              cache {cacheCount}/{TOTAL}
            </span>
            <span
              style={{
                fontFamily: mono,
                fontSize: 11,
                padding: '4px 10px',
                borderRadius: 999,
                color: liveColor,
                background: decoding ? 'rgba(242,184,75,0.10)' : 'rgba(76,125,255,0.10)',
                border: `1px solid ${decoding ? 'rgba(242,184,75,0.5)' : 'rgba(76,125,255,0.5)'}`,
              }}
            >
              {fedLabel}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 24, alignItems: 'stretch' }}>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `34px repeat(${TOTAL}, auto)`,
                  columnGap: 8,
                  rowGap: 10,
                  alignItems: 'center',
                }}
              >
                <span />
                {POSITIONS.map((i) => (
                  <span
                    key={`n-${i}`}
                    style={{
                      fontFamily: mono,
                      fontSize: 10,
                      color: MUTED,
                      textAlign: 'center',
                    }}
                  >
                    {i + 1}
                  </span>
                ))}

                <span style={{ fontSize: 10, color: MUTED, textAlign: 'right', paddingRight: 6 }}>
                  token
                </span>
                {POSITIONS.map((i) => {
                  const isPrompt = i < PROMPT.length;
                  const token = isPrompt
                    ? PROMPT[i]
                    : i - PROMPT.length < genCount
                      ? GEN[i - PROMPT.length]
                      : null;
                  const bornAt = isPrompt ? i * 4 : SAMPLE_AT[i - PROMPT.length];
                  const appear = easeOut(clamp01((frame - bornAt) / 10));
                  const fed = fedPositions.includes(i);
                  const pulse = 0.5 + 0.5 * Math.sin(frame / 7);
                  return (
                    <div
                      key={`t-${i}`}
                      style={{
                        height: 56,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 8px',
                        boxSizing: 'border-box',
                        borderRadius: 8,
                        fontFamily: mono,
                        fontSize: 14,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        minWidth: 34,
                        color: token ? (isPrompt ? INK : WARM) : 'rgba(139,150,168,0.35)',
                        background: token
                          ? isPrompt
                            ? 'rgba(76,125,255,0.12)'
                            : 'rgba(242,184,75,0.12)'
                          : 'transparent',
                        border: token
                          ? `1px solid ${isPrompt ? 'rgba(76,125,255,0.55)' : 'rgba(242,184,75,0.55)'}`
                          : '1px dashed #1E2833',
                        opacity: token
                          ? isPrompt
                            ? 1
                            : 0.25 + 0.75 * appear
                          : 0.5,
                        transform:
                          token && !isPrompt ? `scale(${0.86 + 0.14 * appear})` : undefined,
                        boxShadow:
                          fed && token
                            ? `0 0 ${8 + 6 * pulse}px ${
                                isPrompt ? 'rgba(76,125,255,0.55)' : 'rgba(242,184,75,0.5)'
                              }`
                            : 'none',
                        outline: fed && token ? `1.5px solid ${liveColor}` : '1.5px solid transparent',
                      }}
                    >
                      {token ?? '·'}
                    </div>
                  );
                })}

                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 10,
                    color: ACCENT,
                    textAlign: 'right',
                    paddingRight: 6,
                  }}
                >
                  K
                </span>
                {POSITIONS.map((i) => {
                  const filled = cacheFilled(i, frame);
                  const fill = easeOut(clamp01((frame - cacheStartAt(i)) / 8));
                  return (
                    <div
                      key={`k-${i}`}
                      style={{
                        height: 30,
                        boxSizing: 'border-box',
                        borderRadius: 6,
                        background: filled
                          ? `rgba(76,125,255,${0.1 + 0.22 * fill})`
                          : 'rgba(12,17,25,0.6)',
                        border: filled
                          ? `1px solid rgba(76,125,255,${0.35 + 0.35 * fill})`
                          : '1px dashed #1E2833',
                        opacity: filled ? 0.3 + 0.7 * fill : 0.5,
                      }}
                    />
                  );
                })}

                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 10,
                    color: TEAL,
                    textAlign: 'right',
                    paddingRight: 6,
                  }}
                >
                  V
                </span>
                {POSITIONS.map((i) => {
                  const filled = cacheFilled(i, frame);
                  const fill = easeOut(clamp01((frame - cacheStartAt(i)) / 8));
                  return (
                    <div
                      key={`v-${i}`}
                      style={{
                        height: 30,
                        boxSizing: 'border-box',
                        borderRadius: 6,
                        background: filled
                          ? `rgba(95,208,168,${0.08 + 0.2 * fill})`
                          : 'rgba(12,17,25,0.6)',
                        border: filled
                          ? `1px solid rgba(95,208,168,${0.3 + 0.35 * fill})`
                          : '1px dashed #1E2833',
                        opacity: filled ? 0.3 + 0.7 * fill : 0.5,
                      }}
                    />
                  );
                })}

                <span style={{ fontSize: 10, color: MUTED, textAlign: 'right', paddingRight: 6 }}>
                  forward
                </span>
                {POSITIONS.map((i) => {
                  const active = fedPositions.includes(i);
                  return (
                    <div
                      key={`f-${i}`}
                      style={{
                        height: active ? 6 : 1,
                        borderRadius: 3,
                        background: active ? liveColor : LINE,
                        opacity: active ? 1 : 0.35,
                        boxShadow: active ? `0 0 10px ${liveColor}66` : undefined,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontFamily: mono,
                fontSize: 11,
                color: MUTED,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: ACCENT }} />
                prompt token
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: WARM }} />
                生成 token
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: 'rgba(76,125,255,0.5)',
                  }}
                />
                K cache
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: 'rgba(95,208,168,0.5)',
                  }}
                />
                V cache
              </span>
            </div>

            <LoopLog frame={frame} />
          </div>

          <div
            style={{
              flex: '0 0 330px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
              }}
            >
              <Stat
                label="本步前向"
                value={forwardCount}
                unit="token"
                sub={decoding ? 'Q 只算新 token' : 'prompt 一次并行'}
                color={liveColor}
              />
              <Stat
                label="cache 长度"
                value={cacheCount}
                unit={`/ ${TOTAL}`}
                sub="每层一份 K/V"
                color={ACCENT}
              />
              <Stat
                label="Q·Kᵀ 形状"
                value={attnShape}
                unit=""
                sub="query × 全部 key"
                color={TEAL}
              />
              <Stat
                label="已生成"
                value={genCount}
                unit="token"
                sub="边算边流式返回"
                color={WARM}
              />
            </div>
            <div
              style={{
                padding: '10px 12px',
                border: `1px solid ${LINE}`,
                borderRadius: 10,
                background: PANEL,
                fontSize: 11,
                lineHeight: 1.5,
                color: MUTED,
              }}
            >
              attention 仍要读全部历史 K/V；cache 省掉的是前缀的重复投影 / FFN 重算。
            </div>
          </div>
        </div>

        <StreamBar frame={frame} genCount={genCount} />

        <div
          style={{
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
              background: frame >= 250 ? ACCENT : frame >= 170 ? WARM : INK,
              flex: 'none',
            }}
          />
          {caption}
        </div>

        {overlayIn > 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 12,
              background: CARD,
              border: `1px solid ${LINE}`,
              padding: 34,
              opacity: overlayIn,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 24,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 22, fontWeight: 600 }}>成本对比 · 生成 5 个 token</span>
                <span style={{ fontSize: 12, color: MUTED }}>
                  同样的输出，少做重复前缀计算
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: mono }}>
                <span style={{ fontSize: 42, color: MUTED }}>35</span>
                <span style={{ fontSize: 18, color: MUTED }}>→</span>
                <span style={{ fontSize: 42, color: ACCENT }}>10</span>
                <span style={{ fontSize: 13, color: MUTED }}>次 token 前向</span>
              </div>
            </div>

            <div style={{ fontFamily: mono, fontSize: 11, color: MUTED, letterSpacing: 1 }}>
              每步前向的 token 数
            </div>

            <CostRow
              label="无 KV cache"
              labelColor={MUTED}
              groups={[5, 6, 7, 8, 9]}
              colors={['#5A6577', '#5A6577', '#5A6577', '#5A6577', '#5A6577']}
              groupLabels={['5', '6', '7', '8', '9']}
              total="35 次"
              frame={frame}
              start={256}
            />
            <CostRow
              label="有 KV cache"
              labelColor={ACCENT}
              groups={[5, 1, 1, 1, 1, 1]}
              colors={[ACCENT, WARM, WARM, WARM, WARM, WARM]}
              groupLabels={['prefill', '+1', '+1', '+1', '+1', '+1']}
              total="10 次"
              frame={frame}
              start={268}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                fontFamily: mono,
                fontSize: 11,
                color: MUTED,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: ACCENT }} />
                prefill · 5 个并行
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: WARM }} />
                decode · 每步 1 个
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#5A6577' }} />
                无 cache · 每步重算全前缀
              </span>
            </div>

            <div
              style={{
                borderTop: `1px solid ${LINE}`,
                paddingTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 14,
                color: MUTED,
                lineHeight: 1.6,
              }}
            >
              <span>无 cache：每步把整个前缀重新前向（5 + 6 + 7 + 8 + 9 = 35 次 token 前向）。</span>
              <span>有 cache：prefill 5 次 + 5 个 decode 步各 1 次 = 10。</span>
              <span style={{ color: '#C9D2E0' }}>
                注意：attention 仍随历史长度线性增长（Q=1，K/V=T）；省掉的是前缀的重复投影 / FFN
                与显存带宽。
              </span>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}
