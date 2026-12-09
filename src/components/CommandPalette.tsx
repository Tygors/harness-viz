import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { CATALOG, type CatalogEntry } from '../atoms/catalog';

const filterCatalog = (query: string): CatalogEntry[] => {
  const s = query.trim().toLowerCase();
  return CATALOG.filter(
    (e) => !s || `${e.num} ${e.title} Ch${e.chapter}`.toLowerCase().includes(s),
  ).slice(0, 50);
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

  const results = useMemo(() => filterCatalog(q), [q]);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setIdx(firstDone(filterCatalog('')));
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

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
      navigate(`/a/${e.slug}`);
    }
  };

  return (
    <div className="cmdk-backdrop" role="presentation" onClick={onClose}>
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="搜索原子"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmdk-input-row">
          <span className="cmdk-icon">⌘</span>
          <input
            ref={inputRef}
            className="cmdk-input"
            value={q}
            placeholder="搜索原子编号或标题…"
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(firstDone(filterCatalog(e.target.value)));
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
          {results.length === 0 && <div className="cmdk-empty">没有匹配的原子</div>}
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
              <span className="cmdk-status">{e.done ? '打开' : e.next ? '下一步' : '待'}</span>
            </button>
          ))}
        </div>

        <div className="cmdk-foot">
          <span>↑↓ 选择 · ↵ 打开 · esc 关闭</span>
          <span>{CATALOG.filter((e) => e.done).length} / {CATALOG.length} 已上线</span>
        </div>
      </div>
    </div>
  );
}
