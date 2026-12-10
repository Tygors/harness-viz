import { enIds, zhIds } from '../01-tokenization/meta';
import type { AtomDef } from '../types';

const enHead = `[${enIds.slice(0, 8).join(', ')}, …]`;
const zhHead = `[${zhIds.join(', ')}]`;

const CODE = `# nanoGPT · char-level data pipeline
text = "The cat sat on the mat"
ids = [stoi[c] for c in text]        # text -> ids

x = ids[:-1]                         # every token
y = ids[1:]                          # shifted by one

# sample random windows
ix = torch.randint(len(ids) - block_size, (batch_size,))
x = torch.stack([torch.tensor(ids[i:i + block_size]) for i in ix])
y = torch.stack([torch.tensor(ids[i + 1:i + 1 + block_size]) for i in ix])

# every position predicts its next token
logits = model(x)                    # (batch, block, vocab)
loss = F.cross_entropy(logits.view(-1, vocab_size), y.view(-1))`;

export const def: AtomDef = {
  slug: 'train-data',
  num: '3.1',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  focus: ['all', 'en', 'zh'],
  defaultFocus: { en: 'en', zh: 'zh' },
  frames: [
    { from: 0, at: 60, lines: [1, 2, 3] },
    { from: 90, at: 140, lines: [5, 6] },
    { from: 180, at: 225, lines: [8, 9, 10, 11] },
    { from: 250, at: 285, lines: [13, 14, 15] },
  ],
  text: {
    zh: {
      title: '训练数据：x 与右移一位的 y',
      subtitle:
        '模型不是学「输入 → 输出」配对，而是同一串 token 的每个位置预测下一个：x 是原序列，y 是右移一位的同一序列。',
      tags: ['training', 'data', 'next-token', 'nanoGPT'],
      refs: [{ label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' }],
      code: CODE,
      notes: [
        '先把文本切成 token id；x 是原序列，y 是同一序列右移一位。',
        '逐位对齐：位置 t 的 x[t] 要预测 y[t] = x[t+1]；最后一个 token 没有下一个，所以被切掉。',
        '训练时随机截取窗口；一个 batch 是多个 window，x / y 形状相同。',
        '模型对每个位置输出 vocab 维 logits；loss 对所有 B×T 位置求平均——每个 token 都在学「下一个是谁」。',
      ],
      outputs: [
        `ids = ${zhHead}`,
        'x = ids[:-1] · y = ids[1:]',
        'batch = 4 windows × 8 tokens',
        'loss = mean over B×T positions',
      ],
    },
    en: {
      title: 'Training data: x and the next token y',
      subtitle:
        'The model is not given input → output pairs; at every position it predicts the next token. x is the sequence, y is the same sequence shifted by one.',
      tags: ['training', 'data', 'next-token', 'nanoGPT'],
      refs: [{ label: 'nanoGPT', href: 'https://github.com/karpathy/nanoGPT' }],
      code: CODE,
      notes: [
        'Turn the text into token ids; x is the sequence, y is the same sequence shifted by one.',
        'Align position by position: x[t] predicts y[t] = x[t+1]. The last token has no next token, so it is dropped.',
        'Training samples random windows; one batch is several windows, with x / y the same shape.',
        'The model emits vocab logits at every position; loss averages over all B×T positions — every token learns “what comes next”.',
      ],
      outputs: [
        `ids = ${enHead}`,
        'x = ids[:-1] · y = ids[1:]',
        'batch = 4 windows × 8 tokens',
        'loss = mean over B×T positions',
      ],
    },
  },
};
