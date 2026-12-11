import { useEffect, useMemo, useRef, useState } from 'react';
import { HashRouter, Link, Route, Routes, useParams } from 'react-router-dom';

import { Gallery } from './components/Gallery';
import { Stage } from './components/Stage';
import { Credits } from './components/Credits';
import { Directory } from './components/Directory';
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
    <main className="workbench-page">
      <Stage
        key={meta.slug}
        meta={meta}
        Scene={atom.Scene}
        catalogOpen={dirOpen}
        onOpenCatalog={() => setDirOpen(true)}
        catalogRef={dirBtnRef}
      />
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
