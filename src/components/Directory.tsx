import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { atoms, roadmapPreview } from '../atoms/manifest';

const CHAPTERS: Record<string, string> = {
  '0': '模型到底在干什么？',
  '1': '文字怎么变成模型能算的数？',
  '2': '一个 token 怎么算出下一个？',
  '3': '模型怎么被训练出来？',
  '4': '怎么跟它沟通、让它记住、怎么落地？',
  '5': '怎么让它替你干活？',
  '6': '它还能做什么？',
  '7': '怎么评价、走向哪？',
};

type Entry = { num: string; title: string; slug?: string };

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

  const entries: Entry[] = [
    ...atoms.map((a) => ({ num: a.meta.num, title: a.meta.title, slug: a.meta.slug })),
    ...roadmapPreview.map((r) => ({ num: r.num, title: r.title })),
  ].sort((a, b) => parseFloat(a.num) - parseFloat(b.num));

  const groups: Record<string, Entry[]> = {};
  for (const e of entries) {
    const ch = e.num.split('.')[0];
    if (!groups[ch]) groups[ch] = [];
    groups[ch].push(e);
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
          {chapters.map((ch) => (
            <section key={ch} className="dir-ch">
              <h2>
                <span>Ch{ch}</span>
                {CHAPTERS[ch] ?? ''}
              </h2>
              {groups[ch].map((e) =>
                e.slug ? (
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
                  <div key={e.num} className="dir-item is-todo">
                    <span className="dir-num">{e.num}</span>
                    <span className="dir-title">{e.title}</span>
                    <span className="dir-todo">待</span>
                  </div>
                ),
              )}
            </section>
          ))}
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
