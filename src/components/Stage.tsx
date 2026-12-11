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
import { Link } from 'react-router-dom';
import { Player, type PlayerRef } from '@remotion/player';

import { CHAPTERS, chapterOf } from '../atoms/chapters';
import { defaultFocusFor, type AtomMeta, type FocusMode, type SceneProps } from '../atoms/types';
import { useLocale } from '../i18n/LocaleContext';
import { homePath } from '../i18n/links';
import { UI, tr } from '../i18n/ui';
import type { Locale } from '../i18n/types';
import { CodePanel } from './CodePanel';
import { LangSwitch } from './LangSwitch';
import { useSize } from './useSize';

const focusText = (mode: FocusMode, locale: Locale) =>
  mode === 'all' ? tr(locale, '对照', 'Compare') : mode === 'en' ? 'EN' : tr(locale, '中', 'ZH');

export function Stage({
  meta,
  Scene,
  catalogOpen,
  onOpenCatalog,
  catalogRef,
}: {
  meta: AtomMeta;
  Scene: FC<SceneProps>;
  catalogOpen: boolean;
  onOpenCatalog: () => void;
  catalogRef: RefObject<HTMLButtonElement | null>;
}) {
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

  const vizRef = useRef<HTMLDivElement>(null);
  const vizSize = useSize(vizRef);
  const mounted = vizSize.w >= 120 && vizSize.h >= 120;
  const compW = Math.max(120, Math.round(vizSize.w));
  const compH = Math.max(120, Math.round(vizSize.h));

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
  const ch = chapterOf(meta.num);
  const chapterTitle = CHAPTERS[locale][ch] ?? '';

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
    <section
      className={`workbench${isFigure ? ' is-figure' : ''}${zoomed ? ' is-zoomed' : ''}`}
    >
      <header className="wb-titlebar">
        <div className="wb-title-left">
          <Link to={homePath(locale)} className="wb-brand">
            harness-viz
          </Link>
          <Link to={homePath(locale)} className="wb-back">
            {UI.backAll[locale]}
          </Link>
        </div>
        <div className="wb-path" title={`${chapterTitle} › ${meta.num} ${meta.title}`}>
          <span className="wb-path-ch">Ch{ch}</span>
          <span className="wb-path-name">{chapterTitle}</span>
          <span className="wb-path-sep">›</span>
          <span className="wb-path-lesson">
            {meta.num} {meta.title}
          </span>
        </div>
        <div className="wb-actions">
          {meta.refs?.slice(0, 2).map((r) => (
            <a
              key={r.href}
              className="wb-ref"
              href={r.href}
              target="_blank"
              rel="noreferrer"
              title={r.label}
            >
              {r.label} ↗
            </a>
          ))}
          <button
            ref={catalogRef}
            className="wb-action"
            onClick={onOpenCatalog}
            aria-haspopup="dialog"
            aria-expanded={catalogOpen}
          >
            <span aria-hidden>☰</span>
            <span className="wb-action-label">{UI.catalog[locale]}</span>
          </button>
          <LangSwitch />
        </div>
      </header>

      <div className="wb-tabs">
        <div className="wb-tab is-active">
          <span className="wb-tab-dot" />
          <span className="wb-tab-title">
            {meta.num} · {meta.title}
          </span>
        </div>
        {!isFigure && <div className="wb-tab is-code">{meta.slug}.py</div>}
      </div>

      <div className="wb-crumbs">
        <span className="wb-crumb">Ch{ch}</span>
        <span className="wb-crumb-sep">›</span>
        <span className="wb-crumb">{chapterTitle}</span>
        <span className="wb-crumb-sep">›</span>
        <span className="wb-crumb is-lesson">{meta.num}</span>
        <span className="wb-crumb-sub" title={meta.subtitle}>
          {meta.subtitle}
        </span>
      </div>

      <div className="wb-body">
        <div className="wb-preview">
          <div className="wb-preview-bar">
            <div className="wb-transport">
              <button
                className="wb-icon"
                onClick={() => seekToStep(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label={UI.prev[locale]}
                title={UI.prev[locale]}
              >
                ‹
              </button>
              <button
                className="wb-icon is-play"
                onClick={togglePlay}
                aria-label={playing ? UI.pause[locale] : UI.play[locale]}
                title={playing ? UI.pause[locale] : UI.play[locale]}
              >
                {playing ? '⏸' : '▶'}
              </button>
              <button
                className="wb-icon"
                onClick={() => seekToStep(activeIndex + 1)}
                disabled={activeIndex === steps.length - 1}
                aria-label={UI.nextStep[locale]}
                title={UI.nextStep[locale]}
              >
                ›
              </button>
            </div>

            <div className="wb-steps" role="group" aria-label={UI.timeline[locale]}>
              {steps.map((s, i) => (
                <button
                  key={i}
                  className={`wb-step${i === activeIndex ? ' is-active' : ''}`}
                  onClick={() => seekToStep(i)}
                  aria-label={tr(locale, `第 ${i + 1} 步：${s.note}`, `Step ${i + 1}: ${s.note}`)}
                  title={s.note}
                >
                  <span />
                </button>
              ))}
            </div>

            <div className="wb-preview-right">
              {meta.focus && (
                <div className="wb-seg" role="group" aria-label={UI.focusAria[locale]}>
                  {meta.focus.map((m) => (
                    <button
                      key={m}
                      className={`wb-seg-btn${focus === m ? ' is-active' : ''}`}
                      aria-pressed={focus === m}
                      onClick={() => setFocus(m)}
                    >
                      {focusText(m, locale)}
                    </button>
                  ))}
                </div>
              )}
              {isFigure && (
                <button
                  className="wb-icon"
                  onClick={() => setZoomed(true)}
                  aria-label={tr(locale, '放大这张图', 'Zoom this figure')}
                  title={tr(locale, '放大这张图', 'Zoom this figure')}
                >
                  ⤢
                </button>
              )}
            </div>
          </div>

          <div className="viz" ref={vizRef}>
            {mounted ? (
              <Suspense fallback={<div className="viz-skeleton" />}>
                <div className="viz-fill">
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
                </div>
              </Suspense>
            ) : (
              <div className="viz-skeleton" />
            )}
          </div>
        </div>

        {!isFigure && (
          <div className="wb-editor">
            <div className="wb-editor-head">
              <span className="wb-editor-file">{meta.slug}.py</span>
              <span className="wb-editor-meta">
                <span className="wb-badge is-accent">
                  {hasCells ? `In [${activeIndex + 1}]` : lineLabel}
                </span>
                <span className="wb-badge">Python</span>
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
      </div>

      <footer className="wb-status">
        <span className="wb-status-step">
          <b>
            {activeIndex + 1}/{steps.length}
          </b>
          <span className="wb-status-note">{steps[activeIndex]?.note}</span>
        </span>
        <input
          className="wb-progress"
          type="range"
          min={0}
          max={lastAt}
          value={Math.min(lastAt, Math.round(frame))}
          onChange={(e) => seekToFrame(Number(e.target.value))}
          aria-label={UI.timeline[locale]}
        />
        <span className="wb-status-right">
          <span>{isFigure ? tr(locale, '单图', 'figure') : 'split'}</span>
          {!isFigure && <span>Python</span>}
          <span>{locale === 'zh' ? '中文' : 'EN'}</span>
        </span>
      </footer>

      {zoomed && (
        <button
          className="wb-zoom-close"
          onClick={() => setZoomed(false)}
          aria-label={tr(locale, '关闭放大', 'Close zoom')}
        >
          ✕
        </button>
      )}
    </section>
  );
}
