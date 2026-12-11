import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import zhData from '../../data/groundtruth/zh.json';
import { tr } from '../../i18n/ui';
import type { SceneProps } from '../types';
import { fonts, palette } from '../../scene/theme';


const mono = fonts.mono;
const PANEL = palette.surfaceAlt;
const sans = fonts.sans;
const BG = palette.bg;
const CARD = palette.surface;
const LINE = palette.border;
const INK = palette.ink;
const MUTED = palette.muted;
const ACCENT = palette.accent;
const WARM = palette.warm;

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
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />
      

      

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
                background: CARD,
                border: `1px solid ${LINE}`,
                borderRadius: 4,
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
                  <span style={{ color: ex.color, opacity:  0.28 + 0.72 * appendIn }}>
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
                  opacity:  0.28 + 0.72 * barsIn,
                }}
              >
                {tr(locale, '下一个 token 的概率', 'Next-token probabilities')}
              </div>

              <div style={{ opacity:  0.28 + 0.72 * barsIn }}>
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
                          background: PANEL,
                          borderRadius: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${(c.p / maxP) * 100}%`,
                            background: isTop ? ex.color : LINE,
                            borderRadius: 4,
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
                  opacity:  0.28 + 0.72 * loopIn,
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
