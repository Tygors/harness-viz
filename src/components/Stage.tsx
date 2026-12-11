import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type RefObject,
} from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { defaultFocusFor, type AtomMeta, type FocusMode, type SceneProps } from '../atoms/types';
import { useLocale } from '../i18n/LocaleContext';
import { UI, tr } from '../i18n/ui';
import type { Locale } from '../i18n/types';
import { CodePanel } from './CodePanel';

const focusText = (mode: FocusMode, locale: Locale) =>
  mode === 'all' ? tr(locale, '对照', 'Compare') : mode === 'en' ? 'EN' : tr(locale, '中', 'ZH');

function useSize(ref: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

export function Stage({ meta, Scene }: { meta: AtomMeta; Scene: FC<SceneProps> }) {
  const locale = useLocale();
  const playerRef = useRef<PlayerRef>(null);
  const initialFrame = useRef(meta.steps[0]?.at ?? 0).current;
  const [playerReady, setPlayerReady] = useState(false);
  const [frame, setFrame] = useState(initialFrame);
  const [playing, setPlaying] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const bindPlayer = useCallback((ref: PlayerRef | null) => {
    playerRef.current = ref;
    setPlayerReady(!!ref);
  }, []);
  const [focus, setFocus] = useState<FocusMode>(() => defaultFocusFor(meta, locale));

  useEffect(() => {
    setFocus(defaultFocusFor(meta, locale));
  }, [meta, locale]);

  // 让构图比例跟随实际左栏，消掉黑边；高度固定 1000 保持字号相对一致
  const vizRef = useRef<HTMLDivElement>(null);
  const vizSize = useSize(vizRef);
  const compH = 1000;
  const compW =
    vizSize.h > 0
      ? Math.max(640, Math.min(1800, Math.round((compH * vizSize.w) / vizSize.h)))
      : 1000;

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;

    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);

    return () => {
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
    };
  }, [playerReady]);

  const { steps, durationInFrames } = meta;
  // 进度条按「最后一步的稳定帧」封顶：否则最后一步只到 ~95%，看起来像少一格
  const lastAt = steps.length ? steps[steps.length - 1].at : durationInFrames - 1;

  const activeIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < steps.length; i++) {
      if (frame >= steps[i].from) idx = i;
    }
    return idx;
  }, [frame, steps]);

  const seekToStep = (i: number) => {
    const p = playerRef.current;
    if (!p) return;
    const clamped = Math.max(0, Math.min(steps.length - 1, i));
    p.pause();
    p.seekTo(steps[clamped].at);
    setFrame(steps[clamped].at);
  };

  const seekToFrame = (f: number) => {
    const p = playerRef.current;
    if (!p) return;
    p.pause();
    p.seekTo(f);
    setFrame(f);
  };

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (playing) p.pause();
    else p.play();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      // Let the timeline slider, inputs, and focusable controls own their keys.
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === ' ' && target?.closest('button, a')) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekToStep(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekToStep(activeIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, playing, steps]);

  useEffect(() => {
    if (!zoomed) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomed]);

  const activeLines = steps[activeIndex]?.lines ?? [];
  const activeCells = meta.cellsByFocus?.[focus] ?? meta.cells;
  const isFigure = meta.layout === 'figure';
  const hasCells = (activeCells?.length ?? 0) > 0;
  const lineLabel = (() => {
    if (!activeLines.length) return '—';
    const ranges: string[] = [];
    let start = activeLines[0];
    let prev = start;
    for (let i = 1; i <= activeLines.length; i++) {
      const n = activeLines[i];
      if (n === prev + 1) {
        prev = n;
        continue;
      }
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = prev = n;
    }
    return `L${ranges.join(', ')}`;
  })();

  return (
    <section className="stage-wrap">
      <div className={`stage${isFigure ? ' is-figure' : ''}${zoomed ? ' is-zoomed' : ''}`}>
        {zoomed && (
          <button
            className="zoom-close"
            onClick={() => setZoomed(false)}
            aria-label={tr(locale, '关闭放大', 'Close zoom')}
          >
            ✕
          </button>
        )}
        <div className="viz" ref={vizRef}>
          <Suspense
            fallback={
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: '#0E1116',
                }}
              />
            }
          >
            <Player
              ref={bindPlayer}
              component={Scene}
              inputProps={{ focus, locale }}
              durationInFrames={durationInFrames}
              fps={meta.fps}
              compositionWidth={compW}
              compositionHeight={compH}
              initialFrame={initialFrame}
              style={{ width: '100%', height: '100%' }}
              controls={false}
              loop
            />
          </Suspense>
        </div>

        {/* 桌面：最右侧竖排按钮；窄屏：变横排，位于动画与代码之间 */}
        <div className="rail">
          {meta.focus && (
            <div className="focus" role="group" aria-label={UI.focusAria[locale]}>
              <span className="focus-label">{UI.focus[locale]}</span>
              <div className="focus-row">
                {meta.focus.map((m) => (
                  <button
                    key={m}
                    className={`focus-btn${focus === m ? ' is-active' : ''}`}
                    aria-pressed={focus === m}
                    onClick={() => setFocus(m)}
                  >
                    {focusText(m, locale)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            className="btn"
            onClick={() => seekToStep(activeIndex - 1)}
            disabled={activeIndex === 0}
          >
            {UI.prev[locale]}
          </button>
          <button
            className="btn btn-play"
            onClick={togglePlay}
            aria-label={playing ? UI.pause[locale] : UI.play[locale]}
          >
            {playing ? '⏸' : '▶'}
          </button>
          <button
            className="btn"
            onClick={() => seekToStep(activeIndex + 1)}
            disabled={activeIndex === steps.length - 1}
          >
            {UI.nextStep[locale]}
          </button>

          <div className="dots rail-dots">
            {steps.map((s, i) => (
              <button
                key={i}
                className={`dot${i === activeIndex ? ' is-active' : ''}`}
                onClick={() => seekToStep(i)}
                aria-label={tr(locale, `第 ${i + 1} 步：${s.note}`, `Step ${i + 1}: ${s.note}`)}
              />
            ))}
          </div>

          {isFigure && (
            <button
              className="btn btn-zoom"
              onClick={() => setZoomed(true)}
              aria-label={tr(locale, '放大这张图', 'Zoom this figure')}
            >
              ⤢
            </button>
          )}
        </div>

        {!isFigure && (
          <div className="code">
            <div className="code-head">
              <span className="code-file">{meta.slug}.py</span>
              <span className="code-meta">
                <span className="badge code-loc">
                  {hasCells ? `In [${activeIndex + 1}]` : lineLabel}
                </span>
                <span className="badge">Python</span>
              </span>
            </div>
            <CodePanel
              code={meta.code}
              activeLines={activeLines}
              output={meta.outputs?.[activeIndex]}
              step={activeIndex + 1}
              cells={activeCells}
              activeIndex={activeIndex}
            />
          </div>
        )}

        <div className="foot">
          <div className="note">
            <span className="note-index">
              {activeIndex + 1}/{steps.length}
            </span>
            {steps[activeIndex]?.note}
          </div>
          <input
            className="progress"
            type="range"
            min={0}
            max={lastAt}
            value={Math.min(lastAt, Math.round(frame))}
            onChange={(e) => seekToFrame(Number(e.target.value))}
            aria-label={UI.timeline[locale]}
          />
        </div>
      </div>
    </section>
  );
}
