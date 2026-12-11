import { Suspense, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { Player, type PlayerRef } from '@remotion/player';

import {
  ATOM_BY_NUM,
  getCatalog,
  getDoneEntries,
  type CatalogEntry,
} from '../atoms/catalog';
import { CHAPTERS, chapterOf } from '../atoms/chapters';
import { ROADMAP } from '../atoms/roadmap';
import { buildMeta, defaultFocusFor, type Atom, type AtomMeta } from '../atoms/types';
import { useLocale } from '../i18n/LocaleContext';
import { atomPath, creditsPath } from '../i18n/links';
import { UI, tr } from '../i18n/ui';
import { CommandPalette } from './CommandPalette';
import { LangSwitch } from './LangSwitch';

const CHAPTERS_IN_USE = [...new Set(ROADMAP.map((r) => chapterOf(r.num)))].sort(
  (a, b) => Number(a) - Number(b),
);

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

function MiniPreview({
  atom,
  meta,
  playing,
}: {
  atom: Atom;
  meta: AtomMeta;
  playing: boolean;
}) {
  const locale = useLocale();
  const ref = useRef<PlayerRef>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const size = useSize(boxRef);
  const [ready, setReady] = useState(false);
  const bindPlayer = useCallback((p: PlayerRef | null) => {
    ref.current = p;
    setReady(!!p);
  }, []);
  const lastFrame = meta.posterFrame ?? meta.steps[meta.steps.length - 1]?.at ?? 0;
  const compH = 1000;
  const compW =
    size.h > 0
      ? Math.max(640, Math.min(1800, Math.round((compH * size.w) / size.h)))
      : 1400;

  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    if (playing) {
      p.seekTo(0);
      p.play();
    } else {
      p.pause();
      p.seekTo(lastFrame);
    }
  }, [playing, lastFrame, ready, compW]);

  return (
    <div ref={boxRef} style={{ width: '100%', height: '100%' }}>
      <Suspense fallback={null}>
        <Player
          ref={bindPlayer}
          component={atom.Scene}
          durationInFrames={meta.durationInFrames}
          fps={meta.fps}
          compositionWidth={compW}
          compositionHeight={compH}
          initialFrame={lastFrame}
          inputProps={{ locale, focus: defaultFocusFor(meta, locale) }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          controls={false}
          loop={true}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          acknowledgeRemotionLicense
        />
      </Suspense>
    </div>
  );
}

function Rail({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (chapter: string) => void;
}) {
  const locale = useLocale();
  const catalog = getCatalog(locale);
  const doneEntries = getDoneEntries(locale);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [active]);

  return (
    <aside className="console-rail">
      <div className="rail-brand">
        <span className="rail-logo">harness-viz</span>
        <span className="rail-tag">LLM → AGENT</span>
      </div>

      <nav className="rail-chapters" aria-label={UI.chaptersAria[locale]}>
        {CHAPTERS_IN_USE.map((ch) => {
          const list = catalog.filter((e) => e.chapter === ch);
          const done = list.filter((e) => e.done).length;
          return (
            <button
              key={ch}
              ref={active === ch ? activeRef : undefined}
              className={`rail-ch${active === ch ? ' is-active' : ''}`}
              onClick={() => onSelect(ch)}
              title={CHAPTERS[locale][ch]}
            >
              <span className="rail-ch-num">Ch{ch}</span>
              <span className="rail-ch-title">{CHAPTERS[locale][ch]}</span>
              <span className="rail-ch-count">
                {done}/{list.length}
              </span>
              <span className="rail-ch-bar">
                <span style={{ width: `${(done / list.length) * 100}%` }} />
              </span>
            </button>
          );
        })}
      </nav>

      <div className="rail-foot">
        <span>
          {doneEntries.length} / {catalog.length} {UI.atomsOnline[locale]}
        </span>
        <Link to={creditsPath(locale)}>{UI.credits[locale]}</Link>
      </div>
    </aside>
  );
}

function FeatureCard({ entry, atom }: { entry: CatalogEntry; atom: Atom }) {
  const locale = useLocale();
  const meta = buildMeta(atom.def, locale);
  const [hover, setHover] = useState(false);

  return (
    <Link
      to={atomPath(locale, entry.slug!)}
      className="feature"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="feature-stage">
        <div className="feature-canvas">
          <MiniPreview atom={atom} meta={meta} playing={hover} />
        </div>

        <div className="feature-badges">
          <span className="feature-live">
            <i />
            {UI.livePreview[locale]}
          </span>
          <span className="feature-tag">{meta.tags?.[0] ?? 'lesson'}</span>
        </div>

        <div className="feature-overlay">
          <div className="feature-copy">
            <div className="feature-num">
              {entry.num} · {entry.steps} {tr(locale, '步', 'steps')} · {entry.seconds}s
            </div>
            <div className="feature-title">{entry.title}</div>
            <div className="feature-sub">{entry.subtitle}</div>
          </div>
          <span className="feature-open">{UI.open[locale]}</span>
        </div>
      </div>
    </Link>
  );
}

