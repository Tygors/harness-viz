import { Link } from 'react-router-dom';
import { atoms, roadmapPreview } from '../atoms/manifest';

export function Gallery() {
  return (
    <main className="page">
      <header className="masthead">
        <div className="kicker">harness-viz · 从文字到 agent</div>
        <h1>
          把 LLM 与 Harness
          <br />
          拆成「左动画 · 右代码」。
        </h1>
        <p className="lede">
          一个原子一个页面。左边看机制怎么动，右边读它对应的
          Python。点「上一步 / 下一步」，动画和代码一起走。
        </p>
      </header>

      <section className="grid">
        {atoms.map((a) => (
          <Link key={a.meta.slug} to={`/a/${a.meta.slug}`} className="card">
            <span className="card-num">{a.meta.num}</span>
            <span className="card-title">{a.meta.title}</span>
            <span className="card-sub">{a.meta.subtitle}</span>
            <span className="card-go">打开 →</span>
          </Link>
        ))}
      </section>

      <section className="next">
        <h2>后续原子</h2>
        <ol>
          {roadmapPreview.map((r) => (
            <li key={r.num}>
              <span className="na-num">{r.num}</span>
              <span className="na-title">{r.title}</span>
              <span className="na-phase">Phase {r.phase}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="gallery-foot">
        <Link to="/credits">Credits · 参考项目与许可 →</Link>
      </footer>
    </main>
  );
}
