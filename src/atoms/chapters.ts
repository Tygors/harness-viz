export const CHAPTERS: Record<string, string> = {
  '0': '模型到底在干什么？',
  '1': '文字怎么变成模型能算的数？',
  '2': '一个 token 怎么算出下一个？',
  '3': '模型怎么被训练出来？',
  '4': '怎么跟它沟通、让它记住、怎么落地？',
  '5': '怎么让它替你干活？',
  '6': '它还能做什么？',
  '7': '怎么评价、走向哪？',
};

export const chapterOf = (num: string) => num.split('.')[0];
