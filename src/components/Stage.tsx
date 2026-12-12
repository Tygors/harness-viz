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

import { getCatalog } from '../atoms/catalog';
import { CHAPTERS, chapterOf } from '../atoms/chapters';
import { defaultFocusFor, type AtomMeta, type FocusMode, type SceneProps } from '../atoms/types';
import { useLocale } from '../i18n/LocaleContext';
import { atomPath, homePath } from '../i18n/links';
import { UI, tr } from '../i18n/ui';
import type { Locale } from '../i18n/types';
import { CodePanel } from './CodePanel';
import { LangSwitch } from './LangSwitch';
import { useSize } from './useSize';

const focusText = (mode: FocusMode, locale: Locale) =>
  mode === 'all' ? tr(locale, '对照', 'Compare') : mode === 'en' ? 'EN' : tr(locale, '中', 'ZH');

const readLS = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeLS = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage may be unavailable */
  }
};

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
  const [codeFont, setCodeFont] = useState(() => {
    const n = Number(readLS('hv.codeFont'));
    return Number.isFinite(n) && n >= 11 && n <= 20 ? n : 13;
  });
  const [codeWrap, setCodeWrap] = useState(() => readLS('hv.codeWrap') !== '0');
  const [sceneScale, setSceneScale] = useState(() => {
    const n = Number(readLS('hv.sceneScale'));
    return Number.isFinite(n) && n >= 1 && n <= 1.25 ? n : 1;
  });

  useEffect(() => {
    setFocus(defaultFocusFor(meta, locale));
  }, [meta, locale]);

  useEffect(() => {
    writeLS('hv.codeFont', String(codeFont));
    writeLS('hv.codeWrap', codeWrap ? '1' : '0');
    writeLS('hv.sceneScale', String(sceneScale));
  }, [codeFont, codeWrap, sceneScale]);

  const vizRef = useRef<HTMLDivElement>(null);
  const vizSize = useSize(vizRef);
  const mounted = vizSize.w >= 120 && vizSize.h >= 120;
  const effectiveScale = vizSize.w >= 1000 ? sceneScale : 1;
  const compW = Math.max(120, Math.round(vizSize.w / effectiveScale));
  const compH = Math.max(120, Math.round(vizSize.h / effectiveScale));

  const nextLesson = useMemo(() => {
    const list = getCatalog(locale);
    const i = list.findIndex((e) => e.num === meta.num);
    for (let j = i + 1; j < list.length; j++) {
      if (list[j].done && list[j].slug) return list[j];
    }
    return null;
  }, [locale, meta.num]);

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

  const lineStep = useMemo(() => {
    const map = new Map<number, number>();
    steps.forEach((s, i) => s.lines.forEach((l) => map.set(l, i)));
    return map;
  }, [steps]);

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

  const seekToLine = (line: number) => {
    if (lineStep.has(line)) {
      seekToStep(lineStep.get(line)!);
      return;
    }
    let best = activeIndex;
    let dist = Infinity;
    steps.forEach((s, i) =>
      s.lines.forEach((l) => {
        const d = Math.abs(l - line);
        if (d < dist) {
          dist = d;
          best = i;
        }
      }),
    );
    seekToStep(best);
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
  const nextLabel = nextLesson
    ? nextLesson.chapter !== ch
      ? tr(locale, '下一章', 'Next chapter')
      : tr(locale, '下一课', 'Next lesson')
    : '';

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
          {nextLesson && (
            <Link className="wb-next" to={atomPath(locale, nextLesson.slug!)}>
              {nextLabel} {nextLesson.num} →
            </Link>
          )}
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
                className="wb-btn"
                onClick={() => seekToStep(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label={UI.prev[locale]}
                title={UI.prev[locale]}
              >
                <span aria-hidden>‹</span> {tr(locale, '上一步', 'Prev')}
              </button>
              <button
                className={`wb-btn is-play${playing ? ' is-on' : ''}`}
                onClick={togglePlay}
                aria-label={playing ? UI.pause[locale] : UI.play[locale]}
                title={playing ? UI.pause[locale] : UI.play[locale]}
              >
                {playing ? '⏸' : '▶'} {playing ? tr(locale, '暂停', 'Pause') : tr(locale, '播放', 'Play')}
              </button>
              <button
                className="wb-btn"
                onClick={() => seekToStep(activeIndex + 1)}
                disabled={activeIndex === steps.length - 1}
                aria-label={UI.nextStep[locale]}
                title={UI.nextStep[locale]}
              >
                {tr(locale, '下一步', 'Next')} <span aria-hidden>›</span>
              </button>
            </div>

            <select
              className="wb-step-select"
              value={activeIndex}
              onChange={(e) => seekToStep(Number(e.target.value))}
              aria-label={UI.timeline[locale]}
              title={steps[activeIndex]?.note}
            >
              {steps.map((s, i) => (
                <option key={i} value={i}>
                  {i + 1}. {s.note}
                </option>
              ))}
            </select>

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
              {vizSize.w >= 1000 && (
                <div className="wb-scale" role="group" aria-label={tr(locale, '画面大小', 'Scene size')}>
                  <button
                    className="wb-ctl"
                    onClick={() => setSceneScale((s) => Math.max(1, +(s - 0.1).toFixed(2)))}
                    disabled={sceneScale <= 1}
                    title={tr(locale, '缩小画面', 'Smaller scene')}
                  >
                    A−
                  </button>
                  <span className="wb-scale-val">{Math.round(sceneScale * 100)}%</span>
                  <button
                    className="wb-ctl"
                    onClick={() => setSceneScale((s) => Math.min(1.25, +(s + 0.1).toFixed(2)))}
                    disabled={sceneScale >= 1.25}
                    title={tr(locale, '放大画面', 'Larger scene')}
                  >
                    A+
                  </button>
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
              <span className="wb-editor-hint">
                {hasCells
                  ? tr(locale, '点击 cell 跳转', 'click a cell to jump')
                  : tr(locale, '点击行跳转', 'click a line to jump')}
              </span>
              <span className="wb-editor-meta">
                <span className="wb-badge is-accent">
                  {hasCells ? `In [${activeIndex + 1}]` : lineLabel}
                </span>
              </span>
              <span className="wb-code-tools" role="group" aria-label={tr(locale, '代码显示', 'Code display')}>
                <button
                  className="wb-ctl"
                  onClick={() => setCodeFont((f) => Math.max(11, f - 1))}
                  disabled={codeFont <= 11}
                  title={tr(locale, '减小代码字号', 'Smaller code')}
                >
                  A−
                </button>
                <span className="wb-ctl-val">{codeFont}</span>
                <button
                  className="wb-ctl"
                  onClick={() => setCodeFont((f) => Math.min(20, f + 1))}
                  disabled={codeFont >= 20}
                  title={tr(locale, '增大代码字号', 'Larger code')}
                >
                  A+
                </button>
                <button
                  className={`wb-ctl${codeWrap ? ' is-on' : ''}`}
                  aria-pressed={codeWrap}
                  onClick={() => setCodeWrap((v) => !v)}
                  title={tr(locale, '自动换行', 'Wrap lines')}
                >
                  {tr(locale, '换行', 'Wrap')}
                </button>
              </span>
            </div>
            <CodePanel
              code={meta.code}
              activeLines={activeLines}
              output={meta.outputs?.[activeIndex]}
              step={activeIndex + 1}
              cells={activeCells}
              activeIndex={activeIndex}
              fontSize={codeFont}
              wrap={codeWrap}
              onLineClick={seekToLine}
              onSelectCell={seekToStep}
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
          {nextLesson && (
            <Link className="wb-next wb-next-status" to={atomPath(locale, nextLesson.slug!)}>
              {nextLabel} {nextLesson.num} →
            </Link>
          )}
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
