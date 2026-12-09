import type { AtomDef } from '../types';

export const enTokens = ['T', 'h', 'e', ' ', 'c', 'a', 't', ' ', 's', 'a', 't', ' ', 'o', 'n', ' ', 't', 'h', 'e', ' ', 'm', 'a', 't'];
export const enIds = [6, 14, 11, 1, 9, 7, 23, 1, 22, 7, 23, 1, 20, 19, 1, 23, 14, 11, 1, 18, 7, 23];
export const zhTokens = ['大', '语言', '模型', '很', '强大'];
export const zhIds = [565, 1282, 1135, 1574, 6128];

export const def: AtomDef = {
  slug: 'tokenization',
  num: '1.1',
  durationInFrames: 240,
  fps: 30,
  frames: [
    { from: 0, at: 0, lines: [1] },
    { from: 50, at: 100, lines: [3] },
    { from: 120, at: 170, lines: [4] },
  ],
  text: {
    zh: {
      title: '分词 Tokenization',
      subtitle: '一段文字先被切成 token，再查表变成一串 id。中文用 MiniMind 的词表。',
      tags: ['LLM', '输入', 'BPE'],
      refs: [
        { label: 'minbpe (BPE 代码)', href: 'https://github.com/karpathy/minbpe' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `text = "大语言模型很强大"

tokens = tok.encode(text)          # 中文按词/字切分
ids = tokens                        # MiniMind 词表 id`,
      notes: ['输入一段中文', '用 MiniMind tokenizer 切成 token', '每个 token 对应一个 id'],
      outputs: [
        'text = "大语言模型很强大"',
        "tokens = ['大', '语言', '模型', '很', '强大']",
        `ids = ${JSON.stringify(zhIds)}`,
      ],
      cells: [
        { code: 'text = "大语言模型很强大"', output: 'text = "大语言模型很强大"' },
        {
          code: 'tokens = tok.encode(text)',
          output: `tokens = ${JSON.stringify(zhTokens)}`,
        },
        {
          code: 'ids = tokens  # MiniMind vocabulary',
          output: `ids = ${JSON.stringify(zhIds)}`,
        },
      ],
    },
    en: {
      title: 'Tokenization',
      subtitle:
        'Text is split into tokens, then looked up as ids. nanoGPT is character-level: every character is one token.',
      tags: ['LLM', 'input', 'tokens'],
      refs: [
        { label: 'minbpe (BPE code)', href: 'https://github.com/karpathy/minbpe' },
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
      ],
      code: `text = "The cat sat on the mat"

tokens = tok.encode(text)          # nanoGPT: one token per char
ids = [stoi[t] for t in tokens]    # char vocabulary ids`,
      notes: ['Give it some text', 'Split into characters for nanoGPT', 'Look each character up as an id'],
      outputs: [
        'text = "The cat sat on the mat"',
        `tokens = ${JSON.stringify(enTokens)}`,
        `ids = ${JSON.stringify(enIds)}`,
      ],
      cells: [
        { code: 'text = "The cat sat on the mat"', output: 'text = "The cat sat on the mat"' },
        {
          code: 'tokens = tok.encode(text)  # chars',
          output: `tokens = ${JSON.stringify(enTokens)}`,
        },
        {
          code: 'ids = [stoi[t] for t in tokens]',
          output: `ids = ${JSON.stringify(enIds)}`,
        },
      ],
    },
  },
};
