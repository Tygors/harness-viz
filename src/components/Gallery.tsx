import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Player, type PlayerRef } from '@remotion/player';

import { ATOM_BY_NUM, CATALOG, DONE_ENTRIES, type CatalogEntry } from '../atoms/catalog';
import { CHAPTERS } from '../atoms/chapters';
import type { Atom } from '../atoms/types';
import { CommandPalette } from './CommandPalette';

const CHAPTERS_IN_USE = [...new Set(CATALOG.map((e) => e.chapter))].sort(
  (a, b) => Number(a) - Number(b),
);

function MiniPreview({ atom, playing }: { atom: Atom; playing: boolean }) {
  const ref = useRef<PlayerRef>(null);
  const lastFrame =
    atom.meta.posterFrame ?? atom.meta.steps[atom.meta.steps.length - 1]?.at ?? 0;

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
  }, [playing, lastFrame]);

  return (
    <Player
      ref={ref}
      component={atom.Scene}
      durationInFrames={atom.meta.durationInFrames}
      fps={atom.meta.fps}
      compositionWidth={1400}
      compositionHeight={1000}
      initialFrame={lastFrame}
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      controls={false}
      loop
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}

function Rail({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (chapter: string) => void;
}) {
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

      <nav className="rail-chapters" aria-label="章节">
        {CHAPTERS_IN_USE.map((ch) => {
          const list = CATALOG.filter((e) => e.chapter === ch);
          const done = list.filter((e) => e.done).length;
          return (
            <button
              key={ch}
              ref={active === ch ? activeRef : undefined}
              className={`rail-ch${active === ch ? ' is-active' : ''}`}
              onClick={() => onSelect(ch)}
              title={CHAPTERS[ch]}
            >
              <span className="rail-ch-num">Ch{ch}</span>
              <span className="rail-ch-title">{CHAPTERS[ch]}</span>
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
          {DONE_ENTRIES.length} / {CATALOG.length} 原子已上线
        </span>
        <Link to="/credits">Credits · 参考与许可 →</Link>
      </div>
    </aside>
  );
}

function FeatureCard({ entry, atom }: { entry: CatalogEntry; atom: Atom }) {
  const [hover, setHover] = useState(false);

  return (
    <Link
      to={`/a/${entry.slug}`}
      className="feature"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="feature-stage">
        <div className="feature-canvas">
          <MiniPreview atom={atom} playing={hover} />
        </div>

        <div className="feature-badges">
          <span className="feature-live">
            <i />
            live preview
          </span>
          <span className="feature-tag">{atom.meta.tags?.[0] ?? 'atom'}</span>
        </div>

        <div className="feature-overlay">
          <div className="feature-copy">
            <div className="feature-num">
              {entry.num} · {entry.steps} 步 · {entry.seconds}s
            </div>
            <div className="feature-title">{entry.title}</div>
            <div className="feature-sub">{entry.subtitle}</div>
          </div>
          <span className="feature-open">打开 →</span>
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
  return (
    <aside className="console-list">
      <div className="list-head">
        <span>本章原子</span>
        <span>
          {entries.filter((e) => e.done).length} / {entries.length}
        </span>
      </div>

      <div className="list-rows">
        {entries.map((e) => {
          if (e.done && e.slug) {
            const current = e.num === selected;
            return (
              <button
                key={e.num}
                type="button"
                className={`atom-row${current ? ' is-current' : ''}`}
                onClick={() => onSelect(e.num)}
              >
                <span className="row-num">{e.num}</span>
                <span className="row-text">
                  <span className="row-title">{e.title}</span>
                  <span className="row-meta">
                    {e.steps} 步 · {e.seconds}s
                  </span>
                </span>
                <span className="row-go">{current ? '●' : '↗'}</span>
              </button>
            );
          }
          return (
            <div key={e.num} className={`atom-row is-todo${e.next ? ' is-next' : ''}`}>
              <span className="row-num">{e.num}</span>
              <span className="row-text">
                <span className="row-title">{e.title}</span>
                <span className="row-meta">{e.next ? '下一步' : '计划中'}</span>
              </span>
              <span className="row-go">{e.next ? '→' : '·'}</span>
            </div>
          );
        })}
      </div>

      <div className="list-foot">
        <span>{entries.length} 个原子</span>
        <Link to="/credits">Credits →</Link>
      </div>
    </aside>
  );
}

export function Gallery() {
  const defaultChapter = CHAPTERS_IN_USE.reduce((best, ch) => {
    const count = (c: string) => DONE_ENTRIES.filter((e) => e.chapter === c).length;
    return count(ch) > count(best) ? ch : best;
  }, CHAPTERS_IN_USE[0] ?? '0');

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

  const entries = CATALOG.filter((e) => e.chapter === active);
  const done = entries.filter((e) => e.done);
  const selectedEntry = done.find((e) => e.num === selected) ?? done[done.length - 1];
  const selectedAtom = selectedEntry ? ATOM_BY_NUM.get(selectedEntry.num) : undefined;
  const next = CATALOG.find((e) => e.next);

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
              Chapter {active} <span>/ 08</span>
            </div>
            <h1>{CHAPTERS[active]}</h1>
            <div className="console-sub">
              {done.length} 个已上线 · {entries.length - done.length} 个待补
            </div>
          </div>

          <div className="console-actions">
            {next && (
              <span className="console-next" title={next.title}>
                下一步 <b>{next.num}</b>
              </span>
            )}
            <button className="console-search" onClick={() => setPaletteOpen(true)}>
              搜索 <kbd>⌘K</kbd>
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
                <span className="empty-title">本章还在规划中</span>
                <span className="empty-sub">右侧是本章 {entries.length} 个原子的计划。</span>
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
