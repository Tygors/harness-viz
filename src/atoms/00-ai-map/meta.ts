import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'ai-map',
  num: '0.1',
  layout: 'figure',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [] },
    { from: 90, at: 140, lines: [] },
    { from: 180, at: 225, lines: [] },
    { from: 250, at: 285, lines: [] },
  ],
  text: {
    zh: {
      title: 'AI 是什么 · 一张关系图',
      subtitle:
        '先别急着看 token。AI 是最外面的大圈：让机器完成「需要智能」的任务，规则系统、搜索、专家系统都算。ML 是其中「从数据里学」的一支；DL 是 ML 里用多层神经网络做表示学习的一支；生成式 AI 是 DL 里负责「生成新内容」的一支；LLM 则是生成式 AI 里的语言模型。最后一层是 harness——模型是引擎，产品还要工具、记忆、检索和循环。',
      tags: ['AI', '机器学习', '深度学习', '生成式 AI', 'LLM'],
      refs: [
        {
          label: 'Deep Learning (LeCun, Bengio & Hinton, Nature 2015)',
          href: 'https://www.nature.com/articles/nature14539',
        },
        { label: 'Stanford AI Index Report', href: 'https://aiindex.stanford.edu/report/' },
      ],
      code: '',
      notes: [
        'AI 是最宽的圈：让机器完成「需要智能」的任务。它不等于「学习」——规则引擎、搜索、专家系统都算 AI，只是不一定要从数据里学。',
        'ML 是 AI 里「不写规则、从数据里学」的一支：给样本、定损失、做优化，目标是训练集之外的泛化。经典方法（分类、推荐、梯度提升）不一定用神经网络。',
        'DL 是 ML 里用多层神经网络做表示学习的一支。Transformer 在这里（2.1–2.4）。DL 下有两条支路：判别式（分类 / 检测 / 识别）和生成式（扩散 / 语音合成 / 语言模型）。',
        'LLM 是「生成式 + 语言 + 规模化」的交集（0.2 的下一 token 预测）；模型不是产品——外面还要工具、记忆、RAG、权限和循环（Ch4–5），分数能不能信由评测决定（7.1）。',
      ],
    },
    en: {
      title: 'What is AI · one relationship map',
      subtitle:
        'Before tokens, place the terms: AI is the widest ring — machines doing tasks that seem to require intelligence, including rules, search, and expert systems. ML is the part that learns from data instead of hand-written rules; DL is the part of ML that learns representations with deep neural networks; generative AI is the part of DL that makes new content; an LLM is the language model inside generative AI. The last layer is the harness — the model is an engine, while a product adds tools, memory, retrieval, and a loop.',
      tags: ['AI', 'machine learning', 'deep learning', 'generative AI', 'LLM'],
      refs: [
        {
          label: 'Deep Learning (LeCun, Bengio & Hinton, Nature 2015)',
          href: 'https://www.nature.com/articles/nature14539',
        },
        { label: 'Stanford AI Index Report', href: 'https://aiindex.stanford.edu/report/' },
      ],
      code: '',
      notes: [
        'AI is the widest ring: machines doing tasks that appear to require intelligence. It is not the same as learning — rule engines, search, and expert systems are AI too, without learning from data.',
        'ML is the part of AI that does not hand-code the rules: give it examples, a loss, and an optimizer, and ask it to generalize beyond the training set. Classic methods (classifiers, recommenders, gradient boosting) need not be neural networks.',
        'DL is the part of ML that learns representations with deep neural networks. Transformers live here (2.1–2.4). Inside DL there are two branches: discriminative (classification / detection / recognition) and generative (diffusion / speech synthesis / language models).',
        'An LLM is the intersection of generative + language + scale (the next-token predictor of 0.2). The model is not the product — tools, memory, RAG, permissions, and a loop come on top (Ch4–5), and evaluation decides whether the numbers mean anything (7.1).',
      ],
    },
  },
};
