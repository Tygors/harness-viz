# ROADMAP · harness-viz

> 从 0 学 LLM 与 Agent Harness 的可视化路线：**一章回答一个问题，一个知识点讲清一个机制**。

## 0. 总原则

- **代码拆解是第一性**：一个知识点 = 一段可逐行走读的代码 = 一个分屏页（★）。动画是代码的视觉索引，不是替代品；只做流程动画，这个项目就没有存在必要。
- 真值优先官方模型与官方仓库；私人实验记录（冒烟 / 小规模）只作参考，不进真值。
- 每个原子默认 ★：左动画 + 右 Python 逐行走读。代码可以是复杂、真实、多行的实现，不为好画而压成 3–5 行玩具。
- **◇ 仅限确实没有可执行代码的概念/关系**，且必须在 ROADMAP 列名说明（候选例外：0.1 概念关系、7.2 AGI；其余表内 ◇ 待重估）；不得用 ◇ 逃避代码拆解。
- **◆ 组合**是海报/总览。
- **存量 ◇ 改造**：5.2 / 5.8 / 3.6 已完成（代码分屏）；仍保留 0.1 / 7.4 / 7.5 等确无代码的概念图。
- 每个知识点尽量满足：有 input→transform→output、有可画的状态变化、≤15 秒、锚定真实代码。
- **双语同屏**：EN + 中文两组例子默认并排；双引擎知识点（2.1 / 3.1 / 3.2 / 3.6）用「对照 | EN | 中」切换，默认跟随当前语言。
- 动画确定性：只用 `useCurrentFrame`，无随机，拖帧可复现。
- 复用轮子：Remotion(+`@remotion/player`)、本机 `remotion-*` skills；训练侧 nanoGPT/micrograd/torch。
- **编号 = 章.节**，定稿后不再改号。

## 1. 从 0 的八章路线（依赖顺序）

### Ch0 · 模型到底在干什么？
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 0.1 | AI / ML / DL / 生成式 AI 关系 | ◇ | **已有** |
| 0.2 | 大模型 = 预测下一个字 | ★ | **已有** |

**0.1 已落地**：嵌套集合 AI ⊃ ML ⊃ DL ⊃ 生成式 AI ⊃ LLM，每层给定义 / 例子 / 站内对应知识点；判别式与生成式在 DL 下分叉；右侧单列 harness（模型 ≠ 产品）。◇ figure，无代码。

### Ch1 · 文字怎么变成模型能算的数？
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 1.1 | 分词 Token | ★ | **已有** |
| 1.2 | BPE 词表怎么学出来 | ★ | **已有** |
| 1.3 | 词嵌入 Embedding | ★ | **已有** |
| 1.4 | 位置编码 · learned wpe vs RoPE | ★ | **已有 · 真跑配置** |

**1.4 已落地（◇→★）**：左侧先用 3×3 分数矩阵证明注意力对顺序不敏感；再对照 nanoGPT 学习式 `wpe[48,128]` 与 **Qwen3.5-9B RoPE**。右侧真实 Qwen 配置：`head_dim 256`、`partial_rotary_factor 0.25` → 旋转 64 / 256 维、`rope_theta 1e7`、`max_position_embeddings 262,144`、`mrope_section [11,11,10]`（纯文本三轴同位置退化）；另标 MiniMind 96 维 / `1e6`。底部频率表由真实配置复算：最快一对在 262K 内绕 41,722 圈，最慢一对 `cos≈0.999`；Qwen3.5 的 RoPE 用在 8 层 full attention（另 24 层是线性注意力）。真值 `src/data/position.json`（HF config + MiniMind 代码默认，无需 kernel）。

### Ch2 · 一个 token 怎么算出下一个？
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 2.1 | 注意力 Attention | ★ | **已有 · 双引擎**（EN nanoGPT / 中 MiniMind） |
| 2.2 | Transformer Block（多头+残差+LN+FFN） | ★ | **已有** |
| 2.3 | Logits → Softmax → 采样 | ★ | **已有** |
| 2.4 | 自回归 + 流式 + KV cache | ★ | **已有** |

