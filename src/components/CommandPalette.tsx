import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getCatalog, type CatalogEntry } from '../atoms/catalog';
import { useLocale } from '../i18n/LocaleContext';
import { atomPath } from '../i18n/links';
import { UI } from '../i18n/ui';

const filterCatalog = (catalog: CatalogEntry[], query: string): CatalogEntry[] => {
  const s = query.trim().toLowerCase();
  return catalog
    .filter((e) => !s || `${e.num} ${e.title} Ch${e.chapter}`.toLowerCase().includes(s))
    .slice(0, 50);
};

const firstDone = (list: CatalogEntry[]) => {
  const i = list.findIndex((e) => e.done);
  return i < 0 ? 0 : i;
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const locale = useLocale();
  const catalog = getCatalog(locale);

  const results = useMemo(() => filterCatalog(catalog, q), [catalog, q]);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setIdx(firstDone(filterCatalog(catalog, '')));
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, catalog]);

  const move = (dir: 1 | -1) => {
    let i = idx;
    for (let step = 0; step < results.length; step++) {
      i = (i + dir + results.length) % results.length;
      if (results[i].done) {
        setIdx(i);
        return;
      }
    }
  };

  if (!open) return null;

  const choose = (i: number) => {
    const e = results[i];
    if (e?.slug) {
      onClose();
      navigate(atomPath(locale, e.slug));
    }
  };

  return (
    <div className="cmdk-backdrop" role="presentation" onClick={onClose}>
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label={UI.paletteAria[locale]}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmdk-input-row">
          <span className="cmdk-icon">⌘</span>
          <input
            ref={inputRef}
            className="cmdk-input"
            value={q}
            placeholder={UI.palettePlaceholder[locale]}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(firstDone(filterCatalog(catalog, e.target.value)));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                move(1);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                move(-1);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                choose(idx);
              }
            }}
          />
          <kbd>esc</kbd>
        </div>

        <div className="cmdk-list">
          {results.length === 0 && <div className="cmdk-empty">{UI.paletteEmpty[locale]}</div>}
          {results.map((e, i) => (
            <button
              key={e.num}
              className={`cmdk-row${i === idx ? ' is-active' : ''}${e.done ? '' : ' is-todo'}`}
              onMouseEnter={() => e.done && setIdx(i)}
              onClick={() => choose(i)}
              disabled={!e.done}
            >
              <span className="cmdk-num">{e.num}</span>
              <span className="cmdk-title">{e.title}</span>
              <span className="cmdk-ch">Ch{e.chapter}</span>
              <span className="cmdk-status">
                {e.done ? UI.open[locale].replace(' →', '') : e.next ? UI.next[locale] : UI.todoShort[locale]}
              </span>
            </button>
          ))}
        </div>

        <div className="cmdk-foot">
          <span>{UI.paletteHint[locale]}</span>
          <span>
            {catalog.filter((e) => e.done).length} / {catalog.length} {UI.online[locale]}
          </span>
        </div>
      </div>
    </div>
  );
}
