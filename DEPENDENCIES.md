# DEPENDENCIES · tested versions

Last verified: 2026-12-09.

## Site (local build / GitHub Pages)

Tested on macOS (Darwin 24.5.0) with Chrome headless (CDP).

- Node **v26.3.0**
- npm **11.16.0**
- Exact package versions are pinned by `package-lock.json`; `package.json` uses carets.

| Package | Version |
|---|---|
| react | 19.3.1 |
| react-dom | 19.3.1 |
| react-router-dom | 7.18.7 |
| remotion | 4.0.549 |
| @remotion/player | 4.0.549 |
| prism-react-renderer | 2.4.1 |
| vite | 6.4.6 |
| typescript | 5.9.3 |
| @vitejs/plugin-react | 4.7.0 |

Build: `npm run build` (`tsc --noEmit && vite build`), tested green with these versions.

## Ground-truth generation environment

Probed on 2026-12-09 with a private GPU worker:

| Component | Version |
|---|---|
| Python | 3.13.16 |
| torch | 2.11.0+cu130 |
| CUDA | 13.0 |
| GPU | Tesla T4 |
| transformers | 5.20.2 |
| tokenizers | 0.23.3 |
| huggingface_hub | 1.33.0 |
| safetensors | 0.8.0 |
| accelerate | 1.15.0 |
| numpy | 2.1.3 |
| pandas | 2.3.3 |

CPU fallback: Python 3.13 + torch CPU is sufficient for the 768-dim MiniMind
forward pass and the 64M/1500-step nanoGPT training run (data kernels fall back
to CPU when no accelerator is assigned).

## Model assets

- **MiniMind ZH engine**: HF dataset `Tygors/minimind-archive-2026-11`
  (`model/`, `out/pretrain_768.pth`, `out/full_sft_768.pth`; tokenizer from
  `model/`). Model files live in the worker's temp dir and are never part of the
  repo output.
- **nanoGPT EN engine**: trained from scratch on a char-level corpus baked into
  the generator: 2 layers, 4 heads, d=128, block 48, batch 24, 1500 steps,
  AdamW + OneCycleLR, ~409K params, ~2 min CPU. Final loss ~0.084.

## Notes

- Remote worker images roll over; the table above is a snapshot, not a pin. The
  generated JSON records the run timestamp.
- If `transformers`/`tokenizers` move to an API that breaks the MiniMind
  `model/model_minimind.py` / `AutoTokenizer` load, pin versions in the
  generator environment and update this file.
- Secrets: HF/API tokens live in untracked local config, never in the repo.