### Ch3 · 模型怎么被训练出来？（dense）
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 3.1 | 训练数据：x 与右移一位的 y | ★ | **已有** |
| 3.2 | 交叉熵损失 | ★ | **已有** |
| 3.3 | 反向传播 / 梯度（micrograd） | ★ | **已有 · 真跑** |
| 3.4 | 优化器 SGD → Adam | ★ | **已有 · 真跑** |
| 3.5 | 训练一步（循环） | ★ | **已有** |
| 3.6 | Base vs Instruct / Chat 模型 | ★ | **已有 · 真跑** |
| 3.7 | 规模与算力（params×tokens×FLOPs） | ★ | **已有** |
| 3.8 | dense vs MoE | ★ | **已有** |
| 3.9 | 蒸馏 / 量化 | ★ | **已有** |

**3.1 已落地**：x = `ids[:-1]`、y = `ids[1:]`；nanoGPT 的 `get_batch` 真代码；EN 字符级 / 中文词-子词 token 双语切换。

**3.2 已落地**：`F.cross_entropy` 真代码 + 手写 softmax/gather/−log 对照；EN/ZH 双引擎真值（nanoGPT `m` p=0.9998 / CE 0.0002；MiniMind `我` p=0.1913 / CE 1.6539），均匀基线 ln V、perplexity，以及真实 batch loss 曲线（3.43→0.08 / 4.90→3.38）。

**3.3 已落地**：micrograd（commit `7bc720e`）`Value` / `__mul__` / `__add__` / `backward` 真代码逐行走读；计算图 `L=(a·b+c)·f` 前向 → 局部导数 → 反向链式累加 → 中心差分校验 + SGD 一步。真值：`a,b,c,f` grad `6,−4,−2,4`，差分一致，`L −8 → −11.6`。

**3.4 已落地**：`torch.optim` 真代码 + 手写 SGD / momentum / Adam 更新逐行走读；左栏同一初始化（two-moons MLP 2-64-64-2）三条真实 eval loss 曲线 + 参数 `layers.0.weight[0,0]` 的真实状态。真值：SGD (`lr .1`) 90% @95、momentum (`μ .9, lr .05`) @50、Adam (`lr .01`) @45；Adam t=1 偏差修正后 `Δp≈−lr`。实践衔接 Unsloth 默认 `adamw_8bit`（4B/参数）。

**3.9 已落地**：蒸馏用 digits 小 MLP 演示机制（teacher 26,122 参数 98.0% → student 1,210 参数 / 400 标签：hard 94.2%、T=4/α=0.3 软目标 96.9%）；量化升级为**整模型** Qwen3.5-0.8B-Base PTQ：4K token 上 bf16 PPL 14.38、int8 g128 14.38、int4 g64 17.17（+19.4%）、int4 g128 17.68（+23.0%）、int4 per-tensor 3.5e6。只量化 LM Linear（497.6M/853.0M=58.3%），整模 1.71→0.98 GB（1.75×，不是 4×）；int4 分组生成仍连贯。真值 `src/data/distill-quant.json`（kernel `tygors/harness-viz-distill-quant`、`tygors/harness-viz-full-quant-0-8b`）。全量 Qwen 2B→0.8B LoRA KD 做过尝试但未赢 hard（19.17 vs KD 22.09/24.11），不放进页面，记录待换更大 teacher 再试。

**3.8 已落地**：同家族真实对照 **Qwen3.5-9B（dense）↔ Qwen3.5-35B-A3B / 122B-A10B / 397B-A17B（MoE）**。逐模块读 `config.json` + safetensors 头：35B-A3B 存 256 专家/层共 32.21B（全模型 89.6%），router 每 token 选 top-8（3.125%）+ shared expert，text token 只激活 3.46B（9.6%）；122B 激活 9.77B、397B 激活 17.35B，与官方 A10B/A17B 吻合。左侧 dense FFN vs MoE router/expert 网格；中间存储≠计算（71.9 GB vs 每 token 20.7 GFLOP，dense 9B 为 19.3 GB / 53.7 GFLOP）；底部 5 模型激活比例阶梯。

**3.7 已落地（◇→★）**：用真实 **Qwen3.5-9B** `config.json` + HF safetensors 总参数 `9,653,104,368` 逐行计算：参数拆解（embedding 1.02B / MLP 4.83B / full-attn 8 层 0.34B / 线性层+视觉 3.47B）、训练算力 `6ND = 5.79e22` FLOPs（1T tokens，H100 40% MFU ≈ 4.07 万 GPU·小时）、显存（4bit 4.8GB / bf16 19.3GB / AdamW 154GB）、KV cache（8 层 full-attn → 32 KiB/token，256K = 8 GiB；全 32 层则 32 GiB）。

