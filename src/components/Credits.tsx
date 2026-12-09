import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { useLocale } from '../i18n/LocaleContext';
import { homePath } from '../i18n/links';
import type { Localized } from '../i18n/types';
import { tr, UI } from '../i18n/ui';
import { LangSwitch } from './LangSwitch';

type Item = {
  name: string;
  href: string;
  license: string;
  note: Localized<string>;
  reuse: Localized<string>;
};

const GROUPS: { title: Localized<string>; items: Item[] }[] = [
  {
    title: { zh: '交互可视化（灵感 / 延伸）', en: 'Interactive visualizations (inspiration)' },
    items: [
      {
        name: 'Transformer Explainer',
        href: 'https://poloclub.github.io/transformer-explainer/',
        license: 'MIT',
        note: { zh: '浏览器内跑 GPT-2，交互看内部', en: 'Runs GPT-2 in the browser; explore its internals' },
        reuse: { zh: '灵感', en: 'inspiration' },
      },
      {
        name: 'llm-viz (bbycroft)',
        href: 'https://github.com/bbycroft/llm-viz',
        license: 'MIT',
        note: { zh: '3D 展示 GPT 推理拓扑', en: '3D view of GPT inference' },
        reuse: { zh: '灵感', en: 'inspiration' },
      },
      {
        name: 'BertViz',
        href: 'https://github.com/jessevig/bertviz',
        license: 'Apache-2.0',
        note: { zh: '注意力 head / model / neuron 视图', en: 'Attention head / model / neuron views' },
        reuse: { zh: '灵感', en: 'inspiration' },
      },
      {
        name: 'CNN Explainer',
        href: 'https://github.com/poloclub/cnn-explainer',
        license: 'MIT',
        note: { zh: '联动视图 + 数学解释', en: 'Linked views + math explanations' },
        reuse: { zh: '灵感', en: 'inspiration' },
      },
      {
        name: 'TensorFlow Playground',
        href: 'https://playground.tensorflow.org/',
        license: 'Apache-2.0',
        note: {
          zh: '训练可视化范式（仅参考；代码走 PyTorch）',
          en: 'Training visualization style (reference only; code here is PyTorch)',
        },
        reuse: { zh: '灵感', en: 'inspiration' },
      },
      {
        name: 'harnesswalk',
        href: 'https://github.com/vynci/harnesswalk',
        license: 'Apache-2.0',
        note: { zh: '交互式 harness 图', en: 'Interactive harness diagram' },
        reuse: { zh: '灵感', en: 'inspiration' },
      },
    ],
  },
  {
    title: { zh: '教学代码（右栏锚点）', en: 'Teaching code (right-panel anchors)' },
    items: [
      {
        name: 'minbpe',
        href: 'https://github.com/karpathy/minbpe',
        license: 'MIT',
        note: { zh: '极简 BPE 实现', en: 'Minimal BPE implementation' },
        reuse: { zh: '代码锚点', en: 'code anchor' },
      },
      {
        name: 'nanoGPT',
        href: 'https://github.com/karpathy/nanoGPT',
        license: 'MIT',
        note: { zh: '最简 GPT 训练 / 微调', en: 'Minimal GPT training / fine-tuning' },
        reuse: { zh: '代码锚点', en: 'code anchor' },
      },
      {
        name: 'micrograd',
        href: 'https://github.com/karpathy/micrograd',
        license: 'MIT',
        note: { zh: '标量自动求导，看反传', en: 'Scalar autograd to see backprop' },
        reuse: { zh: '代码锚点', en: 'code anchor' },
      },
    ],
  },
  {
    title: { zh: '仅外链（许可非标准 / 无许可）', en: 'Links only (non-standard / no license)' },
    items: [
      {
        name: 'Langfuse',
        href: 'https://github.com/langfuse/langfuse',
        license: 'Other',
        note: { zh: 'agent trace / 图视图 / 观测', en: 'Agent traces / graph views / observability' },
        reuse: { zh: '外链', en: 'link' },
      },
      {
        name: 'LLM-Visualization-Paper-List',
        href: 'https://github.com/zengxingchen/LLM-Visualization-Paper-List',
        license: 'NO-LICENSE',
        note: { zh: '可视化论文索引', en: 'Index of visualization papers' },
        reuse: { zh: '外链', en: 'link' },
      },
      {
        name: 'Awesome-Transformer-Visualization',
        href: 'https://github.com/Ki-Seki/Awesome-Transformer-Visualization',
        license: 'NO-LICENSE',
        note: { zh: 'Transformer 可视化工具索引', en: 'Index of Transformer visualization tools' },
        reuse: { zh: '外链', en: 'link' },
      },
    ],
  },
];

export function Credits() {
  const locale = useLocale();

  useEffect(() => {
    document.title = tr(locale, 'Credits · harness-viz', 'Credits · harness-viz');
  }, [locale]);

  return (
    <main className="page">
      <header className="masthead">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="kicker">{tr(locale, 'Credits · 参考与致谢', 'Credits · references')}</div>
          <LangSwitch />
        </div>
        <h1>
          {locale === 'zh' ? (
            <>
              站在成熟项目上，
              <br />
              只做逐知识点拆解 + 代码走读。
            </>
          ) : (
            <>
              Standing on mature projects,
              <br />
              adding lesson-by-lesson walkthroughs only.
            </>
          )}
        </h1>
        <p className="lede">
          {tr(
            locale,
            '下列项目提供了灵感、代码锚点或延伸入口。MIT / Apache-2.0 可复用（保留声明）；Other / 无许可仅作外链，不复制代码或素材。',
            'These projects provided inspiration, code anchors, or further reading. MIT / Apache-2.0 is reusable with attribution; Other / no-license projects are links only — no code or assets copied.',
          )}
        </p>
        <p style={{ marginTop: 16 }}>
          <Link to={homePath(locale)} className="back">
            {UI.backAll[locale]}
          </Link>
        </p>
      </header>

      {GROUPS.map((g) => (
        <section className="credit-group" key={g.title.en}>
          <h2>{g.title[locale]}</h2>
          <ul>
            {g.items.map((it) => (
              <li key={it.href}>
                <a href={it.href} target="_blank" rel="noreferrer">
                  {it.name} ↗
                </a>
                <span className="credit-badge">{it.license}</span>
                <span className="credit-note">{it.note[locale]}</span>
                <span className="credit-reuse">{it.reuse[locale]}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="credit-foot">
        {tr(
          locale,
          '本页仅列出学习与灵感来源；未复制 AGPL / 无许可项目的代码或素材。',
          'This page lists learning and inspiration sources only; no AGPL / unlicensed code or assets were copied.',
        )}
      </p>
    </main>
  );
}
