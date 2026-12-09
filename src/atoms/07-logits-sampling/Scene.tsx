import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import zhData from '../../data/groundtruth/zh.json';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
import type { SceneProps } from '../types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const sans =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

const BG = '#0E1116';
const CARD = '#11161D';
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 14) => clamp01((frame - start) / dur);
/** 未到达的阶段保留淡淡轮廓，让整条管线始终可读 */
const dim = (frame: number, start: number, dur = 14) =>
  0.18 + 0.82 * reveal(frame, start, dur);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function softmax(logits: number[], T: number): number[] {
  const max = Math.max(...logits);
  const exps = logits.map((z) => Math.exp((z - max) / T));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

type ExampleSeed = {
  key: Locale;
  label: string;
  color: string;
  tint: string;
  prompt: string;
  r: number;
  tokens: string[];
  logits: number[];
};

type Sample = ExampleSeed & { probs: number[]; chosen: number };

const SEEDS: ExampleSeed[] = [
  {
    key: 'en',
    label: 'EN · nanoGPT',
    color: ACCENT,
    tint: 'rgba(76,125,255,0.55)',
    prompt: 'The capital of France is',
    r: 0.78,
    tokens: ['Paris', 'London', 'Lyon', 'a'],
    logits: [4.2, 2.6, 2.1, 1.8],
  },
  {
    key: 'zh',
    label: '中 · MiniMind',
    color: WARM,
    tint: 'rgba(242,184,75,0.55)',
    prompt: zhData.logits.prompt,
    // top-4 截断后重归一化；r 落在第二候选「最近」的区间
    r: 0.62,
    tokens: zhData.logits.top.map((t) => t.display),
    logits: zhData.logits.top.map((t) => t.logit),
  },
];

const SAMPLES: Sample[] = SEEDS.map((s) => {
  const probs = softmax(s.logits, 1);
  let acc = 0;
  let chosen = probs.length - 1;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i];
    if (s.r < acc) {
      chosen = i;
      break;
    }
  }
  return { ...s, probs, chosen };
});

function StageTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 6,
      }}
    >
      <span style={{ fontSize: 11, color: MUTED, letterSpacing: 1 }}>{children}</span>
      {right}
    </div>
  );
}