**3.6 已落地**：行为层用真实 Qwen3.5-9B-Base / Qwen3.5-9B（4bit）同一题对跑；base 强制写满 48 token 不停，chat 走模板答完停在 EOS。机制层用 Unsloth（Qwen 官方推荐的训练框架）的真实 SFT / DPO / 继续预训练代码逐行走读；4 步分屏。Qwen 原始 pretrain/trainer 未公开，预训练段明确标为 base + 继续预训练。

### Ch4 · 怎么跟它沟通、让它记住、怎么落地？
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 4.1 | 开源 / 开放权重 / 本地部署 | ★ | **已有** |
| 4.2 | API / API Key / 中转站 | ★ | **已有** |
| 4.3 | 提示词 / 对话模板（system / user / assistant） | ★ | **已有** |
| 4.4 | 上下文窗口边界（截断 / 滑动 / 压缩 / 遗忘） | ★ | **已有** |
| 4.5 | 幻觉 / 知识截止 | ★ | **已有** |
| 4.6 | 记忆 | ★ | **已有** |
| 4.7 | RAG / 知识库 / 向量数据库 | ★ | **已有** |
| 4.8 | 微调 / LoRA | ★ | **已有** |

**4.4 已落地**：用真实 **Qwen3.5-9B tokenizer** 数一段确定性的双语代理会话：窗口 262,144 token；固定开销 system 72 + tools 315 + memory 194 + question 22，回答预留 8,192；每轮工具日志约 2.0K token，append-only 到第 127 轮溢出，220 轮时 449,867 token（1.72×）。三种越界处理按真实 token 计：硬截断保留 126 轮、第 3 轮事实丢失；+74 token 摘要保住事实；检索保留 13 轮 / 34,981 token（13.3%），needle 排名第 1。KV 账单 32 KiB/token：256K=8 GiB，检索降到 1.07 GiB。真值 `src/data/context-window.json`（kernel `tygors/harness-viz-context-window`）。

**Ch4 已落地（2026-12-11）**：4.1 用 HF 真实文件清单（9B 16 文件 / 4 分片 / 19.31 GB / Apache-2.0）讲下载、加载与本地服务；4.2 用 3.6 真跑回答做响应体，讲 Chat Completions 契约、SSE、401/429/5xx 与退避；4.5 用真实 Qwen3.5-9B 探针（已知 2/2、roleplay 伪造 64 token @ mean 0.72/0.76、2027 未来拒答）讲幻觉与截止；4.6 用真实 tokenizer 算记忆（重放 19,660 → 检索 3,994，省 79.7%）；4.7 用真实多语 embedding 做 RAG（384d，余弦 top-3，跨语言命中）；4.8 用真实 Qwen3.5-0.8B-Base LoRA（0.72% 可训练，loss 1.67→0.17，adapter 21.7 MB）。真值见 `src/data/{open-weights,api,hallucination,memory,rag,lora}.json`。

### Ch5 · 怎么让它替你干活？（agent / harness）
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 5.1 | 工具调用 | ★ | **已有** |
| 5.2 | 工作流 vs Agent | ★ | **已有** |
| 5.3 | Agent / ReAct | ★ | **已有** |
| 5.4 | **Harness** | ★★ | **已有 · 主线** |
| 5.5 | MCP | ★ | **已有** |
| 5.6 | Skill / 插件 | ★ | **已有** |
| 5.7 | 子代理 / 多智能体 / A2A / 上下文工程 | ★ | **已有** |
| 5.8 | Vibe Coding | ★ | **已有** |

**Ch5 分层（视觉标签）**：机制（5.1 工具调用 / 5.2 工作流 vs Agent）→ 架构（5.3 ReAct / 5.4 **Harness**）→ 生态（5.5 MCP / 5.6 Skill / 5.7 子代理）→ 用法（5.8 Vibe Coding）。5.4 是架构层的终点，也是全站主线。

**5.2 已落地（◇→★）**：保留 WORKFLOW vs AGENT 双卡 + 控制流谱；右栏 29 行真实概念 Python —— 同一 `model` / `tools`，workflow 用 `if/elif` 把路径写死，agent 用 `for step in range(budget)` + `tool_use` / `tool_result` 循环；最后落到「先工作流，开放任务才升级 Agent + 5.4 护栏」。4 步高亮，中英代码注释。