function ChapterList({
  entries,
  selected,
  onSelect,
}: {
  entries: CatalogEntry[];
  selected?: string;
  onSelect: (num: string) => void;
}) {
  const locale = useLocale();
  return (
    <aside className="console-list">
      <div className="list-head">
        <span>{UI.chapterAtoms[locale]}</span>
        <span>
          {entries.filter((e) => e.done).length} / {entries.length}
        </span>
      </div>

      <div className="list-rows">
        {entries.map((e) => {
          if (e.done && e.slug) {
            const current = e.num === selected;
            return (
              <Link
                key={e.num}
                to={atomPath(locale, e.slug)}
                className={`atom-row${current ? ' is-current' : ''}`}
                onMouseEnter={() => onSelect(e.num)}
                onFocus={() => onSelect(e.num)}
                aria-current={current ? 'page' : undefined}
              >
                <span className="row-num">{e.num}</span>
                <span className="row-text">
                  <span className="row-title">{e.title}</span>
                  <span className="row-meta">
                    {e.steps} {tr(locale, '步', 'steps')} · {e.seconds}s
                  </span>
                </span>
                <span className="row-go">{current ? '●' : '↗'}</span>
              </Link>
            );
          }
          return (
            <div key={e.num} className={`atom-row is-todo${e.next ? ' is-next' : ''}`}>
              <span className="row-num">{e.num}</span>
              <span className="row-text">
                <span className="row-title">{e.title}</span>
                <span className="row-meta">{e.next ? UI.next[locale] : UI.planned[locale]}</span>
              </span>
              <span className="row-go">{e.next ? '→' : '·'}</span>
            </div>
          );
        })}
      </div>

      <div className="list-foot">
        <span>
          {entries.length} {tr(locale, '个知识点', 'lessons')}
        </span>
        <Link to={creditsPath(locale)}>{UI.creditsShort[locale]}</Link>
      </div>
    </aside>
  );
}

export function Gallery() {
  const locale = useLocale();
  const catalog = getCatalog(locale);

  useEffect(() => {
    document.title = tr(locale, 'harness-viz · 左动画 · 右代码', 'harness-viz · animation + code');
  }, [locale]);

  const defaultChapter = CHAPTERS_IN_USE[0] ?? '0';

  const [active, setActive] = useState(defaultChapter);
  const [selected, setSelected] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const entries = catalog.filter((e) => e.chapter === active);
  const done = entries.filter((e) => e.done);
  const selectedEntry = done.find((e) => e.num === selected) ?? done[done.length - 1];
  const selectedAtom = selectedEntry ? ATOM_BY_NUM.get(selectedEntry.num) : undefined;
  const next = catalog.find((e) => e.next);

  const pickChapter = (ch: string) => {
    setActive(ch);
    setSelected(null);
  };

  return (
    <main className="console-page">
      <Rail active={active} onSelect={pickChapter} />

      <section className="console-main">
        <header className="console-top">
          <div className="console-heading">
            <div className="console-kicker">
              {tr(locale, `第 ${active} 章`, `Chapter ${active}`)} <span>/ 08</span>
            </div>
            <h1>{CHAPTERS[locale][active]}</h1>
            <div className="console-sub">
              {done.length} {tr(locale, '个已上线', 'live')} ·{' '}
              {entries.length - done.length} {tr(locale, '个待补', 'planned')}
            </div>
          </div>

          <div className="console-actions">
            {next && (
              <span className="console-next" title={next.title}>
                {UI.next[locale]} <b>{next.num}</b>
              </span>
            )}
            <LangSwitch />
            <button className="console-search" onClick={() => setPaletteOpen(true)}>
              {UI.search[locale]} <kbd>⌘K</kbd>
            </button>
          </div>
        </header>

        <div className="console-body" key={active}>
          <div className="console-left">
            {selectedEntry && selectedAtom ? (
              <FeatureCard entry={selectedEntry} atom={selectedAtom} />
            ) : (
              <div className="console-empty">
                <span className="empty-num">Ch{active}</span>
                <span className="empty-title">
                  {tr(locale, '本章还在规划中', 'This chapter is still planned')}
                </span>
                <span className="empty-sub">
                  {tr(
                    locale,
                    `右侧是本章 ${entries.length} 个知识点的计划。`,
                    `${entries.length} planned lessons are listed on the right.`,
                  )}
                </span>
              </div>
            )}
          </div>

          <ChapterList entries={entries} selected={selectedEntry?.num} onSelect={setSelected} />
        </div>
      </section>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </main>
  );
}
