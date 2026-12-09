# harness-viz

[中文](README.zh.md) · **English**

> **Animation on the left, code on the right, line by line.** Interactive 16:9 walkthroughs that make the core mechanics of LLMs and agent harnesses something you can play, step through frame by frame, and read as a sequence.

**Live demo →** https://tygors.github.io/harness-viz/ · Static · No backend · No API keys · English & Chinese

![Animation on the left, code on the right, line-synced](docs/stage.en.png)

## What this is

A static teaching-visualization site that deploys to GitHub Pages. On one screen you see both:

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
- **Bilingual routes**: `#/en` and `#/zh`; switching language keeps the current lesson and frame/step. Each Scene renders only the current language engine. The dual-engine lesson (2.1) can switch Compare | EN | ZH, and the code panel follows.
- **Key distinction**: the right side is the conceptual Python you would write, not this project's implementation. The animation is its visual counterpart.

## How it differs from other visualizations

- **Frame ↔ code line**: every step anchors to real Python; pause, step, seek back to a stable frame.
- **Dual ground-truth engines**: EN is a from-scratch char-level nanoGPT; ZH is MiniMind-768 + the official chat template. Probabilities, sampling, and KV cache numbers are computed, not placeholders.
- **The throughline reaches the harness**: from token to agent, ending in real open-source harness source visualization—not just Transformer internals.

## One throughline

> **A piece of text → one agent task.**

Start from "how text becomes tokens" and draw all the way to "an agent completes a task with a tool loop." Every lesson hangs on this line, so the site is a series by construction. See [ROADMAP.md](ROADMAP.md) (Chinese).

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
      02-next-token/ ...     # 0.2 predict the next token
      01-tokenization/ ...   # 1.1 tokens
      01b-bpe/ ...           # 1.2 BPE merges
      05-embedding/ ...      # 1.3 embeddings
      03-attention/ ...      # 2.1 attention
      06-transformer-block/  # 2.2 transformer block
      07-logits-sampling/    # 2.3 logits → sampling
      08-kv-cache/           # 2.4 autoregressive + KV cache
      04-train-step/ ...     # 3.5 one training step (dense)
      09-prompt-template/    # 4.3 prompt & chat template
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
# 12 lessons × EN/ZH × 1440/1366/1024/800 × every step
# checks horizontal overflow, desktop page scroll, pane overlap, and text clipping
# writes /tmp/hv-audit/report.json; failures include screenshots
```

Refresh the README screenshots (preview running):

```bash
node scripts/screenshots.mjs   # docs/*.{en,zh}.png
```

## Export video / GIF (optional)

The left animation is a Remotion composition, so it renders directly:

```bash
npx remotion render Tokenization out/tokenization.mp4
ffmpeg -i out/tokenization.mp4 -vf "fps=15,scale=960:-1" out/tokenization.gif
```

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
