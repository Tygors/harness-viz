# harness-viz

[中文](README.zh.md) · **English**

**A notebook shows you the output. It doesn't show you the step.**

harness-viz is an **executable textbook for LLMs and agent harnesses**: 43 lessons, one mechanism each. The right pane is the notebook cell for the mechanism; the left pane is the same mechanism, animated step by step, with every frame anchored to a line of code.

The numbers are real — Qwen3.5, nanoGPT, micrograd, Unsloth, real tool execution. They are produced offline, committed as JSON, and baked into the build. No backend, no API keys.

![The harness loop: task → context → proposal → permission gate → execution → trace](docs/harness.en.gif)

**Live demo →** https://tygors.github.io/harness-viz/ · 43 lessons · English & Chinese · Static

> **Status:** Ch0–Ch7 are complete. Next milestone: one-click downloadable `.ipynb` for the CPU-runnable lessons, so the page and the notebook are the same artifact.

```bash
git clone https://github.com/tygors/harness-viz && cd harness-viz
npm install
npm run dev      # http://localhost:5173/harness-viz/
```

## What this is

A static teaching-visualization site that walks the whole **LLM → Agent** path: from token to harness. Every lesson is a split view:

- **Left**: the mechanism, animated deterministically.
- **Right**: the Python cell that implements it, in a notebook-style `In [n]` / `Out [n]` layout. The current step highlights the matching lines.

The point is the pairing. A notebook alone shows the result; a diagram alone hides the code. Here both are the same mechanism: pause, step frame by frame, scrub, and read the exact lines that produced what you see.

One lesson = one page. The home workspace is a gallery ordered along the main storyline.

## Layout

```
┌ title bar · tabs · breadcrumb ────────────────────────────┐
│ ┌ PREVIEW ──────────────────┬ harness.py ───────────────┐ │
│ │ Remotion <Player>         │ 01 def encode(text):      │ │
│ │                           │ 02   tokens = ...         │ │
│ │  ○──────────────●         │ 03   ids = vocab[t] ←     │ │
│ │                           │ 04 return ids             │ │
│ └───────────────────────────┴───────────────────────────┘ │
│ status bar · step 2/4 · progress · split · Python          │
└───────────────────────────────────────────────────────────┘
```

The home page is a VS Code-style workspace (chapter explorer + live preview + ⌘K search):

![home workspace](docs/screenshot.en.png)

- **Left**: `@remotion/player` plays the lesson's composition; play/pause/frame-step/scrub.
- **Right**: syntax highlighting + line numbers; current frame → highlighted line range (declared in `meta.ts`).
- **Step navigation**: `‹ Prev / Next ›` (and ← → keys) jumps by semantic steps. Each step can be one core line or a short block. Going back `seekTo`s the stable frame and highlights that block.
- **Bilingual routes**: `#/en` and `#/zh`; switching language keeps the current lesson and frame/step. Each Scene renders only the current language engine. The dual-engine lessons (2.1, 3.1, 3.2 and 3.6) switch Compare | EN | ZH from the top-right rail, and the code panel follows.
- **Key distinction**: the right side is the conceptual Python you would write, not this project's implementation. The animation is its visual counterpart.

## How it differs

- **Notebook ↔ visualization, not one or the other.** Notebooks show outputs with no step-through; explainers show a model but cannot be run. Here the cell and the animation are the same mechanism, and every step maps to code.
- **Real numbers, baked in.** Probabilities, sampling draws, attention weights, KV-cache counts, tool observations, and evaluation scores come from actual runs. The JSON is committed, so the page cannot drift from the data. See [Ground-truth engines](#ground-truth-engines).
- **The throughline reaches the harness.** From token to agent: tool calls, ReAct, context windows, MCP, skills, subagents — not just Transformer internals.
- **Bilingual by construction.** Every lesson, label, and example follows `#/en` or `#/zh`.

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

Lessons are ordered by dependency, so the site doubles as a learning path. ★ lessons split animation and Python; ◇ lessons are single figures. Chapters 0–7 are complete. Phase G in [ROADMAP.md](ROADMAP.md) is an appendix of open harnesses and model assets — it is not a numbered chapter on the site.

## Tech stack

- **React 19 + Vite + TypeScript**
- **@remotion/player** for the left animation; **Remotion** can export MP4/GIF from the same composition
- **prism-react-renderer**: Python highlighting, line numbers, frame-synced highlight
- **Fully static, no backend**: HashRouter + Vite `base`; `GitHub Actions → Pages`
- Reuses Remotion skills: `remotion-*`, `motion-art-direction`, `canvas-explainer-video`

## Directory

```
harness-viz/
  src/
    atoms/                 # 43 lessons, one folder per lesson
      manifest.ts          # lesson order + metadata
      02-next-token/       # 0.2 predict the next token
      01-tokenization/     # 1.1 tokens
      03-attention/        # 2.1 attention
      21-cross-entropy/    # 3.2 cross-entropy loss
      22-backprop/         # 3.3 backprop (micrograd)
      10-harness/          # 5.4 the harness loop
      …                    # full list: src/atoms/manifest.ts
    components/
      Stage.tsx            # workbench shell: left Player + right panel
      CodePanel.tsx        # frame → line highlight, In/Out
      Gallery.tsx          # home workspace
    data/                  # baked ground truth from real runs
    scene/                 # shared theme, SceneFrame, primitives
  scripts/                 # layout audit, screenshots, hero GIF, merge tools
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
# 43 lessons × EN/ZH × 1440/1366/1180/1024/800 × every step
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

**VS Code Dark+ workbench**: `#1e1e1e` editor surface, one VS Code blue anchor, real-pixel type scale (body 14 / label 11–12), tab + breadcrumb + status-bar chrome, and no decorative glow. See [SOURCES.md](SOURCES.md) (Chinese).

## Progress

43 lessons live (Ch0–Ch7). Phases and the Phase G appendix: [ROADMAP.md](ROADMAP.md) (Chinese).

## Versions & reproducibility

See [DEPENDENCIES.md](DEPENDENCIES.md) for the exact Node/React/Remotion/Vite and Python/torch/transformers versions used, and [GROUNDTRUTH.md](GROUNDTRUTH.md) for both ground-truth datasets (both Chinese).

## License & references

This project is [MIT licensed](LICENSE). MIT design references (huashu-*) may be reused; AGPL projects (guizang-*) are visual reference only—no code or assets copied. See [SOURCES.md](SOURCES.md) (Chinese).
