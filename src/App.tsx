import { useEffect, useMemo, useRef, useState } from 'react';
import { HashRouter, Link, Route, Routes, useParams } from 'react-router-dom';

import { Gallery } from './components/Gallery';
import { Stage } from './components/Stage';
import { Credits } from './components/Credits';
import { Directory } from './components/Directory';
import { LangSwitch } from './components/LangSwitch';
import { ATOM_BY_SLUG } from './atoms/manifest';
import { buildMeta } from './atoms/types';
import { LocaleGate, LocaleRedirect, useLocale } from './i18n/LocaleContext';
import { homePath } from './i18n/links';
import { UI } from './i18n/ui';

function AtomPage() {
  const { slug } = useParams();
  const locale = useLocale();
  const [dirOpen, setDirOpen] = useState(false);
  const dirBtnRef = useRef<HTMLButtonElement>(null);
  const atom = ATOM_BY_SLUG.get(slug ?? '');
  const meta = useMemo(() => (atom ? buildMeta(atom.def, locale) : null), [atom, locale]);

  useEffect(() => {
    if (meta) document.title = `${meta.title} · harness-viz`;
  }, [meta]);

  const closeDir = () => {
    setDirOpen(false);
    requestAnimationFrame(() => dirBtnRef.current?.focus());
  };

  if (!atom || !meta) {
    return (
      <main className="page">
        <p>
          {UI.notFound[locale]} <Link to={homePath(locale)}>{UI.backAllShort[locale]}</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="page atom-page">
      <header className="page-head">
        <Link to={homePath(locale)} className="back">
          {UI.backAll[locale]}
        </Link>
        <div className="atom-title">
          <span className="num">{meta.num}</span>
          <h1>{meta.title}</h1>
        </div>
        <p className="sub">{meta.subtitle}</p>
        <LangSwitch />
        <button
          ref={dirBtnRef}
          className="dir-btn"
          onClick={() => setDirOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={dirOpen}
        >
          {UI.catalog[locale]}
        </button>
        {meta.refs && meta.refs.length > 0 && (
          <div className="refs">
            <span className="refs-label">{UI.refs[locale]}</span>
            {meta.refs.map((r) => (
              <a
                key={r.href}
                className="ref-link"
                href={r.href}
                target="_blank"
                rel="noreferrer"
              >
                {r.label} ↗
              </a>
            ))}
          </div>
        )}
      </header>
      <div className="stage-shell">
        <Stage key={meta.slug} meta={meta} Scene={atom.Scene} />
      </div>
      <Directory open={dirOpen} currentSlug={meta.slug} onClose={closeDir} />
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/:locale" element={<LocaleGate />}>
          <Route index element={<Gallery />} />
          <Route path="a/:slug" element={<AtomPage />} />
          <Route path="credits" element={<Credits />} />
        </Route>
        <Route path="*" element={<LocaleRedirect />} />
      </Routes>
    </HashRouter>
  );
}
