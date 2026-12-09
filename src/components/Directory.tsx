import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { CATALOG } from '../atoms/catalog';
import { CHAPTERS } from '../atoms/chapters';

export function Directory({
  open,
  currentSlug,
  onClose,
}: {
  open: boolean;
  currentSlug: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const groups: Record<string, typeof CATALOG> = {};
  for (const e of CATALOG) {
    if (!groups[e.chapter]) groups[e.chapter] = [];
    groups[e.chapter].push(e);
  }
  const chapters = Object.keys(groups).sort((a, b) => Number(a) - Number(b));

  return (
    <div className="dir-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="dir"
        role="dialog"
        aria-modal="true"
        aria-label="原子目录"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dir-head">
          <span>目录 · Catalog</span>
          <button className="dir-close" onClick={onClose} aria-label="关闭目录" autoFocus>
            ×
          </button>
        </div>

        <nav className="dir-body">
          {chapters.map((ch) => {
            const list = groups[ch];
            const done = list.filter((e) => e.done).length;
            return (
              <section key={ch} className="dir-ch">
                <h2>
                  <span>Ch{ch}</span>
                  {CHAPTERS[ch] ?? ''}
                  <em>
                    {done}/{list.length}
                  </em>
                </h2>
                {list.map((e) =>
                  e.done && e.slug ? (
                    <Link
                      key={e.num}
                      to={`/a/${e.slug}`}
                      className={`dir-item${e.slug === currentSlug ? ' is-active' : ''}`}
                      aria-current={e.slug === currentSlug ? 'page' : undefined}
                      onClick={onClose}
                    >
                      <span className="dir-num">{e.num}</span>
                      <span className="dir-title">{e.title}</span>
                      {e.slug === currentSlug && <span className="dir-here">当前</span>}
                    </Link>
                  ) : (
                    <div key={e.num} className={`dir-item is-todo${e.next ? ' is-next' : ''}`}>
                      <span className="dir-num">{e.num}</span>
                      <span className="dir-title">{e.title}</span>
                      <span className={e.next ? 'dir-next' : 'dir-todo'}>
                        {e.next ? '下一步' : '待'}
                      </span>
                    </div>
                  ),
                )}
              </section>
            );
          })}
        </nav>

        <div className="dir-foot">
          <Link to="/" onClick={onClose}>
            查看全部原子 →
          </Link>
        </div>
      </aside>
    </div>
  );
}
