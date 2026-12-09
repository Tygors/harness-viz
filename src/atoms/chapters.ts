import type { Localized } from '../i18n/types';

export const CHAPTERS: Localized<Record<string, string>> = {
  zh: {
    '0': '模型到底在干什么？',
    '1': '文字怎么变成模型能算的数？',
    '2': '一个 token 怎么算出下一个？',
    '3': '模型怎么被训练出来？',
    '4': '怎么跟它沟通、让它记住、怎么落地？',
    '5': '怎么让它替你干活？',
    '6': '它还能做什么？',
    '7': '怎么评价、走向哪？',
  },
  en: {
    '0': 'What is a model doing?',
    '1': 'How does text become numbers?',
    '2': 'How does one token predict the next?',
    '3': 'How is a model trained?',
    '4': 'Talking, memory, and deployment',
    '5': 'How do we make it do work?',
    '6': 'What else can it do?',
    '7': 'Evaluation and what comes next',
  },
};

export const chapterOf = (num: string) => num.split('.')[0];