**5.8 已落地（◇→★）**：保留 CLASSIC vs VIBE 双卡与验证强度谱；右栏 25 行 coding harness —— `tools = [read_file, write_file, run_tests]`，`coding_loop` 里模型提案 → `policy.allow` 沙箱 / 路径检查 → 宿主执行 → `tool_result` 回写；循环结束后 `run_tests`、`git.diff`、关键路径人工 review，测试通过才 `git.commit`。4 步高亮，中英代码注释。

**5.4 补充**：trace 要显式命名 **verify / feedback loop**，而不只是「调了工具」——工具执行后评估结果、把错误翻译成模型能懂的信号、失败后自纠错。现有真实 trace 已有素材（`0 passed, 5 failed` → 自纠错 → `5 passed`）。

### Ch6 · 它还能做什么？
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 6.1 | 推理模型 / 思维链 / 思考强度 | ★ | **已有 · 真跑** |
| 6.2 | 多模态 / 语音识别 / 语音合成 | ★ | **已有 · 真跑** |
| 6.3 | 扩散 / 文生图 / 图生视频 / 数字人 | ★ | **已有 · 真跑** |

**6.1 已落地：普通 LLM vs 推理模型（Qwen3.5-9B 真跑）**
- 同一 prompt 双车道：thinking off 一次前向直接答；thinking on 先写完整 CoT（真实思考片段），再给答案。
- 对比 token 数、延迟与正确率；真实预算 96 / 512 / 1024：前两档截断在思考中途、没有答案，1024 才答出。
- 中文样例：直答 `17556`（错）vs thinking `172989`（对）；英文同题：直答 `17544`（错）vs thinking `778` think tok / `92.9s`（对）。
- 结论：推理模型不是魔法，是把推理期算力花在「想」上；**`enable_thinking` 与 `max_new_tokens` 是 harness 可调的预算开关**。

**6.2 已落地：多模态 / 语音（Qwen3-TTS + Qwen3-ASR 真跑）**
- 统一入口：audio → 128-bin log-mel（30 s / 3000 帧）→ 18 层 encoder → 1500 positions；image → patches；text → tokens；最后进同一个 decoder。
- TTS：`Qwen3-TTS-12Hz-0.6B-CustomVoice`（Apache-2.0），Vivian 中文 6.00 s → 72 tokens，Aiden 英文 5.04 s → 60 tokens，24 kHz 波形；T4 fp32 下 RTF 3.2 / 2.2。
- ASR：`Qwen3-ASR-0.6B`（Apache-2.0），真人 LibriSpeech 10.435 s → 1500 pos → 36 text tok（3.52 s）；把合成中文喂回去，6.00 s → 1500 pos → 17 tok（1.04 s，转写基本一致）。
- 结论：短音频也按 30 s 窗口补齐计费（固定 1500 位置），转写后只剩几十个文本 token（约 42× 便宜）；语音 harness 要么先转写只用文本，要么流式分段控制预算。

**6.3 已落地：扩散 / 文生图 / 视频（SD 1.5 + Kolors + AnimateDiff 真跑）**
- 英文 `stable-diffusion-v1-5`（OpenRAIL-M）：512²、DDIM 30 步，T4 真跑 11.13 s；latent 4×64×64（比像素少 48×）；CLIP 文本编码器 77 位置 × 768 维，prompt 真实 16 token；CFG 1.0 对照 2.99 s。
- 中文 `Kwai-Kolors/Kolors-diffusers`（Apache-2.0）：ChatGLM3-6B 原生中文分词，条件 256 位置 × 4096 维；UNet 2.58B，768²、DPMSolver++ (Karras) 25 步；T4 开 model CPU offload 真跑 86.18 s。
- 前向加噪用调度器真实 `alphas_cumprod`（ᾱ₂₅₀=0.674、ᾱ₅₀₀=0.276、ᾱ₉₉₉=0.0047）；里程碑 5/10/15/20/25 均由生成途中真实 latent 解码。
- 视频 `ByteDance/AnimateDiff-Lightning` 4-step + `guoyww/animatediff-motion-adapter-v1-5-2`（epiCRealism 基座）：16 帧 × 512²，8 fps → 真实 2.0 s 片段，T4 9.04 s；帧序列入库、页面按真实帧率播放。
- 结论：扩散 = 学去噪；采样器只决定怎么走，步数与分辨率直接换成 UNet 前向成本；视频多一条时间轴，数字人只换条件（音频 + 动作）。真值 `src/data/diffusion.json`（kernel `tygors/harness-viz-diffusion`）。

