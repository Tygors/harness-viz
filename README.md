# harness-viz

[中文](README.zh.md) · **English**

**You use LLMs every day. Have you seen the loop that turns one into an agent?**

An agent fails a test, reads the error, fixes the code, and passes. This site walks that loop — and the model machinery underneath it — step by step, with the mechanism animating on the left and the matching Python highlighted on the right.

![The harness loop: task → context → proposal → permission gate → execution → trace](docs/harness.en.gif)

**Live demo →** https://tygors.github.io/harness-viz/ · Static · No backend · No API keys · English & Chinese

```bash
git clone https://github.com/tygors/harness-viz && cd harness-viz
npm install
npm run dev      # http://localhost:5173/harness-viz/
```

## What this is

A static teaching-visualization site that deploys to GitHub Pages and walks the whole **LLM → Agent** path: from token to harness. On one screen you see both:

- **Left**: how a mechanism moves (deterministic animation).
- **Right**: the real Python code behind it; the current frame highlights the matching lines.

Instead of "look at a diagram, then go find the code," every animation step is anchored to a line of code. Pause, step frame by frame, scrub the timeline, and read along.

One lesson = one page. The home console is a gallery of lessons ordered along the main storyline.

## Layout

```
┌──────────────────────────────────────────────────────────┐
│  16:9 stage                                              │
│ ┌───────────────────────────┬──────────────────────────┐ │
│ │ LEFT · visualization       │ RIGHT · code (Python)    │ │
│ │ Remotion <Player>          │  01 def encode(text):    │ │
│ │                            │  02   tokens = ...       │ │
│ │   ○───────────────●        │ ▸03   ids = vocab[t] ←   │ │
│ │   ▶ ⏸ ◀| |▶   3.2s / 8s    │  04 return ids           │ │
│ └───────────────────────────┴──────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

The home page is a dark product console (chapter rail + live preview + ⌘K search):

![home console](docs/screenshot.en.png)

- **Left**: `@remotion/player` plays the lesson's composition; play/pause/frame-step/scrub.
- **Right**: syntax highlighting + line numbers; current frame → highlighted line range (declared in `meta.ts`).
- **Step navigation**: `‹ Prev / Next ›` (and ← → keys) jumps by semantic steps. Each step can be one core line or a short block. Going back `seekTo`s the stable frame and highlights that block.
- **Bilingual routes**: `#/en` and `#/zh`; switching language keeps the current lesson and frame/step. Each Scene renders only the current language engine. The dual-engine lessons (2.1, 3.1, 3.2 and 3.6) switch Compare | EN | ZH from the top-right rail, and the code panel follows.
- **Key distinction**: the right side is the conceptual Python you would write, not this project's implementation. The animation is its visual counterpart.

## How it differs from other visualizations

