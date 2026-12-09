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
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';

type Cand = { t: string; p: number };
type Example = {
  lang: 'en' | 'zh';
  label: string;
  color: string;
  prompt: string;
  gap: string;
  append: string;
  cands: Cand[];
  note: string;
};

const ZH_NEXT = zhData.nextToken;
const ZH_TOP = ZH_NEXT.candidates[0];

const EXAMPLES: Example[] = [
  {
    lang: 'en',
    label: 'EN · nanoGPT',
    color: ACCENT,
    prompt: 'The capital of France is',
    gap: ' ',
    append: 'Paris',
    cands: [
      { t: 'Paris', p: 0.82 },
      { t: 'London', p: 0.06 },
      { t: 'Lyon', p: 0.03 },
      { t: 'a', p: 0.02 },
    ],
    note: '↻ Append "Paris", feed the new context back, predict again.',
  },
  {
    lang: 'zh',
    label: '中 · MiniMind',
    color: WARM,
    prompt: ZH_NEXT.prompt,
    gap: '',
    append: ZH_TOP.display,
    cands: ZH_NEXT.candidates.map((c) => ({ t: c.display, p: c.prob })),
    note: `↻ 接上「${ZH_TOP.display}」，把新上下文再喂回去，预测下一个`,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function NextTokenScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const examples = EXAMPLES.filter((e) => e.lang === locale);
  const barsIn = clamp01((frame - 55) / 20);
  const appendIn = clamp01((frame - 165) / 20);
  const loopIn = clamp01((frame - 230) / 20);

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
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span
            style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}
          >
            0.2
          </span>
          <span style={{ fontSize: 26, fontWeight: 600 }}>
            {tr(locale, '预测下一个字', 'Predict the next token')}
          </span>
          <span style={{ fontSize: 22, color: MUTED, letterSpacing: 1 }}>
            Next-token
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 15, color: MUTED }}>
          context → probs → pick → append
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '22px 0 26px' }} />

      <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
        {examples.map((ex) => {
          const maxP = ex.cands[0].p;
          return (
            <div
              key={ex.label}
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
                boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
                border: `1px solid ${LINE}`,
                borderRadius: 12,
                padding: 20,
              }}
            >
              <div
                style={{
                  fontFamily: mono,
                  fontSize: 13,
                  letterSpacing: 1,
                  color: ex.color,
                  marginBottom: 14,
                }}
              >
                {ex.label}
              </div>

              <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginBottom: 8 }}>
                {tr(locale, '上下文', 'Context')}
              </div>
              <div style={{ fontFamily: mono, fontSize: 24, lineHeight: 1.4 }}>
                {ex.prompt}
                {appendIn > 0 ? (
                  <span style={{ color: ex.color, opacity: appendIn }}>
                    {ex.gap}
                    {ex.append}
                  </span>
                ) : (
                  <span style={{ opacity: frame % 30 < 15 ? 1 : 0.15 }}>▮</span>
                )}
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: MUTED,
                  letterSpacing: 1,
                  margin: '24px 0 12px',
                  opacity: barsIn,
                }}
              >
                {tr(locale, '下一个 token 的概率', 'Next-token probabilities')}
              </div>

              <div style={{ opacity: barsIn }}>
                {ex.cands.map((c, i) => {
                  const isTop = i === 0;
                  return (
                    <div
                      key={c.t}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 18,
                          width: 84,
                          color: isTop ? ex.color : INK,
                        }}
                      >
                        {c.t}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: 16,
                          background: '#0C1119',
                          borderRadius: 8,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${(c.p / maxP) * 100}%`,
                            background: isTop ? ex.color : '#2B3648',
                            borderRadius: 8,
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 14,
                          width: 46,
                          textAlign: 'right',
                          color: isTop ? ex.color : MUTED,
                        }}
                      >
                        {Math.round(c.p * 100)}%
                      </span>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: WARM,
                  opacity: loopIn,
                }}
              >
                {ex.note}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
