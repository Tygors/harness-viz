import { HashRouter, Link, Route, Routes, useParams } from 'react-router-dom';
import { Gallery } from './components/Gallery';
import { Stage } from './components/Stage';
import { Credits } from './components/Credits';
import { atoms } from './atoms/manifest';

function AtomPage() {
  const { slug } = useParams();
  const atom = atoms.find((a) => a.meta.slug === slug);

  if (!atom) {
    return (
      <main className="page">
        <p>
          没有这个原子。<Link to="/">返回全部</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="page-head">
        <Link to="/" className="back">
          ← 全部原子
        </Link>
        <div className="atom-title">
          <span className="num">{atom.meta.num}</span>
          <h1>{atom.meta.title}</h1>
        </div>
        <p className="sub">{atom.meta.subtitle}</p>
        {atom.meta.refs && atom.meta.refs.length > 0 && (
          <div className="refs">
            <span className="refs-label">延伸</span>
            {atom.meta.refs.map((r) => (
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
      <Stage key={atom.meta.slug} atom={atom} />
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Gallery />} />
        <Route path="/a/:slug" element={<AtomPage />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="*" element={<Gallery />} />
      </Routes>
    </HashRouter>
  );
}
