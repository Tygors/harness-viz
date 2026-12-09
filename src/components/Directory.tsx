import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { getCatalog } from '../atoms/catalog';
import { CHAPTERS } from '../atoms/chapters';
import { useLocale } from '../i18n/LocaleContext';
import { atomPath, homePath } from '../i18n/links';
import { UI } from '../i18n/ui';

export function Directory({
  open,
  currentSlug,
  onClose,
}: {
  open: boolean;
  currentSlug: string;
  onClose: () => void;
}) {
  const locale = useLocale();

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

  const catalog = getCatalog(locale);
  const groups: Record<string, typeof catalog> = {};
  for (const e of catalog) {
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
        aria-label={UI.catalogAria[locale]}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dir-head">
          <span>{UI.catalogTitle[locale]}</span>
          <button
            className="dir-close"
            onClick={onClose}
            aria-label={UI.catalogClose[locale]}
            autoFocus
          >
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
                  {CHAPTERS[locale][ch] ?? ''}
                  <em>
                    {done}/{list.length}
                  </em>
                </h2>
                {list.map((e) =>
                  e.done && e.slug ? (
                    <Link
                      key={e.num}
                      to={atomPath(locale, e.slug)}
                      className={`dir-item${e.slug === currentSlug ? ' is-active' : ''}`}
                      aria-current={e.slug === currentSlug ? 'page' : undefined}
                      onClick={onClose}
                    >
                      <span className="dir-num">{e.num}</span>
                      <span className="dir-title">{e.title}</span>
                      {e.slug === currentSlug && (
                        <span className="dir-here">{UI.current[locale]}</span>
                      )}
                    </Link>
                  ) : (
                    <div key={e.num} className={`dir-item is-todo${e.next ? ' is-next' : ''}`}>
                      <span className="dir-num">{e.num}</span>
                      <span className="dir-title">{e.title}</span>
                      <span className={e.next ? 'dir-next' : 'dir-todo'}>
                        {e.next ? UI.next[locale] : UI.todo[locale]}
                      </span>
                    </div>
                  ),
                )}
              </section>
            );
          })}
        </nav>

        <div className="dir-foot">
          <Link to={homePath(locale)} onClick={onClose}>
            {UI.catalogAll[locale]}
          </Link>
        </div>
      </aside>
    </div>
  );
}
