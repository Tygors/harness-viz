import type { AtomDef } from '../types';
import zhData from '../../data/groundtruth/zh.json';

const fmt = zhData.nextToken.formattedPrompt;
const ids = zhData.nextToken.ids;
const next = zhData.nextToken.candidates[0];

export const def: AtomDef = {
  slug: 'prompt-template',
  num: '4.3',
  durationInFrames: 300,
  fps: 30,
  frames: [
    { from: 0, at: 0, lines: [1, 2, 3] },
    { from: 55, at: 90, lines: [6, 7, 8] },
    { from: 145, at: 180, lines: [9, 11] },
    { from: 225, at: 270, lines: [12] },
  ],
  text: {
    zh: {
      title: '提示词与对话模板',
      subtitle:
        '同一个问题，system / user / assistant 会被模板包成不同的特殊 token 序列；模型只看到 ids，训练和推理必须用同一个模板。',
      tags: ['prompt', 'chat template', 'system'],
      refs: [
        {
          label: 'HF · Chat templating',
          href: 'https://huggingface.co/docs/transformers/chat_templating',
        },
        { label: 'MiniMind', href: 'https://github.com/jingyaogong/minimind' },
      ],
      code: `messages = [
    {"role": "user", "content": "我最近经常感到头晕，可能是什么原因？"},
    # {"role": "system", "content": "..."},  # 可选：角色 / 规则
]

prompt = tokenizer.apply_chat_template(
    messages, tokenize=False, add_generation_prompt=True
)
# 特殊 token 由模板注入，模型只看到 ids

ids = tokenizer.encode(prompt)
# 同一个问题，模板不同 -> ids 不同；训练 / 推理要一致`,
      notes: [
        '角色：system（可选）/ user / assistant，模板决定边界',
        'apply_chat_template 把消息包成特殊 token（MiniMind：<|im_start|> / <|im_end|>）',
        'tokenizer 只看到 ids；同一句话在不同模板下 id 序列不同',
        '生成从 assistant 标记后开始；MiniMind 还会注入空 <think>…</think>，给推理模型留思考位',
      ],
      outputs: [
        'messages = [user]（+ 可选 system）',
        fmt.trim(),
        `ids = [${ids.slice(0, 8).join(', ')}, …]\nlen = ${ids.length}`,
        `next = '${next.display}'   ${(next.prob * 100).toFixed(2)}%\n（assistant 标记之后的第一个 token）`,
      ],
    },
    en: {
      title: 'Prompts & chat templates',
      subtitle:
        'The same question becomes a different special-token sequence depending on how system / user / assistant messages are templated. The model only sees ids; train and inference must use the same template. Example below is the real MiniMind (ZH) run; the template itself is language-agnostic.',
      tags: ['prompt', 'chat template', 'system'],
      refs: [
        {
          label: 'HF · Chat templating',
          href: 'https://huggingface.co/docs/transformers/chat_templating',
        },
        { label: 'MiniMind', href: 'https://github.com/jingyaogong/minimind' },
      ],
      code: `messages = [
    {"role": "user", "content": "我最近经常感到头晕，可能是什么原因？"},
    # {"role": "system", "content": "..."},  # optional: role / rules
]

prompt = tokenizer.apply_chat_template(
    messages, tokenize=False, add_generation_prompt=True
)
# special tokens come from the template; the model sees ids only

ids = tokenizer.encode(prompt)
# same question, different template -> different ids; train = inference`,
      notes: [
        'Roles: system (optional) / user / assistant — the template sets the boundaries',
        'apply_chat_template wraps messages in special tokens (MiniMind: <|im_start|> / <|im_end|>)',
        'The tokenizer only sees ids; the same text gets different ids under another template',
        'Generation starts after the assistant marker; MiniMind also injects an empty <think> block for reasoning',
      ],
      outputs: [
        'messages = [user] (+ optional system)',
        fmt.trim(),
        `ids = [${ids.slice(0, 8).join(', ')}, …]\nlen = ${ids.length}`,
        `next = '${next.display}'   ${(next.prob * 100).toFixed(2)}%\n(first token after the assistant marker)`,
      ],
    },
  },
};