function Column({ ex, frame, locale }: { ex: Sample; frame: number; locale: Locale }) {
  const maxP = Math.max(...ex.probs);
  const logitsIn = dim(frame, 0);
  const transIn = dim(frame, 62);
  const probsIn = dim(frame, 72);
  const barsGrow = easeOut(clamp01((frame - 78) / 42));
  const cumIn = dim(frame, 198);
  const markerT = easeOut(clamp01((frame - 206) / 34));
  const chosenIn = reveal(frame, 238, 12);
  const resultIn = dim(frame, 244);

  const rPos = Math.min(ex.r * markerT, 0.999);
  const chosenToken = ex.tokens[ex.chosen];

  return (
    <div
      style={{
        flex: 1,
        maxWidth: 860,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
        boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
        border: `1px solid ${LINE}`,
        borderRadius: 12,
        padding: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: mono, fontSize: 12, letterSpacing: 1, color: ex.color }}>
          {ex.label}
        </span>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>T = 1.0</span>
      </div>

      <div style={{ fontFamily: mono, fontSize: 17, lineHeight: 1.35, marginTop: 8 }}>
        {ex.prompt}
        <span
          style={{
            color: ex.color,
            opacity: frame % 30 < 15 ? 1 : 0.2,
          }}
        >
          ▮
        </span>
      </div>

      <div style={{ opacity: logitsIn, marginTop: 14 }}>
        <StageTitle
          right={
            <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '原始分数', 'raw scores')}
            </span>
          }
        >
          logits
        </StageTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {ex.logits.map((z, i) => (
            <div key={ex.tokens[i]} style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 16,
                  color: i === 0 ? ex.color : INK,
                }}
              >
                {ex.tokens[i]}
              </span>
              <span
                style={{
                  marginLeft: 'auto',
                  fontFamily: mono,
                  fontSize: 13,
                  color: MUTED,
                }}
              >
                {z >= 0 ? '+' : ''}
                {z.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          opacity: transIn,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          margin: '12px 0 8px',
          fontFamily: mono,
          fontSize: 11,
          color: MUTED,
        }}
      >
        <div style={{ width: 2, height: 15, background: LINE }} />
        <span>÷ T → exp → ÷ Σ</span>
        <span style={{ marginLeft: 'auto', color: ex.color }}>softmax(·/T)</span>
      </div>

      <div style={{ opacity: probsIn }}>
        <StageTitle
          right={
            <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '和 = 1', 'sum = 1')}
            </span>
          }
        >
          probs
        </StageTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {ex.probs.map((p, i) => {
            const isChosen = i === ex.chosen && chosenIn > 0;
            const isTop = i === 0;
            const color = isChosen || isTop ? ex.color : '#2B3648';
            return (
              <div key={ex.tokens[i]} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 13,
                    width: 62,
                    color: isChosen || isTop ? ex.color : INK,
                    fontWeight: isChosen ? 600 : 400,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {ex.tokens[i]}
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 14,
                    background: '#0C1119',
                    borderRadius: 7,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${(p / maxP) * 100 * barsGrow}%`,
                      background: color,
                      borderRadius: 7,
                      boxShadow: isChosen ? `0 0 12px ${ex.tint}` : undefined,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 12,
                    width: 36,
                    textAlign: 'right',
                    color: isChosen || isTop ? ex.color : MUTED,
                  }}
                >
                  {Math.round(p * 100)}%
                </span>
                <span
                  style={{
                    width: 10,
                    fontSize: 10,
                    color: ex.color,
                    opacity: isChosen ? chosenIn : 0,
                  }}
                >
                  ◀
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ opacity: cumIn, marginTop: 14 }}>
        <StageTitle
          right={
            <span style={{ fontFamily: mono, fontSize: 10, color: ex.color }}>
              r = {ex.r.toFixed(2)}
            </span>
          }
        >
          {tr(locale, '采样 · 累计概率', 'sample · cumulative')}
        </StageTitle>
        <div style={{ position: 'relative', paddingTop: 14 }}>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: `${rPos * 100}%`,
              transform: 'translateX(-50%)',
              fontFamily: mono,
              fontSize: 10,
              color: INK,
              opacity: markerT > 0 ? 1 : 0,
              whiteSpace: 'nowrap',
            }}
          >
            ↓ r
          </div>
          <div
            style={{
              display: 'flex',
              height: 22,
              borderRadius: 6,
              overflow: 'hidden',
              border: `1px solid ${LINE}`,
            }}
          >
            {ex.probs.map((p, i) => {
              const isChosen = i === ex.chosen;
              return (
                <div
                  key={ex.tokens[i]}
                  style={{
                    width: `${p * 100}%`,
                    height: '100%',
                    background: isChosen && chosenIn > 0 ? ex.tint : i % 2 === 0 ? '#1B2431' : '#222E3D',
                  }}
                />
              );
            })}
          </div>
          <div
            style={{
              position: 'absolute',
              top: 14,
              bottom: 0,
              left: `${rPos * 100}%`,
              width: 2,
              background: INK,
              boxShadow: '0 0 6px rgba(236,234,228,0.6)',
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 4,
              fontFamily: mono,
              fontSize: 9,
              color: MUTED,
            }}
          >
            <span>0</span>
            <span>1</span>
          </div>
        </div>
      </div>

      <div
        style={{
          opacity: resultIn,
          marginTop: 'auto',
          paddingTop: 10,
          borderTop: `1px solid ${LINE}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>next =</span>
          <span style={{ fontFamily: mono, fontSize: 19, color: ex.color }}>"{chosenToken}"</span>
          <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
            argmax "{ex.tokens[0]}"
          </span>
        </div>
        <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>
          {ex.chosen === 0
            ? tr(
                locale,
                `r=${ex.r.toFixed(2)} 落在「${chosenToken}」区间 · 这次刚好是最大候选`,
                `r=${ex.r.toFixed(2)} falls in "${chosenToken}" · this time it is the max candidate`,
              )
            : tr(
                locale,
                `r=${ex.r.toFixed(2)} 落在「${chosenToken}」区间 · T>0 时不一定是最大`,
                `r=${ex.r.toFixed(2)} falls in "${chosenToken}" · T>0 does not always pick the max`,
              )}
        </div>
      </div>
    </div>
  );
}

function TempMini({
  T,
  logits,
  frame,
  locale,
}: {
  T: number;
  logits: number[];
  frame: number;
  locale: Locale;
}) {
  const probs = softmax(logits, T);
  const active = T === 1;
  const label = T < 1 ? tr(locale, '更尖', 'sharper') : T > 1 ? tr(locale, '更平', 'flatter') : tr(locale, '基准', 'baseline');
  const grow = easeOut(clamp01((frame - 128) / 42));
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        padding: '8px 10px',
        borderRadius: 8,
        background: '#0C1119',
        border: `1px solid ${active ? 'rgba(76,125,255,0.5)' : LINE}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 6,
        }}
      >
        <span style={{ fontFamily: mono, fontSize: 11, color: active ? ACCENT : MUTED }}>
          T = {T}
        </span>
        <span style={{ fontSize: 10, color: active ? ACCENT : MUTED }}>{label}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {probs.map((p, i) => (
          <div
            key={i}
            style={{ height: 5, borderRadius: 3, background: '#1A2330', overflow: 'hidden' }}
          >
            <div
              style={{
                height: '100%',
                width: `${p * 100 * grow}%`,
                borderRadius: 3,
                background: i === 0 ? ACCENT : '#3A4658',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function TempPanel({
  frame,
  logits,
  locale,
}: {
  frame: number;
  logits: number[];
  locale: Locale;
}) {
  return (
    <div style={{ opacity: dim(frame, 120), borderTop: `1px solid ${LINE}`, paddingTop: 10 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 8,
        }}
      >
        <span style={{ fontSize: 11, color: MUTED, letterSpacing: 1 }}>
          {tr(locale, '温度 T · 一把锐度旋钮', 'Temperature T · a sharpness dial')}
        </span>
        <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
          {tr(locale, 'logits ÷ T → exp → 归一化（和仍为 1）', 'logits ÷ T → exp → normalize (still sums to 1)')}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {[0.5, 1, 2].map((T) => (
          <TempMini key={T} T={T} logits={logits} frame={frame} locale={locale} />
        ))}
      </div>
    </div>
  );
}

export function LogitsSamplingScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const sample = SAMPLES.find((s) => s.key === locale) ?? SAMPLES[0];

  const caption =
    frame < 65
      ? tr(locale, 'logits：每个候选 token 一个原始分数，可为负，和不等于 1', 'Logits: one raw score per candidate; can be negative; does not sum to 1')
      : frame < 200
        ? tr(locale, 'softmax(logits / T)：除温度 → 取指数 → 归一化；T 小更尖，T 大更平', 'softmax(logits / T): divide by T → exp → normalize; small T is sharper, large T is flatter')
        : frame < 260
          ? tr(locale, '抽一个 r ~ U(0,1)，看它落在哪个累计概率区间——不一定选最大', 'Draw r ~ U(0,1) and see which cumulative interval it lands in — not necessarily the max')
          : tr(locale, 'T→0 退化为 argmax；top-k / top-p 先截断候选再抽样', 'T→0 reduces to argmax; top-k / top-p truncate candidates before sampling');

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
            2.3
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, '采样', 'Sampling')}
          </span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Logits → Softmax → Sampling
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          logits → probs → sample
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            flex: 1,
            minHeight: 0,
          }}
        >
          <Column ex={sample} frame={frame} locale={locale} />
        </div>

        <TempPanel frame={frame} logits={sample.logits} locale={locale} />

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
              background: frame >= 260 ? ACCENT : frame >= 200 ? WARM : INK,
              flex: 'none',
            }}
          />
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
}
