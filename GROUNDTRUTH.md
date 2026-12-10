# GROUNDTRUTH · 真值数据

两套真值数据的真实模型数值，供 Scene / `meta.outputs` 参考或替换教学占位值。

## 文件

```
src/data/groundtruth/
  en.json   # nanoGPT char-level（从 0 训练）
  zh.json   # MiniMind 768（SFT + chat template）
```

生成脚本不随仓库发布；运行环境与版本见 [DEPENDENCIES.md](DEPENDENCIES.md)。

## Schema · `harness-viz-groundtruth/v1`

```jsonc
{
  "schema": "harness-viz-groundtruth/v1",
  "locale": "en",                 // en | zh
  "engine": "...",                // 完整引擎名
  "engineShort": "...",
  "checkpoint": "full_sft_768.pth",   // zh 可选
  "chatTemplate": true,               // zh 可选
  "generatedAt": "ISO-8601",
  "config": {
    "vocabSize": 27,
    "params": 409115,
    "nEmbd": 128, "nHead": 4, "nLayer": 2, "blockSize": 48,
    "trainSteps": 1500,
    "finalLoss": 0.0837,
    // zh 额外有 "device": "cuda" | "cpu"
  },
  "tokenization": {
    "text": "The cat sat on the mat",
    "tokens": ["T", "h", "e", " ", ...],
    "ids": [6, 14, 11, 1, ...]
  },
  "nextToken": {
    "prompt": "The cat sat on the ",
    "formattedPrompt": "...",     // zh 可选：chat template 展开后的完整串
    "ids": [6, 14, 11, ...],
    "candidates": [
      { "token": "m", "display": "m", "id": 18, "logit": 13.1645, "prob": 0.9998 }
    ]
  },
  "embedding": {
    "text": "...", "ids": [...], "tokens": [...],
    "dim": 128,
    "vectors": [
      { "token": "T", "display": "T", "id": 6, "dim": 128, "norm": 12.1177,
        "vec": [/* 前 16 维 */] }
    ],
    "similar": [ { "a": "h", "b": "s", "cos": -0.1624 } ]
  },
  "logits": {
    "prompt": "...",
    "formattedPrompt": "...",     // zh 可选
    "top": [ /* 与 nextToken.candidates 同形 */ ],
    "temperatures": {
      "0.5": [/* 与 top 对齐的概率 */],
      "1": [...],
      "2": [...]
    },
    "sample": {
      "r": 0.78,
      "chosen": "m", "chosenDisplay": "m", "chosenId": 18,
      "chosenProb": 0.9998, "isTop": true
    }
  },
  "generation": {
    "prompt": "...",
    "formattedPrompt": "...",     // zh 可选
    "promptTokens": [...],
    "generatedTokens": [...],
    "generatedIds": [...],
    "generatedText": "...",
    "greedy": true,
    "cache": {
      "promptLen": 19, "genLen": 6,
      "noCacheSteps": [19, 20, 21, 22, 23, 24],
      "withCacheSteps": [19, 1, 1, 1, 1, 1, 1],
      "noCacheTotal": 129, "withCacheTotal": 25
    }
  },
  "shortDemo": {                  // zh：2.4 用短例（用户轮 4 token + 5 生成 token）
    "user": "你是谁？",
    "formattedPrompt": "...",
    "formattedPromptLen": 22,
    "promptTokens": ["你", "是", "谁", "？"],
    "generatedTokens": ["好的", "，", "用户", "问", "的是"],
    "generatedText": "好的，用户问的是",
    "cache": { "promptLen": 4, "genLen": 5, "noCacheTotal": 30, "withCacheTotal": 9 }
  },
  "training": {
    "batch": { "x": "...", "y": "..." },
    "losses": [ { "step": 0, "loss": 3.4258 } ],
    "finalLoss": 0.0837
  }
}
```

## 生成

- **EN**：单机 CPU 即可；char-level 小语料（5261 字符）从 0 训练 2 层 4 头 1500 步，约 2 分钟。
- **ZH**：加载 MiniMind 768（`full_sft_768.pth` + tokenizer），用官方 chat template 构造 `user` 轮次；小批量前向、5 步微调。
- 两套脚本都只输出纯 JSON，模型权重不进仓库；具体版本见 [DEPENDENCIES.md](DEPENDENCIES.md)。

## 已知

- **EN**：`nextToken` 是字符级：`The cat sat on the ` → `m`（99.98%），这是 5261 字符小语料过拟合后的真实分布。生成 `mat.\nT`，cache 129 vs 25，final loss 0.0837。
- **EN 1.3**：`similar` cos 值很小（字符级几何），替换 UI 时应保留“字符级、非词义”的说明。
- **ZH**：用 `full_sft_768.pth` + 官方 chat template（`<|im_start|>user ... <|im_start|>assistant`，含空 `<think>`）。官方示例 `我最近经常感到头晕，可能是什么原因？` → `我` 19.13% / `最近` 10.55%；固定种子 `r=0.7627` 落在第二候选，抽中 `最近`（演示非 argmax）。贪心生成 12 token 仍会循环（`我需要回复新语气，我需要回复`），5 步微调 loss 4.90 → 3.38。
- **ZH 抽样种子**：r 由 kernel 计算，保证落在第二候选区间；EN 固定 `r=0.78`。
- **3.2 交叉熵**直接消费同一份 JSON：`nextToken.candidates[0].prob` 算 `-ln p`（EN 0.0002 / ZH 1.6539），`config.vocabSize` 算均匀基线 `ln V`（3.296 / 8.764），`training.losses` 画真实 batch loss 曲线（3.4258→0.0837 / 4.8969→3.3787）；数字均可由文件复算，不另跑 kernel。
- 2.4 的 K/V 网格按序列长度渲染；EN 真值 prompt 是 19 个字符、ZH chat prompt 29 token，直接接入会需要分组/滚动，教学页暂用 5 token 示例。
