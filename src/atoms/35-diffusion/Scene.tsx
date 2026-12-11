import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { DIFFUSION } from '../../data/diffusion';
import type { DiffusionGen, Milestone } from '../../data/diffusion';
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
const VIOLET = '#A78BFA';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const f2 = (n?: number | null) => (n != null && n !== 0 ? n.toFixed(2) : '—');

const ASSETS = import.meta.glob('./assets/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const src = (name?: string) => (name ? ASSETS[`./assets/${name}`] ?? '' : '');

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.4,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: '1px 5px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function SectionHead({ tag, sub, color }: { tag: string; sub: string; color: string }) {
  return (
    <div style={{ width: 108, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1, color }}>{tag}</span>
      <span style={{ fontFamily: mono, fontSize: 7.8, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function Band({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '6px 10px',
        opacity: active ? 1 : 0.5,
      }}
    >
      {children}
    </div>
  );
}

function Thumb({ image, label, color, size = 48, reveal = 1, sub }: {
  image?: string;
  label: string;
  color: string;
  size?: number;
  reveal?: number;
  sub?: string;
}) {
  const url = src(image);
  return (
    <div
      style={{
        width: size,
        flex: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        opacity: reveal,
      }}
    >
      {url ? (
        <img
          src={url}
          alt={label}
          style={{
            width: size,
            height: size,
            objectFit: 'cover',
            borderRadius: 4,
            border: `1px solid ${color}55`,
            display: 'block',
          }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: 4,
            border: `1px dashed ${LINE}`,
            background: `repeating-linear-gradient(45deg, ${PANEL}, ${PANEL} 5px, ${CARD} 5px, ${CARD} 10px)`,
          }}
        />
      )}
      <span style={{ fontFamily: mono, fontSize: 6.8, color, whiteSpace: 'nowrap' }}>{label}</span>
      {sub ? (
        <span style={{ fontFamily: mono, fontSize: 6.4, color: MUTED, whiteSpace: 'nowrap' }}>
          {sub}
        </span>
      ) : null}
    </div>
  );
}

function Spark({ values, color, width, height, progress = 1 }: {
  values: number[];
  color: string;
  width: number;
  height: number;
  progress?: number;
}) {
  if (!values.length) {
    return (
      <div style={{ width, height, borderBottom: `1px solid ${LINE}` }}>
        <span style={{ fontFamily: mono, fontSize: 7, color: MUTED }}>—</span>
      </div>
    );
  }
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const n = values.length;
  const pts = values.map((v, i) => {
    const x = (i / Math.max(1, n - 1)) * width;
    const y = height - 3 - ((v - lo) / span) * (height - 6);
    return [x, y];
  });
  const shown = clamp01(progress) * (n - 1);
  const cut = Math.floor(shown);
  const line = pts
    .slice(0, cut + 1)
    .map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' ');
  const last = pts[Math.min(n - 1, cut)];
  return (
    <svg width={width} height={height} style={{ flex: 'none', display: 'block' }}>
      <line x1="0" y1={height - 1} x2={width} y2={height - 1} stroke={LINE} strokeWidth="1" />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" />
      {last ? <circle cx={last[0]} cy={last[1]} r="2.2" fill={color} /> : null}
    </svg>
  );
}