### Ch7 · 怎么评价、走向哪？
| 编号 | 知识点 | 形 | 状态 |
|---|---|---|---|
| 7.1 | 基准测试 / 跑分 / SOTA / 数据污染 | ★ | **已有 · 真跑** |
| 7.2 | AGI / ASI / 具身智能 / 世界模型 | ◇ | **已有 · 延伸阅读** |
| 7.3 | 记新词的方法 | ◇ | **已有 · 延伸阅读** |
| 7.4 | 总结：一张图串起来 | ◆ | **已有 · 全站收尾主页** |
| 7.5 | 读 DeepSeek 更新日志 → Phase G 真实源码 | ◆ | **已有** |

**7.1 已落地：评测 / 噪声 / 数据污染（Qwen3.5-9B 4bit 真跑）**
- 固定测试集：EN 用 MMLU `high_school_mathematics`（MIT）12 题，ZH 用 AGIEval `gaokao-mathqa`（MIT）12 题；chat template 关闭思考，只回一个字母，按首个 A–D 解析。
- 真实分数：EN 贪心 `7/12 = 58.3%`（bootstrap 95% CI `33.3–83.3%`），采样 3 seeds `6/12 · 7/12 · 5/12`，4-shot `7/12`；ZH 贪心 `6/12 = 50%`（CI `25–75%`），采样 `4/12 · 6/12 · 7/12`，4-shot `8/12 = 66.7%`。同一批题在 5 种条件下 EN 7 题、ZH 5 题翻面。
- 污染探针：Qwen3.5-0.8B-Base（fp32，不量化）对「题干 + 选项 + 答案」原文 vs 选项乱序（perm `[2,0,3,1]`）的 token PPL。EN `4.229 vs 4.300`（ratio `0.9834`）、ZH `3.111 vs 3.157`（ratio `0.9854`）——原题更低，属弱记忆信号；PPL 只是代理，金标准是训练语料 n-gram 重叠。
- 结论：**SOTA 是条件句** = 分数 ± CI + prompt/解析 + 采样次数 + 污染检查；生产版是 `lm-evaluation-harness`。真值 `src/data/eval.json`（kernel `tygors/harness-viz-eval`）。

**7.2 已落地：AGI / 具身 / 世界模型（◇ 延伸阅读，4 步）**
- 能力地图：任务广度 × 自主性 / 时间跨度；ANI / AGI / ASI 作为谱上的标签，明确「位置是示意，不是测量值」。
- 具身智能：world → sensors → policy π(a|s) → actuators → world 的闭环；sim2real、延迟、安全在环里。
- 世界模型：`p(sₜ₊₁|sₜ,aₜ)` → 想象 rollout → 规划 / 行动；与 6.3 扩散、2.4 自回归相邻，但不是可用性证明。
- 证据清单：新任务不重训、长时程自主、跨领域迁移、安全 / 可验证；benchmark 是代理（ARC-AGI / OSWorld / 具身仿真），读分数按 7.1 的条件，时间表不当事实。

**7.3 已落地：记新词的方法（◇ 延伸阅读，4 步）**
- 五格术语卡：定义 → 机制 → 位置 → 一个真实例子 → 失败模式；用自己的话写，写不出来就是还没懂。
- 示范 MoE（3.8）：router top-8 / 256 + shared；Qwen3.5-35B-A3B 存 32.21B 专家、激活 3.45B/token；失败：负载不均、路由坍塌、存储 ≠ 计算。
- 示范 RoPE（1.4）：旋转 64/256 维、θ 1e7、262K 位置；失败：长度外推、部分旋转。
- 维护：读主源 → 自己的话 → 教回去 → 间隔复习 → 定义漂移时更新；右侧小栈图把术语放回 MODEL / TRAIN / SERVE / HARNESS / WORLD。

