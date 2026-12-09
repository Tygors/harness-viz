import { Link } from 'react-router-dom';

type Item = {
  name: string;
  href: string;
  license: string;
  note: string;
  reuse: string;
};

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: '交互可视化（灵感 / 延伸）',
    items: [
      {
        name: 'Transformer Explainer',
        href: 'https://poloclub.github.io/transformer-explainer/',
        license: 'MIT',
        note: '浏览器内跑 GPT-2，交互看内部',
        reuse: '灵感',
      },
      {
        name: 'llm-viz (bbycroft)',
        href: 'https://github.com/bbycroft/llm-viz',
        license: 'MIT',
        note: '3D 展示 GPT 推理拓扑',
        reuse: '灵感',
      },
      {
        name: 'BertViz',
        href: 'https://github.com/jessevig/bertviz',
        license: 'Apache-2.0',
        note: '注意力 head / model / neuron 视图',
        reuse: '灵感',
      },
      {
        name: 'CNN Explainer',
        href: 'https://github.com/poloclub/cnn-explainer',
        license: 'MIT',
        note: '联动视图 + 数学解释',
        reuse: '灵感',
      },
      {
        name: 'TensorFlow Playground',
        href: 'https://playground.tensorflow.org/',
        license: 'Apache-2.0',
        note: '训练可视化范式（仅参考；代码走 PyTorch）',
        reuse: '灵感',
      },
      {
        name: 'harnesswalk',
        href: 'https://github.com/vynci/harnesswalk',
        license: 'Apache-2.0',
        note: '交互式 harness 图',
        reuse: '灵感',
      },
    ],
  },
  {
    title: '教学代码（右栏锚点）',
    items: [
      {
        name: 'minbpe',
        href: 'https://github.com/karpathy/minbpe',
        license: 'MIT',
        note: '极简 BPE 实现',
        reuse: '代码锚点',
      },
      {
        name: 'nanoGPT',
        href: 'https://github.com/karpathy/nanoGPT',
        license: 'MIT',
        note: '最简 GPT 训练 / 微调',
        reuse: '代码锚点',
      },
      {
        name: 'micrograd',
        href: 'https://github.com/karpathy/micrograd',
        license: 'MIT',
        note: '标量自动求导，看反传',
        reuse: '代码锚点',
      },
    ],
  },
  {
    title: '仅外链（许可非标准 / 无许可）',
    items: [
      {
        name: 'Langfuse',
        href: 'https://github.com/langfuse/langfuse',
        license: 'Other',
        note: 'agent trace / 图视图 / 观测',
        reuse: '外链',
      },
      {
        name: 'LLM-Visualization-Paper-List',
        href: 'https://github.com/zengxingchen/LLM-Visualization-Paper-List',
        license: 'NO-LICENSE',
        note: '可视化论文索引',
        reuse: '外链',
      },
      {
        name: 'Awesome-Transformer-Visualization',
        href: 'https://github.com/Ki-Seki/Awesome-Transformer-Visualization',
        license: 'NO-LICENSE',
        note: 'Transformer 可视化工具索引',
        reuse: '外链',
      },
    ],
  },
];

export function Credits() {
  return (
    <main className="page">
      <header className="masthead">
        <div className="kicker">Credits · 参考与致谢</div>
        <h1>
          站在成熟项目上，
          <br />
          只做原子化 + 代码走读。
        </h1>
        <p className="lede">
          下列项目提供了灵感、代码锚点或延伸入口。MIT / Apache-2.0 可复用（保留声明）；
          Other / 无许可仅作外链，不复制代码或素材。
        </p>
        <p style={{ marginTop: 16 }}>
          <Link to="/" className="back">
            ← 返回全部原子
          </Link>
        </p>
      </header>

      {GROUPS.map((g) => (
        <section className="credit-group" key={g.title}>
          <h2>{g.title}</h2>
          <ul>
            {g.items.map((it) => (
              <li key={it.href}>
                <a href={it.href} target="_blank" rel="noreferrer">
                  {it.name} ↗
                </a>
                <span className="credit-badge">{it.license}</span>
                <span className="credit-note">{it.note}</span>
                <span className="credit-reuse">{it.reuse}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="credit-foot">
        本页仅列出学习与灵感来源；未复制 AGPL / 无许可项目的代码或素材。
      </p>
    </main>
  );
}