- **Frame ↔ code line**: every step anchors to real Python; pause, step, seek back to a stable frame.
- **Real ground-truth numbers**: probabilities, sampling draws, and KV-cache counts come from actual runs, not placeholders. See [Ground-truth engines](#ground-truth-engines).
- **The throughline reaches the harness**: from token to agent, ending in real open-source harness source visualization—not just Transformer internals.

## Ground-truth engines

The right-panel numbers are computed, not mocked:

- **EN** — a from-scratch, char-level **nanoGPT** trained for this site.
- **ZH** — **MiniMind-768** running its official chat template.
- **3.6 base vs instruct** — behavior from a real **Qwen3.5-9B-Base / Qwen3.5-9B** pair (4bit); the code panel uses **Unsloth**, Qwen's officially recommended fine-tuning framework. Qwen's own pretraining/trainer code is not public, so the pretrain step is continued pretraining on the base checkpoint.

Both feed the attention weights, next-token probabilities, sampling draws, and KV-cache counts you see. Exact recipes and pinned versions are in [GROUNDTRUTH.md](GROUNDTRUTH.md) and [DEPENDENCIES.md](DEPENDENCIES.md).

## One throughline

> **A piece of text → one agent task.**

Start from "how text becomes tokens" and draw all the way to "an agent completes a task with a tool loop." Every lesson hangs on this line, so the site is a series by construction. See [ROADMAP.md](ROADMAP.md) (Chinese).

## Why "harness-viz": eight chapters, one question each

`harness-viz` is named after its destination. The **harness** — the loop that assembles context, asks the model for a proposal, gates permissions, executes tools, and records a trace — is where the story ends. Everything before it is the ground a harness stands on. So the site walks the whole path, one chapter answering one question:

| Ch | Question | Core lessons |
|----|----------|--------------|
| 0 | What is a model actually doing? | next-token prediction |
| 1 | How does text become numbers? | tokenization, BPE, embeddings |
| 2 | How does one token predict the next? | attention, Transformer block, sampling, KV cache |
| 3 | How is a model trained? | data, loss, backprop, optimizer, one step, pretrain→SFT→align |
| 4 | How do we talk to it and deploy it? | prompts & chat templates, context, memory |
| 5 | How do we make it do work? | tool use → workflows → agents → **harness** → MCP → skills → subagents → vibe coding |
| 6 | What else can it do? | reasoning, multimodal, diffusion |
| 7 | How is it evaluated, and where next? | benchmarks, AGI, one summary map |

Lessons are ordered by dependency, so the site doubles as a learning path. ★ lessons split animation and Python; ◇ lessons are single figures. Chapters 0–6 are complete; 7 has evaluation, the summary map, and the DeepSeek release-reading, with two optional reading lessons left — live lessons are on the site, planned ones in [ROADMAP.md](ROADMAP.md).

## Tech stack

- **React 19 + Vite + TypeScript**
- **@remotion/player** for the left animation; **Remotion** can export MP4/GIF from the same composition
- **prism-react-renderer or Shiki**: Python highlighting, line numbers, frame-synced highlight
- **Fully static, no backend**: HashRouter + Vite `base`; `GitHub Actions → Pages`
- Reuses Remotion skills: `remotion-*`, `motion-art-direction`, `canvas-explainer-video`

## Directory (planned)

```
harness-viz/
  README.md  README.zh.md  ROADMAP.md  SOURCES.md
  package.json  vite.config.ts  index.html
  src/
    main.tsx                 # entry (HashRouter)
    App.tsx
    atoms/
      manifest.ts            # lesson order
      02-next-token/         # 0.2 predict the next token
      01-tokenization/       # 1.1 tokens
      01b-bpe/               # 1.2 BPE merges
      05-embedding/          # 1.3 embeddings
      03-attention/          # 2.1 attention
      06-transformer-block/  # 2.2 transformer block
      07-logits-sampling/    # 2.3 logits → sampling
      08-kv-cache/           # 2.4 autoregressive + KV cache
      20-train-data/         # 3.1 training data x → y
      21-cross-entropy/      # 3.2 cross-entropy loss
      22-backprop/           # 3.3 backpropagation (micrograd)
      23-optimizers/         # 3.4 SGD → momentum → Adam
      24-scale/              # 3.7 params × tokens × FLOPs
      25-dense-moe/          # 3.8 dense vs MoE
      26-distill-quant/      # 3.9 distillation + quantization
      04-train-step/         # 3.5 one training step (dense)
      18-base-instruct/      # 3.6 pretrain → SFT → align
      09-prompt-template/    # 4.3 prompt & chat template
      11-tool-use/ … 17-vibe-coding/  # 5.1–5.8 agent / harness chapter
      19-reasoning/          # 6.1 reasoning models / thinking budget
    components/
      Stage.tsx              # 16:9 split: left Player + right CodePanel
      CodePanel.tsx          # highlights lines for the current frame
      Gallery.tsx            # home lesson gallery
  .github/workflows/deploy.yml
```

## Local development

```bash
npm install
npm run dev      # http://localhost:5173/harness-viz/
npm run build    # outputs dist/
npm run preview
```

Layout audit (with preview running):

```bash
node scripts/audit-layout.mjs
# 40 lessons × EN/ZH × 1440/1366/1024/800 × every step
# checks horizontal overflow, desktop page scroll, pane overlap, and text clipping
# writes /tmp/hv-audit/report.json; failures include screenshots
```

Refresh the README screenshots (preview running):

```bash
node scripts/screenshots.mjs   # docs/*.{en,zh}.png
```

## Regenerate the hero GIF

The README hero is captured from the live 5.4 harness lesson (deterministic seek → frames → GIF):

```bash
npm run build
npm run preview -- --port 4173
node scripts/hero-gif.mjs   # docs/harness.{en,zh}.gif
```

`GIF_FPS`, `GIF_STEP`, and `GIF_WIDTH` override the defaults (8 fps, 4 source frames per capture, 960 px wide). Rendering straight from Remotion would need a `registerRoot` entry (`src/remotion/Root.tsx`), which is not wired up yet.

## Deployment

Push to `main`; GitHub Actions builds and publishes `dist/` to Pages. Set **Settings → Pages → GitHub Actions**. Live at **https://tygors.github.io/harness-viz/**.

## Visual conventions

**Neo-Swiss grid + dark product window + warm paper + one electric/Klein-blue anchor**; big numbers, hairline rules, minimal text. See [SOURCES.md](SOURCES.md) (Chinese).

## Progress

Content and phases: [ROADMAP.md](ROADMAP.md) (Chinese).

## Versions & reproducibility

See [DEPENDENCIES.md](DEPENDENCIES.md) for the exact Node/React/Remotion/Vite and Python/torch/transformers versions used, and [GROUNDTRUTH.md](GROUNDTRUTH.md) for both ground-truth datasets (both Chinese).

## License & references

MIT design references (huashu-*) may be reused; AGPL projects (guizang-*) are visual reference only—no code or assets copied. See [SOURCES.md](SOURCES.md) (Chinese).
