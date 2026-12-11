import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { MULTIMODAL } from '../../data/multimodal';
import type { AsrRun, TtsRun } from '../../data/multimodal';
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
const n0 = (n: number | null | undefined) => (n ? `${Math.round(n)}` : '—');
const s2 = (n: number) => (n ? n.toFixed(2) : '—');

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.5,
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
    <div style={{ width: 116, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1, color }}>{tag}</span>
      <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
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
        gap: 13,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '8px 12px',
        opacity: active ? 1 : 0.54,
      }}
    >
      {children}
    </div>
  );
}

function Wave({ env, color, width = 210, height = 34, progress = 1 }: {
  env: number[];
  color: string;
  width?: number;
  height?: number;
  progress?: number;
}) {
  const mid = height / 2;
  const data = env.length ? env : new Array(64).fill(0);
  const pts = data.map((v, i) => [
    (i / Math.max(1, data.length - 1)) * width,
    mid - clamp01(v) * (mid - 2),
  ]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L ${width} ${mid} L 0 ${mid} Z`;
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <clipPath id={`mm-wave-${color.replace('#', '')}`}>
          <rect x="0" y="0" width={width * progress} height={height} />
        </clipPath>
      </defs>
      <line x1="0" y1={mid} x2={width} y2={mid} stroke={LINE} strokeWidth="1" />
      <path d={area} fill={color} opacity="0.18" clipPath={`url(#mm-wave-${color.replace('#', '')})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        clipPath={`url(#mm-wave-${color.replace('#', '')})`}
      />
    </svg>
  );
}

function Mel({ rows: rawRows, color, reveal }: { rows: number[][]; color: string; reveal: number }) {
  const W = 214;
  const H = 58;
  // Draw every other cell: 40×56 real grid -> ~20×28 rects keeps 30 fps cheap.
  const rows = rawRows.filter((_, i) => i % 2 === 0).map((row) => row.filter((_, j) => j % 2 === 0));
  const r = rows.length;
  const c = rows[0]?.length ?? 0;
  if (!r || !c) {
    return (
      <div
        style={{
          width: W,
          height: H,
          borderRadius: 4,
          border: `1px solid ${LINE}`,
          background: `repeating-linear-gradient(90deg, ${PANEL}, ${PANEL} 6px, ${CARD} 6px, ${CARD} 12px)`,
        }}
      />
    );
  }
  const cw = W / c;
  const ch = H / r;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ flex: 'none' }}>
      {rows.map((row, y) =>
        row.map((v, x) => (
          <rect
            key={`${x}-${y}`}
            x={x * cw}
            y={y * ch}
            width={cw + 0.4}
            height={ch + 0.4}
            fill={color}
            opacity={clamp01(v * reveal) * 0.85 + 0.03}
          />
        )),
      )}
    </svg>
  );
}

const langLabel = (locale: 'en' | 'zh', lang: string) => {
  if (lang === 'Chinese') return tr(locale, '中文', 'Chinese');
  if (lang === 'English') return tr(locale, '英文', 'English');
  return lang;
};

function RunRow({ run, color, show, locale }: {
  run: AsrRun;
  color: string;
  show: number;
  locale: 'en' | 'zh';
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        minWidth: 0,
        opacity: show,
        padding: '2px 0',
      }}
    >
      <Chip text={run.kind === 'human' ? tr(locale, '真人', 'HUMAN') : 'TTS'} color={color} filled />
      <span
        style={{
          fontFamily: mono,
          fontSize: 8.5,
          color: MUTED,
          flex: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {run.language ? langLabel(locale, run.language) : '—'} · {s2(run.duration_s)}s
      </span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: 10.5,
          color: INK,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {run.text || '—'}
      </span>
      <span
        style={{
          flex: 'none',
          fontFamily: mono,
          fontSize: 8.5,
          color,
          whiteSpace: 'nowrap',
        }}
      >
        {n0(run.text_tokens)} tok · {s2(run.wall_s)}s
      </span>
    </div>
  );
}

function TtsCard({ run, color, show, progress, locale }: {
  run: TtsRun;
  color: string;
  show: number;
  progress: number;
  locale: 'en' | 'zh';
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        background: `linear-gradient(180deg, ${color}10, transparent 60%), ${CARD}`,
        border: `1px solid ${color}44`,
        borderRadius: 8,
        padding: '7px 9px',
        opacity: show,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
        <Chip text={langLabel(locale, run.language)} color={color} />
        <span style={{ fontSize: 10, color: INK, whiteSpace: 'nowrap' }}>{run.speaker}</span>
        <span
          style={{
            marginLeft: 'auto',
            fontFamily: mono,
            fontSize: 8,
            color,
            whiteSpace: 'nowrap',
          }}
        >
          {MULTIMODAL.tts.token_rate_hz}Hz {tr(locale, '音频 token', 'audio tok')}
        </span>
      </div>
      <span
        style={{
          fontSize: 10,
          color: MUTED,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {run.text}
      </span>
      <Wave env={run.envelope} color={color} progress={progress} />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontFamily: mono,
          fontSize: 8.5,
          color: MUTED,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color }}>{s2(run.duration_s)} s</span>
        <span>{n0(run.audio_tokens)} tok</span>
        <span>{run.sample_rate || '—'} Hz</span>
        <span style={{ marginLeft: 'auto' }}>{s2(run.wall_s)} s wall</span>
      </div>
    </div>
  );
}

