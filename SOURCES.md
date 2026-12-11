# SOURCES · 知识点 ↔ 成熟项目映射

> 定位：**不重造引擎/图示/教学代码**。成熟项目做“灵感 / 代码锚点 / 延伸外链”，我们只做「逐知识点拆解 + 左动画右代码逐行走读 + 中英同屏 + 静态可部署」。

## 映射表

| 知识点 | 参考项目（链接） | 许可 | 复用方式 |
|---|---|---|---|
| 0.2 预测下一个字 | [Transformer Explainer](https://poloclub.github.io/transformer-explainer/) · [llm-viz](https://github.com/bbycroft/llm-viz) | MIT | 灵感 + 外链 |
| 1.1 分词 Token | [minbpe](https://github.com/karpathy/minbpe) · Transformer Explainer | MIT | 代码锚点 + 外链 |
| 1.2 BPE 合并 | [minbpe](https://github.com/karpathy/minbpe) | MIT | 代码锚点 |
| 1.3 词嵌入 | [llm-viz](https://github.com/bbycroft/llm-viz) · Transformer Explainer | MIT | 灵感 + 外链 |
| 2.1 注意力 | [nanoGPT](https://github.com/karpathy/nanoGPT)（EN 引擎）· [BertViz](https://github.com/jessevig/bertviz) · Transformer Explainer | MIT / Apache-2.0 | EN 代码锚点（char-level 从 0 训）+ 灵感/外链；中文走 MiniMind |
| 3.5 训练一步 | [nanoGPT](https://github.com/karpathy/nanoGPT) · [micrograd](https://github.com/karpathy/micrograd) · [PyTorch 教程](https://pytorch.org/tutorials/) | MIT / BSD | 代码锚点（PyTorch） |
| 4.1 开放权重 | [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) · [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) | Apache-2.0 | HF API 真实文件清单/体积；加载代码锚定 transformers |
| 4.2 API | [OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat) · [openai-python](https://github.com/openai/openai-python) | MIT / 文档 | 协议契约；响应文本复用 3.6 真跑 Qwen 输出 |
| 4.4 上下文窗口 | [Qwen3.5-9B config](https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/config.json) · [Lost in the Middle](https://arxiv.org/abs/2307.03172) | Apache-2.0 / arXiv | 真值 config + 真实 tokenizer 计数；论文作机制外链 |
| 4.5 幻觉/截止 | [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) | Apache-2.0 | 真跑 Qwen 探针 + output_scores 置信度 |
| 4.7 RAG | [Sentence Transformers](https://www.sbert.net/) | Apache-2.0 | 真实多语 embedding + 余弦检索 |
| 4.8 LoRA | [LoRA](https://arxiv.org/abs/2106.09685) · [PEFT](https://github.com/huggingface/peft) | Apache-2.0 | 真跑 Qwen3.5-0.8B LoRA，PEFT 代码锚点 |
| 5.4 Harness | [harnesswalk](https://github.com/vynci/harnesswalk) · [Langfuse](https://github.com/langfuse/langfuse) · LangGraph Studio | Apache-2.0 / Other | 概念参考 / 外链（未拷代码） |
| 6.2 多模态 / 语音 | [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) · [Qwen3-ASR-0.6B](https://huggingface.co/Qwen/Qwen3-ASR-0.6B) | Apache-2.0 | 真跑 TTS 合成 + ASR 转写；`qwen-tts` / `qwen-asr` 官方 API 代码锚点 |
| 6.3 扩散 / 文生图 | [SD 1.5](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5) · [Kolors](https://huggingface.co/docs/diffusers/main/en/api/pipelines/kolors) · [AnimateDiff-Lightning](https://huggingface.co/ByteDance/AnimateDiff-Lightning) | OpenRAIL-M / Apache-2.0 / Apache-2.0 | 真跑英文 + 中文出图与 2 秒视频；diffusers 官方 API 代码锚点 |
| 7.1 评测 / 污染 | [MMLU](https://arxiv.org/abs/2009.03300) · [AGIEval](https://arxiv.org/abs/2306.16418) · [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness) | MIT / MIT / Apache-2.0 | 真跑 12+12 题 × 5 条件；真实 bootstrap CI 与 PPL 污染探针 |
| 7.5 DeepSeek V4 | [V4-Pro model card](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro) · [config.json](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/config.json) · [inference/model.py](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/inference/model.py) | MIT | 读发布：config + safetensors 重算 Pro/Flash 参数与激活；源码锚点未拷贝代码 |

> 框架：**主线 PyTorch**（nanoGPT / micrograd / transformers / TRL / PEFT）。TensorFlow Playground 仅作“训练可视化长什么样”的范式参考，**不引入 TensorFlow、也不教 TF 代码**。

## 许可规则

- **MIT / Apache-2.0**：可复用代码与视觉，保留版权与许可声明（Apache 另需 NOTICE）。
- **AGPL**：仅视觉参考，不复制进本项目。
- **Other / NO-LICENSE**（如 Langfuse、两个 awesome list）：**只外链，不拷代码/素材**。

完整清单与说明见站内 `#/credits`。