**7.4 已落地：一张图串起 37 课（◆ 总图，README 首屏同款叙事）**
- 五列地图：MODEL（Ch0–2）→ TRAIN（Ch3）→ SERVE（Ch4）→ HARNESS（Ch5）→ WORLD（Ch6–7），4 步分别聚焦一个栈层。
- 每个节点上的数字都来自对应课的真值：`m` 99.98%、loss 0.0837、9.65B 参数、3.46B MoE 激活、int4 PPL 17.17、19.31 GB 权重、262,144 上下文、−79.7% 记忆、384d RAG、0.72% LoRA、0 → 5 passed、172989 ✓、72 tok / 42×、30 UNet、7/12 ± CI。
- 纯组合页：无新 kernel、无新真值文件；数据直接 import 既有 `src/data/*`。`layout:'figure'`（无代码栏），4 步走读，posterFrame 285。

**7.5 已落地：读 DeepSeek V4 发布（Pro / Flash 一起读，◆）**
- 同一份模型卡 → 两条尺寸：V4-Pro 1.6T / 49B 激活、V4-Flash 284B / 13B，两者 1M 上下文、FP4 专家 + FP8；以 V3.2（671B / 37B / 128K）为上一代参照。
- 用 config 重算：Pro 61 层 × 385 专家 × 3 × 7168 × 3072 = 1.551T 专家，加 attention 18.3B、embedding 1.85B、MTP 25.7B = 1.597T；不含 MTP 的 1.572T 对上卡片「1.6T」，HF 元数据 1.599T。Flash 43 层 × 257 专家 → 283.8B（卡片 284B）/ HF 290.9B；激活 48.4B / 13.2B 对上 49B / 13B。专家占参数 97.0% / 95.6%。
- 源码锚点（`inference/model.py`）：Attention L436（MLA）、Compressor L279（CSA）、Indexer L380（top-k）、Gate L546（前 3 层 hash 路由）、MoE L609（top-6 + shared，FP4）、Block L647（mHC）、MTPBlock L738；对应本站 2.1/2.2/2.4/3.8/3.9。
- 断言分账：4 条 verified（规模 / 精度 / mHC / 推理模式）、1 条源码可查（混合注意力，27% FLOPs・10% KV 为厂商自报）、3 条仅声明（Muon / 32T tokens / GRPO 蒸馏，训练代码未发布）。benchmark 保留 shots（MMLU 5-shot、GSM8K 8-shot、LongBench-V2 1-shot）→ 接 7.1 的条件句；Phase G 回放真实开源 harness 会话。真值 `src/data/deepseek.json`（HF config / safetensors / model.py，无新 kernel）。

**Ch7 收缩**：7.4 做成「一张图 + 评估视角」的收尾主页；7.1 作为其中一节（基准 / 污染 / agent trajectory eval），7.2 / 7.3 降级为延伸阅读。不拆成多课。

## Phase G · 开源 harness 与模型资产（真实源码 / 真实文件）

> 主线收尾后，用真实项目对照「同一套 harness 职责的不同实现」，以及模型仓库里那些常被忽略的配套文件。

- **G.1 harness 横评**：LangChain / LangGraph、DeepSeek Harness、OpenAI Agents SDK、AutoGen / CrewAI 等。统一按五职责对比——context assembly / proposal / policy / execute / trace——再看抽象层级与泄漏点，不做功能清单。
- **G.2 模型随附文件**：`config.json`、`generation_config.json`、`tokenizer.json`、`tokenizer_config.json`（`chat_template`）、`special_tokens_map.json`、权重 index。用 Qwen / DeepSeek 真实文件逐字段讲「默认值从哪来」。
- **G.3 tokenizer + 模板真跑**：DeepSeek 模型太大，但 tokenizer 与 chat template 只有几 MB，CPU 可跑。同一段中英文本在 Qwen / DeepSeek / MiniMind 下的切分与模板渲染对比（真实 vocab、真实 token 数）。
- **G.4 国模资产对比**：Qwen / DeepSeek / GLM / MiniMax 等，比较 tokenizer、上下文长度、chat template、开源协议与部署形态——不比跑分，比「模型配套资产」。
- **G.5 安全边界**：提示注入、工具结果的信任边界、沙箱与权限（与 5.4 policy gate 呼应）。

## 2. 与来源大纲的映射（内容不丢）

用户提供的 29 条大纲全部有落点，只是按依赖重新分组：

