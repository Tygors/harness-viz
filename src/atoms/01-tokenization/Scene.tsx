import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { tr } from '../../i18n/ui';
import type { Locale } from '../../i18n/types';
import type { SceneProps } from '../types';
import { enIds, enTokens, zhIds, zhTokens } from './meta';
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

type Example = {
  label: string;
  color: string;
  raw: string;
  tokens: string[];
  ids: number[];
  note: string;
};

const DATA: Record<Locale, Omit<Example, 'note'>> = {
  en: {
    label: 'EN · nanoGPT',
    color: ACCENT,
    raw: '"The cat sat on the mat"',
    tokens: enTokens,
    ids: enIds,
  },
  zh: {
    label: '中 · MiniMind',
    color: WARM,
    raw: '"大语言模型很强大"',
    tokens: zhTokens,
    ids: zhIds,
  },
};

const pretty = (t: string) => (t === ' ' ? '␣' : t);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function TokenizationScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const data = DATA[locale];
  const ex: Example = {
    ...data,
    note:
      locale === 'en'
        ? 'nanoGPT is character-level: every character (including spaces) is one token.'
        : `中文常按词/字切：${data.tokens.join(' / ')}`,
  };

  const dense = ex.tokens.length > 10;
  const tokenStep = dense ? 4 : 9;
  const idStep = dense ? 4 : 10;
  const idBase = dense ? 110 : 118;

  const rawDim = interpolate(frame, [50, 64], [1, 0.55], CL);
  const captionIn = clamp01((frame - 60) / 20);
  const seqIn = clamp01((frame - 150) / 24);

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
      

      

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          flex: 1,
          minHeight: 0,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 980,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: CARD,
            border: `1px solid ${LINE}`,
            borderRadius: 4,
            padding: 24,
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
            {tr(locale, '原始文本', 'Raw text')}
          </div>
          <div
            style={{
              fontFamily: mono,
              fontSize: 26,
              lineHeight: 1.35,
              opacity: rawDim,
            }}
          >
            {ex.raw}
          </div>

          <div
            style={{
              fontSize: 12,
              color: MUTED,
              letterSpacing: 1,
              margin: '18px 0 10px',
              opacity: clamp01((frame - 46) / 14),
            }}
          >
            TOKENS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {ex.tokens.map((t, i) => {
              const s = spring({
                frame: frame - (52 + i * tokenStep),
                fps,
                config: { damping: 16, stiffness: 120 },
              });
              const appear = clamp01(s);
              const idIn = clamp01((frame - (idBase + i * idStep)) / 16);
              const on = frame >= idBase + i * idStep;
              return (
                <div
                  key={`${t}-${i}`}
                  style={{
                    transform: `translateY(${(1 - appear) * 14}px)`,
                    opacity: appear,
                  }}
                >
                  <div
                    style={{
                      fontFamily: mono,
                      fontSize: dense ? 22 : 26,
                      background: PANEL,
                      border: `1px solid ${on ? ex.color : LINE}`,
                      borderRadius: 4,
                      padding: dense ? '7px 10px' : '9px 14px',
                      color: INK,
                    }}
                  >
                    {pretty(t)}
                  </div>
                  <div
                    style={{
                      marginTop: 5,
                      textAlign: 'center',
                      fontFamily: mono,
                      fontSize: 15,
                      color: ex.color,
                      opacity:  0.28 + 0.72 * idIn,
                    }}
                  >
                    {ex.ids[i]}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 14,
              fontSize: 13,
              color: WARM,
              opacity:  0.28 + 0.72 * captionIn,
              lineHeight: 1.5,
            }}
          >
            {ex.note}
          </div>

          <div style={{ marginTop: 24, opacity: 0.28 + 0.72 * seqIn }}>
            <div
              style={{
                fontSize: 12,
                color: MUTED,
                letterSpacing: 1,
                marginBottom: 8,
              }}
            >
              TOKEN IDS
            </div>
            <div style={{ fontFamily: mono, fontSize: dense ? 15 : 18, lineHeight: 1.5 }}>
              <span style={{ color: WARM }}>ids</span> = [{' '}
              {ex.ids.map((id, i) => (
                <span key={`${id}-${i}`}>
                  <span style={{ color: ex.color }}>{id}</span>
                  {i < ex.ids.length - 1 ? ', ' : ''}
                </span>
              ))}{' '}
              ]
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