export function MultimodalScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const cfg = MULTIMODAL.asr.audio_config;
  const ttsZh = MULTIMODAL.tts.runs.find((r) => r.id === 'zh')!;
  const ttsEn = MULTIMODAL.tts.runs.find((r) => r.id === 'en')!;
  const human = MULTIMODAL.asr.runs.find((r) => r.id === 'human-en')!;
  const asrZh = MULTIMODAL.asr.runs.find((r) => r.id === 'tts-zh')!;
  const asrEn = MULTIMODAL.asr.runs.find((r) => r.id === 'tts-en')!;

  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 40));
  const melReveal = clamp01((frame - 96) / 20);

  const modality = (title: string, front: string, pos: string, color: string) => (
    <div
      key={title}
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        background: `linear-gradient(180deg, ${color}0F, transparent 70%), ${CARD}`,
        border: `1px solid ${color}3A`,
        borderRadius: 7,
        padding: '6px 8px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 5, height: 5, borderRadius: 2, background: color, flex: 'none' }} />
        <span style={{ fontFamily: mono, fontSize: 9, letterSpacing: 0.7, color }}>{title}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, whiteSpace: 'nowrap' }}>{front}</span>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: INK, whiteSpace: 'nowrap' }}>{pos}</span>
    </div>
  );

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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>6.2</span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, '多模态 · 声音也是 token', 'Multimodal · sound is tokens too')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {MULTIMODAL.asr.model} · {MULTIMODAL.tts.model.split('/').pop()}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '13px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 10,
        }}
      >
        {/* 1 · every modality becomes positions */}
        <Band active={step === 0}>
          <SectionHead
            tag="ENTRY"
            color={ACCENT}
            sub={tr(locale, '每种信号，一个前端', 'one front end per signal')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8, opacity: p1 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 7 }}>
              {modality('AUDIO', `log-mel ${cfg.num_mel_bins} × ${cfg.nb_max_frames}`, `${cfg.max_source_positions} pos / ${cfg.chunk_length_s}s`, WARM)}
              {modality('IMAGE', 'patches 14 × 14', 'N patches = positions', VIOLET)}
              {modality('TEXT', 'tokenizer', '1 token ≈ 1 word', ACCENT)}
            </div>
            <span style={{ flex: 'none', fontFamily: mono, fontSize: 13, color: MUTED }}>→</span>
            <div
              style={{
                width: 148,
                flex: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                background: PANEL,
                border: `1px solid ${LINE}`,
                borderRadius: 7,
                padding: '6px 8px',
              }}
            >
              <span style={{ fontFamily: mono, fontSize: 8.5, color: ACCENT, letterSpacing: 0.6 }}>
                ONE CONTEXT
              </span>
              <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {Array.from({ length: 24 }).map((_, i) => (
                  <span
                    key={i}
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 1,
                      background: [WARM, VIOLET, ACCENT][i % 3],
                      opacity: 0.35 + 0.65 * clamp01((p1 - i / 40) * 4),
                    }}
                  />
                ))}
              </div>
              <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>same decoder</span>
            </div>
          </div>
        </Band>

        {/* 2 · ASR */}
        <Band active={step === 1}>
          <SectionHead
            tag="ASR"
            color={WARM}
            sub={tr(locale, '音频 → 位置 → 文本', 'audio → positions → text')}
          />
          <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Mel rows={MULTIMODAL.asr.mel} color={WARM} reveal={0.3 + 0.7 * melReveal} />
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED, whiteSpace: 'nowrap' }}>
              log-mel · {cfg.chunk_length_s}s = {cfg.max_source_positions}{' '}
              {tr(locale, '位置', 'positions')}
            </span>
          </div>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, opacity: p2 }}>
            <RunRow run={human} color={WARM} show={p2} locale={locale} />
            <RunRow run={asrZh} color={TEAL} show={p2} locale={locale} />
            <RunRow run={asrEn} color={TEAL} show={p2} locale={locale} />
            <span style={{ fontFamily: mono, fontSize: 7.5, color: MUTED, whiteSpace: 'nowrap', marginTop: 1 }}>
              {tr(locale, '真人 + 合成语音都真跑 · 语言 ID 由模型自己判断', 'real human + synthetic clips · model picks the language')}
            </span>
          </div>
        </Band>

        {/* 3 · TTS */}
        <Band active={step === 2}>
          <SectionHead
            tag="TTS"
            color={TEAL}
            sub={tr(locale, '文本 → 12Hz token → 波形', 'text → 12Hz tokens → wave')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 8, opacity: p3 }}>
            <TtsCard run={ttsZh} color={TEAL} show={p3} progress={p3} locale={locale} />
            <TtsCard run={ttsEn} color={ACCENT} show={p3} progress={p3} locale={locale} />
          </div>
        </Band>

        {/* 4 · voice agent loop */}
        <div
          style={{
            flex: 'none',
            height: 42,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: step === 3 ? `${ACCENT}12` : PANEL,
            border: `1px solid ${step === 3 ? ACCENT : LINE}`,
            borderRadius: 9,
            padding: '0 12px',
            opacity: step === 3 ? 1 : 0.54,
          }}
        >
          {[
            ['MIC', WARM],
            ['ASR', WARM],
            ['LLM', ACCENT],
            ['TTS', TEAL],
            ['SPEAKER', TEAL],
          ].map(([label, color], i) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 9,
                  letterSpacing: 0.6,
                  color: color as string,
                  border: `1px solid ${color}55`,
                  borderRadius: 4,
                  padding: '2px 6px',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
              {i < 4 && <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>→</span>}
            </span>
          ))}
          <span
            style={{
              marginLeft: 'auto',
              fontFamily: mono,
              fontSize: 8.5,
              color: MUTED,
              whiteSpace: 'nowrap',
              opacity: p4,
            }}
          >
            {tr(locale, '真人', 'human')} {s2(human.duration_s)}s →{' '}
            {n0(human.audio_positions)} pos ({cfg.chunk_length_s}s window) ·{' '}
            {n0(human.text_tokens)} text tok
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