function AlphaCurve({ values, markerTimes, color, width = 158, height = 52 }: {
  values: number[];
  markerTimes: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  if (!values.length) {
    return <div style={{ width, height, borderBottom: `1px solid ${LINE}` }} />;
  }
  const n = values.length;
  const pt = (i: number) => {
    const x = (i / Math.max(1, n - 1)) * width;
    const y = 4 + (1 - values[i]) * (height - 10);
    return [x, y] as const;
  };
  const line = values.map((_, i) => {
    const [x, y] = pt(i);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return (
    <svg width={width} height={height} style={{ flex: 'none', display: 'block' }}>
      <line x1="0" y1={height - 6} x2={width} y2={height - 6} stroke={LINE} strokeWidth="1" />
      <path d={line} fill="none" stroke={color} strokeWidth="1.4" />
      {markerTimes.map((t) => {
        const [x, y] = pt(Math.min(n - 1, Math.max(0, Math.round((t / 999) * (n - 1)))));
        return <circle key={t} cx={x} cy={y} r="2.1" fill={color} opacity={0.85} />;
      })}
    </svg>
  );
}

function cleanToken(t: string) {
  return t.replace(/<\/w>/g, '').replace(/^▁/, '').replace(/^##/, '');
}

function Tokens({ tokens, color }: { tokens: string[]; color: string }) {
  const visible = tokens.filter(
    (t) => !t.startsWith('<|') && !['[gMASK]', '[eop]', 'sop', '<s>', '</s>'].includes(t),
  );
  if (!visible.length) {
    return <span style={{ fontFamily: mono, fontSize: 9, color: MUTED }}>—</span>;
  }
  const shown = visible.slice(0, 18);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, maxHeight: 38, overflow: 'hidden' }}>
      {shown.map((t, i) => (
        <span
          key={`${t}-${i}`}
          style={{
            fontFamily: mono,
            fontSize: 8,
            color: INK,
            background: `${color}18`,
            border: `1px solid ${color}44`,
            borderRadius: 3,
            padding: '0 4px',
            whiteSpace: 'nowrap',
          }}
        >
          {cleanToken(t) || '·'}
        </span>
      ))}
      {visible.length > shown.length ? (
        <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>
          +{visible.length - shown.length}
        </span>
      ) : null}
    </div>
  );
}

function NormBars({ norms, color, width = 128, height = 30 }: {
  norms: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  const values = norms.filter((v) => Number.isFinite(v)).slice(0, 22);
  if (!values.length) {
    return <div style={{ width, height, borderBottom: `1px solid ${LINE}` }} />;
  }
  const max = Math.max(...values) || 1;
  const bw = width / values.length;
  return (
    <svg width={width} height={height} style={{ flex: 'none', display: 'block' }}>
      <line x1="0" y1={height - 1} x2={width} y2={height - 1} stroke={LINE} strokeWidth="1" />
      {values.map((v, i) => {
        const h = Math.max(1, (v / max) * (height - 5));
        return (
          <rect
            key={i}
            x={i * bw + 0.4}
            y={height - 2 - h}
            width={Math.max(1, bw - 1.2)}
            height={h}
            fill={color}
            opacity={0.4 + 0.6 * (v / max)}
          />
        );
      })}
    </svg>
  );
}

export function DiffusionScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const P = locale === 'zh' ? DIFFUSION.zh : DIFFUSION.en;
  const isEn = locale !== 'zh';
  const gen: DiffusionGen = P.gen;
  const vid = DIFFUSION.video;

  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 40));

  const fwd = DIFFUSION.en.forward.steps;
  const ac = DIFFUSION.en.scheduler.alphas_cumprod ?? [];
  const markerTimes = (DIFFUSION.en.forward.steps ?? []).map((s) => s.t);

  const miles: Milestone[] = [...gen.milestones];
  if (!miles.some((m) => m.step === gen.steps)) {
    miles.push({ step: gen.steps, t: 0, image: gen.final, latent_l2: null });
  }
  const lat = (gen.latent_l2_series ?? []).filter((v) => Number.isFinite(v));
  const latText =
    lat.length > 1 ? `${f2(lat[0])} → ${f2(lat[lat.length - 1])}` : '—';

  const vidFrames = vid.frame_assets ?? [];
  const vidIdx = vidFrames.length
    ? Math.floor(((frame - 250) / 30) * vid.fps) % vidFrames.length
    : 0;
  const motionAvg =
    vid.motion.length > 0
      ? vid.motion.reduce((a, b) => a + b, 0) / vid.motion.length
      : 0;

  const stepThumbs = miles.filter((m) => m.step <= gen.steps);
  const samplePicks = isEn
    ? [5, 10, 20, gen.steps]
    : [5, 10, 15, gen.steps];
  const sampleMiles = samplePicks.map((s) => {
    const fb = mileFor(s, miles);
    return fb;
  });

  function mileFor(s: number, list: Milestone[]): Milestone {
    const exact = list.find((m) => m.step === s);
    if (exact) return exact;
    return list[list.length - 1] ?? { step: s, t: 0, image: '', latent_l2: null };
  }

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>6.3</span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, '扩散 · 从噪声里雕出图像', 'Diffusion · sculpting images out of noise')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {P.model.family} · {P.model.text_encoder} · {DIFFUSION.gpu}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '11px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 9,
        }}
      >
        {/* 1 · forward process */}
        <Band active={step === 0}>
          <SectionHead
            tag="FORWARD"
            color={WARM}
            sub={tr(locale, '加噪：闭式，任意 t 一步算', 'add noise: closed form, any t')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, opacity: p1 }}>
            <div style={{ display: 'flex', gap: 7 }}>
              {fwd.map((s, i) => (
                <Thumb
                  key={s.t}
                  image={s.image}
                  size={60}
                  color={WARM}
                  label={`t=${s.t}`}
                  sub={`ᾱ ${s.alpha_bar.toFixed(3)}`}
                  reveal={clamp01((p1 - i * 0.13) * 2.4)}
                />
              ))}
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED }}>
                ᾱ_t: 1.0 → 0.0 · {DIFFUSION.en.scheduler.train_steps} steps
              </span>
              <AlphaCurve values={ac} markerTimes={markerTimes} color={WARM} />
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <Chip text="x_t = √ᾱ_t·x₀ + √(1−ᾱ_t)·ε" color={WARM} />
                <Chip text={`latent ${P.model.latent_channels}×${P.model.size / 8}×${P.model.size / 8}`} color={MUTED} />
                <Chip text={`${P.model.size}² px → 48× fewer`} color={MUTED} />
              </div>
            </div>
          </div>
        </Band>

        {/* 2 · reverse / denoising */}
        <Band active={step === 1}>
          <SectionHead
            tag="REVERSE"
            color={TEAL}
            sub={tr(locale, 'UNet 预测噪声，调度器去掉一点', 'UNet predicts noise, scheduler removes a bit')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, opacity: p2 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {stepThumbs.map((m, i) => (
                <Thumb
                  key={m.step}
                  image={m.image}
                  size={46}
                  color={TEAL}
                  label={m.step === gen.steps ? tr(locale, '完成', 'final') : `step ${m.step}`}
                  reveal={clamp01((p2 - i * 0.1) * 2.2)}
                />
              ))}
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED }}>
                {tr(locale, 'latent L2', 'latent L2')} {latText}
              </span>
              <Spark values={lat} color={TEAL} width={150} height={40} progress={p2} />
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <Chip text={`${gen.steps} × UNet`} color={TEAL} filled />
                <Chip text={`${f2(gen.wall_s)} s`} color={TEAL} />
                <Chip text={`seed ${gen.seed}`} color={MUTED} />
                <Chip text={`guidance ${gen.guidance}`} color={MUTED} />
              </div>
            </div>
            {isEn ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flex: 'none' }}>
                <Thumb image={DIFFUSION.en.cfg.images[0]} size={44} color={VIOLET} label="CFG 1.0" reveal={p2} />
                <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>↔</span>
                <Thumb image={DIFFUSION.en.cfg.images[1]} size={44} color={VIOLET} label={`CFG ${gen.guidance}`} reveal={p2} />
              </div>
            ) : null}
          </div>
        </Band>

        {/* 3 · text conditioning */}
        <Band active={step === 2}>
          <SectionHead
            tag="CONDITION"
            color={ACCENT}
            sub={tr(locale, 'prompt → token → 每步 cross-attention', 'prompt → token → cross-attention')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, opacity: p3 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 9,
                  color: INK,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  minWidth: 0,
                }}
              >
                “{P.text.prompt}”
              </span>
              <Chip text={`${P.text.n_tokens} tokens`} color={ACCENT} />
              <Chip text={`window ${P.text.position_count}`} color={MUTED} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <Tokens tokens={P.text.tokens} color={ACCENT} />
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, flex: 'none' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED }}>
                    {tr(locale, '文本位置范数', 'text position norms')}
                  </span>
                  <NormBars norms={P.text.position_norms} color={ACCENT} />
                </div>
                <div
                  style={{
                    fontFamily: mono,
                    fontSize: 8,
                    color: ACCENT,
                    border: `1px solid ${ACCENT}55`,
                    borderRadius: 4,
                    padding: '3px 6px',
                    lineHeight: 1.5,
                    whiteSpace: 'nowrap',
                  }}
                >
                  K/V {P.text.position_count}×{P.text.embed_dim}
                  <br />
                  {tr(locale, '每步复用', 'reused each step')}
                </div>
              </div>
            </div>
          </div>
        </Band>

        {/* 4 · sampling cost + video */}
        <Band active={step === 3}>
          <SectionHead
            tag="SAMPLE"
            color={VIOLET}
            sub={tr(locale, '步数 = 成本；视频加时间维', 'steps = cost; video adds time')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, opacity: p4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              {sampleMiles.map((m) => (
                <Thumb
                  key={m.step}
                  image={m.image}
                  size={42}
                  color={VIOLET}
                  label={
                    m.step === gen.steps
                      ? tr(locale, '完成', 'final')
                      : `${m.step} ${tr(locale, '步', 'steps')}`
                  }
                />
              ))}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginLeft: 2 }}>
                <Chip text={`${gen.steps} steps`} color={VIOLET} filled />
                <Chip text={`${f2(gen.wall_s)} s`} color={VIOLET} />
                <Chip text={P.model.family} color={MUTED} />
              </div>
            </div>

            <div style={{ width: 1, height: 86, background: LINE, flex: 'none' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0, flex: 1 }}>
              <Thumb
                image={vidFrames[vidIdx]}
                size={76}
                color={VIOLET}
                label={`${tr(locale, '第', 'frame ')}${vidIdx + 1}/${vid.frames}`}
                reveal={1}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                <span style={{ fontFamily: mono, fontSize: 8.5, color: VIOLET }}>
                  AnimateDiff-Lightning · {vid.steps} steps
                </span>
                <div style={{ display: 'flex', gap: 2 }}>
                  {vidFrames.map((f, i) => (
                    <span
                      key={f}
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 1.5,
                        background: i === vidIdx ? VIOLET : LINE,
                        opacity: i === vidIdx ? 1 : 0.7,
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontFamily: mono, fontSize: 7.8, color: MUTED, whiteSpace: 'nowrap' }}>
                  {vid.frames} frames · {vid.fps} fps · {vid.duration_s.toFixed(1)} s · {vid.size}px
                </span>
                <span style={{ fontFamily: mono, fontSize: 7.8, color: MUTED, whiteSpace: 'nowrap' }}>
                  {tr(locale, '真跑', 'real')} {f2(vid.wall_s)} s · motion {f2(motionAvg)}
                </span>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 7.2,
                    color: MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: 260,
                  }}
                >
                  {tr(locale, '数字人 = 文本条件换成音频 + 动作', 'avatar = swap text for audio + motion')}
                </span>
              </div>
            </div>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
