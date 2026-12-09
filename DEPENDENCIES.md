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

## Kaggle data kernels

Environment probe kernel: **`tygors/harness-viz-versions`** (GPU, private,
`enable_internet:false`). It writes `versions.json` and was run on 2026-12-09.
Reproduce: `scripts/kaggle.sh kernels push -p kaggle/atoms/versions`, then
`scripts/kaggle.sh kernels output tygors/harness-viz-versions -p /tmp/versions-out`.

Probed Kaggle environment:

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

Local Kaggle CLI (`.venv-kaggle`, gitignored):

- Python 3.13.1
- kaggle **2.2.5**
- kagglesdk 0.1.39
- requests 2.34.2, certifi 2026.11.20

Existing 2.1 kernels (`tygors/harness-viz-attention`,
`tygors/harness-viz-attention-nanogpt`, `tygors/harness-viz-tokenization`) were
run CPU-only on Kaggle. The new bilingual data kernels
(`en-nanogpt`, `zh-minimind`) target GPU (`enable_gpu: true`, with a CPU
fallback in code) and should write `versions.json` next to their JSON output.

## Model assets

- **MiniMind ZH engine**: HF dataset `Tygors/minimind-archive-2026-11`
  (`model/`, `out/pretrain_768.pth`; tokenizer from `model/`). Downloaded to
  `/kaggle/temp/minimind`; never written to `/kaggle/working`.
- **nanoGPT EN engine**: trained from scratch in-kernel (char-level corpus baked
  into the kernel): 2 layers, 4 heads, d=128, block 48, batch 24, 1500 steps,
  AdamW + OneCycleLR, ~409K params, ~2 min CPU. Final loss ~0.084.

## Notes

- Kaggle images roll over; the table above is a snapshot, not a pin. The
  `versions.json` emitted by each data kernel is the authoritative record for
  that run.
- If Kaggle's `transformers`/`tokenizers` move to an API that breaks the
  MiniMind `model/model_minimind.py` / `AutoTokenizer` load, pin versions inside
  the kernel (internet is available) and update this file.
- Secrets: HF/Kaggle tokens live in `scenvfiles/.scenv` / local Kaggle config,
  never in the repo.
