import type { AtomMeta } from '../types';
import nb from './notebook/notebook.json';

export const meta: AtomMeta = {
  slug: 'tokenization',
  num: '1.1',
  title: '分词 Tokenization',
  subtitle: '一段文字先被切成 token，再查表变成一串 id；英文与中文的切法不一样。',
  durationInFrames: 240,
  fps: 30,
  cells: nb.cells,
  outputs: [
    "'tokenization is powerful'  |  '大语言模型很强大'",
    "['token','ization','is','powerful']  |  ['大','语言','模型','很','强大']",
    '[13519, 2546, 318, 4817]  |  [8234, 19650, 42381, 620, 8812]',
  ],
  tags: ['LLM', '输入', 'BPE'],
  refs: [
    { label: 'minbpe (BPE 代码)', href: 'https://github.com/karpathy/minbpe' },
    { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
  ],
  code: `text_en = "tokenization is powerful"
text_zh = "大语言模型很强大"

# EN：一个词可能被切成几块
tokens_en = tokenizer.tokenize(text_en)
ids_en = tokenizer.convert_tokens_to_ids(tokens_en)

# ZH：中文常按词/字切分
tokens_zh = tokenizer.tokenize(text_zh)
ids_zh = tokenizer.convert_tokens_to_ids(tokens_zh)`,
  steps: [
    { from: 0, at: 0, lines: [1, 2], note: '两组输入文本（EN / 中文）' },
    {
      from: 50,
      at: 100,
      lines: [4, 5, 8, 9],
      note: '分别 tokenize：英文拆 subword，中文按词/字',
    },
    { from: 120, at: 170, lines: [6, 10], note: '再查表得到两组 id' },
  ],
};
