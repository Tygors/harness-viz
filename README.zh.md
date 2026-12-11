# harness-viz

**中文** · [English](README.md)

**你每天都在用 LLM。你见过那个把它变成 agent 的循环吗？**

一个 agent 跑测试失败、读出错误、改代码、再跑通过。这个站点把这条循环——以及它脚下的模型机制——按步骤走读：左边动画在动，右边对应的 Python 逐行高亮。

![harness 循环：任务 → 上下文 → 提案 → 权限门 → 执行 → trace](docs/harness.zh.gif)

**[在线试玩 →](https://tygors.github.io/harness-viz/)** · 纯静态 · 无后端 · 无 API Key · 中英双语

```bash
git clone https://github.com/tygors/harness-viz && cd harness-viz
npm install
npm run dev      # http://localhost:5173/harness-viz/
```

## 这是什么

**左边动画，右边代码，逐行对齐。** 一个纯静态、可部署到 GitHub Pages 的教学可视化站点，走完整条 **LLM → Agent** 路线：从 token 到 harness。目标是让你在**同一个屏幕**里同时看到：

- **左半边**：一个机制是怎么"动"起来的（确定性动画）；
- **右半边**：这个机制对应的**真实 Python 代码**，当前帧会高亮对应的那几行。

不是"先看图、再去找代码"，而是每一步动画都锚定到一行代码。读者可以暂停、逐帧、拖时间轴，边看边读。

每个知识点 = 一个页面。首页是知识点画廊，按主线排序。

## 形态

```
┌ 标题栏 · tab · 面包屑 ───────────────────────────────────┐
│ ┌ PREVIEW ──────────────────┬ harness.py ───────────────┐ │
│ │ Remotion <Player>         │ 01 def encode(text):      │ │
│ │                           │ 02   tokens = ...         │ │
│ │  ○──────────────●         │ 03   ids = vocab[t] ←     │ │
│ │                           │ 04 return ids             │ │
│ └───────────────────────────┴───────────────────────────┘ │
│ 状态栏 · step 2/4 · 进度 · split · Python                  │
└───────────────────────────────────────────────────────────┘
```

首页是 VS Code 式工作区（章节 Explorer + 实时预览 + ⌘K 搜索）：

![首页工作区](docs/screenshot.zh.png)

- **左**：`@remotion/player` 播放该知识点的 composition；可播放/暂停/逐帧/拖帧。
- **右**：语法高亮 + 行号；当前帧 → 对应代码行区间高亮（映射在 `meta.ts` 中声明）。
- **步骤导航**：`‹ 上一步 / 下一步 ›`（+ 键盘 ← →）按**语义步骤**跳转；每步可以是一行核心代码，也可以是一小段。点上一步时，动画 `seekTo` 回该步骤的画面、右侧高亮该段。
- **双语路由**：`#/en` 与 `#/zh`，切换语言保留当前知识点与帧/步骤；每个 Scene 只渲染当前语言引擎的示例。双引擎知识点（2.1 / 3.1 / 3.2 / 3.6）可从右上角切「对照 | EN | 中」，右侧代码同步。
- **关键区分**：右侧是**"你会写的概念代码"（Python）**，不是本项目的实现代码。动画只是它的可视化对照物。

## 和同类可视化项目的区别

- **帧 ↔ 代码行**：每个动画步骤锚定一段真实 Python 概念代码，可暂停、逐帧、按步骤 seek 回稳定画面。
- **真值数字**：概率、采样、KV cache 都是真跑出来的，不是占位数字。详见[真值引擎](#真值引擎)。
- **主线走到 harness**：从 token 到 agent，终点是真实开源 harness 源码的可视化，而不止于 Transformer 内部。

## 真值引擎

右栏的数字都是算出来的，不是编的：

- **EN** —— 本站从零训练的 char-level **nanoGPT**。
- **ZH** —— 跑官方 chat template 的 **MiniMind-768**。
- **3.6 Base vs Instruct** —— 行为对比用 **Qwen3.5-9B-Base / Qwen3.5-9B（4bit）** 真跑；右栏代码用 **Unsloth**（Qwen 官方推荐的训练框架）。Qwen 原始 pretrain/trainer 未公开，预训练段是 base 上的继续预训练。

注意力权重、下一个 token 的概率、采样结果、KV cache 计数都来自这两次真实运行。配方与锁定版本见 [GROUNDTRUTH.md](GROUNDTRUTH.md) 与 [DEPENDENCIES.md](DEPENDENCIES.md)。

## 一条主线

> **一段文字 → 一次 agent 任务。**

从"文字怎么变成 token"开始，一路画到"agent 用工具循环完成一件事"。所有知识点都挂在这条主线上，整站天然是一套系列内容。详见 [ROADMAP.md](ROADMAP.md)。

## 为什么叫 harness-viz · 八章路线

`harness-viz` 是按终点命名的。**harness** —— 组装上下文、让模型提案、过权限门、执行工具、记录 trace 的那个循环 —— 是故事的终点；在它之前的一切，都是 harness 站立的地面。所以整站走完整条路，一章回答一个问题：

| 章 | 问题 | 核心内容 |
|----|------|----------|
| 0 | 模型到底在干什么？ | 预测下一个字 |
| 1 | 文字怎么变成模型能算的数？ | 分词、BPE、词嵌入 |
| 2 | 一个 token 怎么算出下一个？ | 注意力、Transformer Block、采样、KV cache |
| 3 | 模型怎么被训练出来？ | 数据、损失、反向传播、优化器、训练一步、预训练→微调→对齐 |
| 4 | 怎么跟它沟通、落地？ | 提示词与对话模板、上下文、记忆 |
| 5 | 怎么让它替你干活？ | 工具调用 → 工作流 → Agent → **harness** → MCP → Skill → 子代理 → Vibe Coding |
| 6 | 它还能做什么？ | 推理、多模态、扩散 |
| 7 | 怎么评价、走向哪？ | 评测、AGI、一张总结图 |

知识点按依赖排序，整站就是一条学习路径。★ 走「左动画 + 右 Python」分屏，◇ 走单屏示意图。Ch0–Ch5 已完成，Ch6、Ch7 仍在补——已上线的在站内，计划的见 [ROADMAP.md](ROADMAP.md)。

## 技术栈

- **React 19 + Vite + TypeScript**
- **@remotion/player** 渲染左侧动画；**Remotion** 可选导出 MP4/GIF（同一套 composition）
- **prism-react-renderer 或 Shiki**：Python 高亮、行号、帧同步高亮
- **纯静态、无后端**：HashRouter + Vite `base`，`GitHub Actions → Pages`
- 复用 Remotion 相关 skills：`remotion-*`、`motion-art-direction`、`canvas-explainer-video`

## 目录（规划）

```
harness-viz/
  README.md  README.zh.md  ROADMAP.md  SOURCES.md
  package.json  vite.config.ts  index.html
  src/
    main.tsx                 # 站点入口（HashRouter）
    App.tsx
    atoms/
      manifest.ts            # 知识点顺序
      02-next-token/         # 0.2 预测下一个字
      01-tokenization/       # 1.1 分词
      01b-bpe/               # 1.2 BPE 合并
      05-embedding/          # 1.3 词嵌入
      03-attention/          # 2.1 注意力
      06-transformer-block/  # 2.2 Transformer Block
      07-logits-sampling/    # 2.3 Logits → 采样
      08-kv-cache/           # 2.4 自回归 + KV cache
      20-train-data/         # 3.1 训练数据 x → y
      21-cross-entropy/      # 3.2 交叉熵损失
      22-backprop/           # 3.3 反向传播（micrograd）
      23-optimizers/         # 3.4 SGD → 动量 → Adam
      24-scale/              # 3.7 params × tokens × FLOPs
      25-dense-moe/          # 3.8 dense vs MoE
      26-distill-quant/      # 3.9 蒸馏 + 量化
      04-train-step/         # 3.5 训练一步 (dense)
      18-base-instruct/      # 3.6 预训练 → 微调 → 对齐
      09-prompt-template/    # 4.3 提示词与对话模板
      11-tool-use/ … 17-vibe-coding/  # 5.1–5.8 agent / harness 章
      19-reasoning/          # 6.1 推理模型 / 思考预算
    components/
      Stage.tsx              # 工作台：tab/面包屑/状态栏 + 左 Player + 右 CodePanel
      CodePanel.tsx          # 按当前帧高亮代码行
      Gallery.tsx            # 首页工作区：章节 Explorer + 预览 + 列表
    remotion/
      Root.tsx  index.ts     # 可选：registerRoot，供 CLI 导出 MP4/GIF
  .github/workflows/deploy.yml
```

## 本地开发

```bash
npm install
npm run dev      # http://localhost:5173/harness-viz/
npm run build    # 产出 dist/
npm run preview
```

布局巡检（preview 跑起来后）：

```bash
node scripts/audit-layout.mjs
# 43 知识点 × EN/ZH × 1440/1366/1024/800 × 每一步
# 检查横向溢出、桌面页滚动、分栏重叠、文字越界/重叠/截断
# 结果写到 /tmp/hv-audit/report.json，异常状态附截图
```

刷新 README 截图（preview 跑起来后）：

```bash
node scripts/screenshots.mjs   # docs/*.{en,zh}.png
```

## 重新生成首屏动图

README 首屏动图从 5.4 harness 课实时截取（确定性 seek → 逐帧 → GIF）：

```bash
npm run build
npm run preview -- --port 4173
node scripts/hero-gif.mjs   # docs/harness.{en,zh}.gif
```

可用 `GIF_FPS` / `GIF_STEP` / `GIF_WIDTH` 覆盖默认值（8 fps、每 4 个源帧采一帧、960 px 宽）。若要直接从 Remotion 渲染，需要补 `registerRoot` 入口（`src/remotion/Root.tsx`），目前尚未接线。

## 部署

Push 到 `main`，GitHub Actions 构建并发布 `dist/` 到 Pages。需在仓库 `Settings → Pages` 选择 **GitHub Actions**。

## 视觉约定

**VS Code Dark+ 工作台**：`#1e1e1e` 编辑器表面、单一 VS Code 蓝锚点、真实像素字阶（正文 14 / 标签 11–12）、tab + 面包屑 + 状态栏；不用装饰性辉光。视觉参考见 [SOURCES.md](SOURCES.md)。

## 进度

内容与分期见 [ROADMAP.md](ROADMAP.md)。

## 版本与可复现

站点与真值数据生成环境的实测依赖版本（Node/React/Remotion/Vite、Python/torch/transformers 等）见 [DEPENDENCIES.md](DEPENDENCIES.md)。两套真值数据的字段说明见 [GROUNDTRUTH.md](GROUNDTRUTH.md)。

## 许可与参考

MIT 设计参考（huashu-*）可直接复用；AGPL（guizang-*）仅作视觉参考，不复制代码/资产。灵感、许可与复用说明见 [SOURCES.md](SOURCES.md)。