- **训练**（大纲 1.4、1.6 的 MoE/蒸馏/量化）从"是什么"里抽出，独立成 **Ch3**，并拆成数据/损失/反传/优化器/循环/预训练vs微调/算力/dense-vs-MoE/蒸馏量化。
- **微调 / LoRA**（大纲 3.5）并入 **Ch4**（使用与适配）。
- **推理模型 / 多模态 / 扩散**（大纲 2.1–2.3）挪到 **Ch6**（能力），避免打断"模型→训练→使用"的主干。
- **agent 全家桶**（大纲 4.x）保持 **Ch5**，是整条主线的目的地。
- 其余（提示词/上下文/记忆/RAG/API/开源/评估/AGI/总结/读日志）按就近原则归入 Ch4 / Ch7。

## 3. 训练框架路线（numpy vs torch）

| 路线 | 代表 | 优势 | 代价 | 在可视化里的角色 |
|---|---|---|---|---|
| 手搓 numpy | micrograd / 从零 GPT | 看清每个矩阵与梯度 | 慢、易错 | 只做"单神经元反传"教学镜头 |
| 框架 torch | torch / transformers | 真实、快、生态全 | 细节被抽象 | 训练章节的真实基线 |
| 教学中间态 | **nanoGPT / minGPT** | 完整 GPT 流程、代码极简 | 需 GPU/时间 | 当轮子，直接可视化其 step |

**结论**：不为可视化造训练框架。学习用 `nanoGPT + micrograd`，真实调用 `torch`；后期可扩展 `litgpt`、`TRL`、`PEFT/LoRA`、`unsloth`。

## 4. 知识点 → 工程落地

- 一个知识点 = `src/atoms/<slug>/{meta.ts, Scene.tsx}`。
  - `meta.ts`：`{ slug, num, title, subtitle, durationInFrames, fps, code, steps, tags? }`。
  - `steps: [{ from, at, lines, note }]`：`from` 高亮生效帧、`at` 点击 seek 到的稳定帧、`lines` 高亮行、`note` 一句话。
  - `Scene.tsx`：Remotion 组件，全部由 `useCurrentFrame` 驱动；双语两组例子同屏。
- `src/atoms/manifest.ts` 按章排序 → 生成 Gallery 与路由。
- `Stage.tsx`：左 `Player` + 右代码 + **最右竖排按钮** + 底部走读条；`ResizeObserver` 让构图跟随面板；窄屏「动画→按钮→走读条→代码」。
- `layout: 'split' | 'figure'`：默认 `split`（★，左动画 + 右 Python）；`figure`（◇）仅用于确实无代码可讲的概念课，例外需在 ROADMAP 列名。
- 导出：`node scripts/hero-gif.mjs` → README GIF；直接 `remotion render` 需先补 `registerRoot`（未接线）。

## 5. 里程碑

- [x] M0 文档（README / ROADMAP / HANDOFF）
- [x] M1 脚手架 + 左右分屏 + 步骤走读 + Pages workflow
- [x] M2 已有 5 个知识点：0.2 预测下一个字 / 1.1 分词 / 1.2 BPE / 2.1 注意力 / 3.5 训练一步
- [x] M3 1.3 词嵌入
- [x] M4 Ch2 补齐：2.2 Block、2.3 采样、2.4 KV cache **已有**
- [x] M5 Ch3 补齐：3.1–3.9 全部完成
- [x] M6 Ch4–Ch5（**Ch4 4.1–4.8 + Ch5 5.1–5.8 已完成**）
- [x] M7 4.4 上下文窗口边界（harness 的入口）
- [ ] M8 Ch5 分层标签 + 5.4 显式命名 verify / feedback loop
- [x] M9 Ch7 收成一页（7.4 总结地图 + 7.1 评估视角）
- [x] M10 Ch6 6.2 多模态 / 语音（Qwen3-TTS + Qwen3-ASR 真跑，★）
- [x] M11 Ch6 6.3 扩散 / 文生图（SD 1.5 + Kolors + AnimateDiff-Lightning 真跑，★）
- [x] M12 Ch7 7.5 读 DeepSeek V4 发布（Pro/Flash 参数重算 + 源码锚点，◆）
- [ ] Phase G 开源 harness / 模型资产（G.1–G.5，真实文件真跑）
- [ ] Backlog：持久化 / 断点续跑、agent trajectory eval、成本 / 延迟路由、提示注入与信任边界
- [x] 存量 ◇ 改造：5.2 / 5.8 / 3.6 → 代码分屏（★）全部完成
