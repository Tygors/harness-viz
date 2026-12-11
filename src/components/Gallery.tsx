import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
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
import { useSize } from './useSize';

const CHAPTERS_IN_USE = [...new Set(ROADMAP.map((r) => chapterOf(r.num)))].sort(
  (a, b) => Number(a) - Number(b),
);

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
  const mounted = size.w >= 120 && size.h >= 120;
  const compW = Math.max(120, Math.round(size.w));
  const compH = Math.max(120, Math.round(size.h));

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
      {mounted && (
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
      )}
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
        <span className="rail-logo">{tr(locale, '章节', 'Explorer')}</span>
        <span className="rail-tag">
          {doneEntries.length}/{catalog.length}
        </span>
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

  const doneTotal = catalog.filter((e) => e.done).length;

  return (
    <main className="console-page home-workbench">
      <header className="wb-titlebar">
        <div className="wb-title-left">
          <span className="wb-brand">harness-viz</span>
          <span className="home-tag">{tr(locale, '工作区', 'workspace')}</span>
        </div>
        <div className="wb-path">
          <span className="wb-path-ch">Ch{active}</span>
          <span className="wb-path-name">{CHAPTERS[locale][active]}</span>
        </div>
        <div className="wb-actions">
          {next && (
            <span className="console-next" title={next.title}>
              {UI.next[locale]} <b>{next.num}</b>
            </span>
          )}
          <button className="console-search" onClick={() => setPaletteOpen(true)}>
            {UI.search[locale]} <kbd>⌘K</kbd>
          </button>
          <LangSwitch />
        </div>
      </header>

      <div className="wb-tabs">
        <div className="wb-tab is-active">
          <span className="wb-tab-dot" />
          <span className="wb-tab-title">
            {tr(locale, `工作区 · ${catalog.length} 个知识点`, `Workspace · ${catalog.length} lessons`)}
          </span>
        </div>
        <div className="wb-tab is-code">Ch{active}</div>
      </div>

      <div className="wb-crumbs home-crumbs">
        <span className="wb-crumb">{tr(locale, '工作区', 'workspace')}</span>
        <span className="wb-crumb-sep">›</span>
        <span className="wb-crumb is-lesson">Ch{active}</span>
        <span className="wb-crumb-sep">›</span>
        <span className="wb-crumb">{CHAPTERS[locale][active]}</span>
        <span className="wb-crumb-sub">
          {done.length} {tr(locale, '个已上线', 'live')} · {entries.length - done.length}{' '}
          {tr(locale, '个待补', 'planned')}
        </span>
      </div>

      <div className="home-body">
        <Rail active={active} onSelect={pickChapter} />

        <section className="console-main">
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
      </div>

      <footer className="wb-status">
        <span className="wb-status-step">
          <b>
            {doneTotal}/{catalog.length}
          </b>
          <span className="wb-status-note">{UI.atomsOnline[locale]}</span>
        </span>
        <span className="wb-status-right">
          <Link to={creditsPath(locale)}>{UI.creditsShort[locale]}</Link>
          <span>{locale === 'zh' ? '中文' : 'EN'}</span>
        </span>
      </footer>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </main>
  );
}
