import openWeights from '../../data/open-weights.json';
import scale from '../../data/scale.json';
import type { AtomDef } from '../types';

type FileEntry = { name: string; bytes: number };
type ModelRepo = {
  repo: string;
  short: string;
  params: number;
  license: string;
  files: FileEntry[];
  total_bytes: number;
  weights_bytes: number;
  weight_files: number;
  tokenizer_bytes: number;
  config_bytes: number;
  license_bytes: number;
  downloads: number;
  likes: number;
};
type Data = {
  schema: string;
  fetched: string;
  models: ModelRepo[];
};

const DATA = openWeights as unknown as Data;
const SMALL = DATA.models.find((m) => m.short === '0.8B-Base')!;
const BIG = DATA.models.find((m) => m.short === '9B')!;
const M = scale.memory;

const GB = (bytes: number) => `${(bytes / 1e9).toFixed(2)} GB`;
const MB = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;
const KB = (bytes: number) => `${(bytes / 1e3).toFixed(1)} KB`;
const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;
const smallBf16 = (SMALL.params * 2) / 1e9;
const small4bit = (SMALL.params * 0.5) / 1e9;

const CODE = `import torch
from huggingface_hub import snapshot_download
from transformers import AutoTokenizer, Qwen3_5ForConditionalGeneration

REPO = "Qwen/Qwen3.5-9B"
path = snapshot_download(REPO)        # 16 files · 19.33 GB, 4 shards

tok = AutoTokenizer.from_pretrained(path)
model = Qwen3_5ForConditionalGeneration.from_pretrained(
    path, dtype=torch.bfloat16, device_map="auto")   # ~19.3 GB

msgs = [{"role": "user", "content": "用一句话解释开放权重。"}]
ids = tok.apply_chat_template(
    msgs, add_generation_prompt=True, return_tensors="pt")
out = model.generate(ids.to(model.device), max_new_tokens=64)
print(tok.decode(out[0, ids.shape[1]:], skip_special_tokens=True))

# or serve it behind an OpenAI-compatible endpoint:
# vllm serve Qwen/Qwen3.5-9B --max-model-len 32768
# client = OpenAI(base_url="http://localhost:8000/v1", api_key="local")

# weights != source != data:
# Apache-2.0 covers these files; training code/data are not here.`;

export const def: AtomDef = {
  slug: 'open-weights',
  num: '4.1',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [5, 22, 23] },
    { from: 90, at: 140, lines: [1, 2, 5] },
    { from: 180, at: 225, lines: [7, 8, 9] },
    { from: 250, at: 300, lines: [11, 12, 13, 14, 15, 17, 18, 19] },
  ],
  text: {
    zh: {
      title: '开放权重 / 本地部署：下载、加载、自己跑',
      subtitle:
        '“开源模型”先看仓库里到底有什么：Qwen3.5-9B 的 16 个文件里，4 个 safetensors 分片占 19.31 GB，tokenizer 22.9 MB，config 3.1 KB，chat template 7.7 KB，许可证 Apache-2.0。权重能下载，不等于训练代码和数据也开放。',
      tags: ['open weights', 'local', 'safetensors', 'Apache-2.0', 'transformers', 'vLLM', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Qwen3.5-0.8B-Base (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-0.8B-Base' },
        { label: 'Apache License 2.0', href: 'https://www.apache.org/licenses/LICENSE-2.0' },
        { label: 'vLLM · OpenAI-compatible server', href: 'https://docs.vllm.ai/en/latest/serving/openai_compatible_server.html' },
      ],
      code: CODE,
      notes: [
        `先看仓库，不看宣传：${BIG.repo} 共 ${BIG.files.length} 个文件、${BIG.weight_files} 个 safetensors 分片、${GB(BIG.weights_bytes)}；${SMALL.repo} 只有 1 个分片、${GB(SMALL.weights_bytes)}。许可证 ${BIG.license}（LICENSE 文件 ${KB(BIG.license_bytes)}）。权重、tokenizer、config、chat template 都在；训练代码和训练数据不在。`,
        `下载是字面意义的拉文件：\`snapshot_download\` 拉回 ${GB(BIG.total_bytes)}，其中 ${((BIG.weights_bytes / BIG.total_bytes) * 100).toFixed(1)}% 是权重，tokenizer 只占 ${MB(BIG.tokenizer_bytes)}，config ${KB(BIG.config_bytes)}。0.8B 整仓 ${GB(SMALL.total_bytes)}，适合先在本机跑通。`,
        `加载时才决定显存：9B 用 bf16 约 ${M.infer_bf16_gb.toFixed(1)} GB，4bit 约 ${M.infer_4bit_gb.toFixed(1)} GB；0.8B 分别约 ${smallBf16.toFixed(2)} GB / ${small4bit.toFixed(2)} GB。\`device_map="auto"\` 会把分片按显存放到 GPU/CPU，放不下就 offload，速度换容量。`,
        `本地跑起来之后，可以自己起一个 OpenAI 兼容服务（vLLM / llama.cpp），客户端只改 \`base_url\`。代价从“按 token 付费 + 数据出本机”变成“自己买 GPU + 数据不出门”；开放权重不等于开放训练代码/数据，许可证管的是这些文件本身。`,
      ],
      outputs: [
        `${BIG.repo} · ${BIG.files.length} files · ${BIG.weight_files} shards · ${GB(BIG.weights_bytes)} weights · tok ${MB(BIG.tokenizer_bytes)} · ${BIG.license}`,
        `snapshot_download · ${GB(BIG.total_bytes)} total · weights ${((BIG.weights_bytes / BIG.total_bytes) * 100).toFixed(1)}% · 0.8B ${GB(SMALL.total_bytes)} / ${SMALL.weight_files} shard`,
        `bf16 ${M.infer_bf16_gb.toFixed(1)} GB · 4bit ${M.infer_4bit_gb.toFixed(1)} GB · 0.8B ${smallBf16.toFixed(2)} / ${small4bit.toFixed(2)} GB · device_map="auto"`,
        `local: vLLM / OpenAI-compatible · data stays · you pay GPU · API: key + per-token`,
      ],
    },
    en: {
      title: 'Open weights / local deployment: download, load, run it yourself',
      subtitle:
        'Start with what is actually in the repo: Qwen3.5-9B has 16 files, 4 safetensors shards taking 19.31 GB, a 22.9 MB tokenizer, a 3.1 KB config, a 7.7 KB chat template, and an Apache-2.0 license. Downloadable weights do not mean the training code or data are open.',
      tags: ['open weights', 'local', 'safetensors', 'Apache-2.0', 'transformers', 'vLLM', 'Qwen3.5'],
      refs: [
        { label: 'Qwen3.5-9B (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        { label: 'Qwen3.5-0.8B-Base (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-0.8B-Base' },
        { label: 'Apache License 2.0', href: 'https://www.apache.org/licenses/LICENSE-2.0' },
        { label: 'vLLM · OpenAI-compatible server', href: 'https://docs.vllm.ai/en/latest/serving/openai_compatible_server.html' },
      ],
      code: CODE,
      notes: [
        `Look at the repo, not the marketing: ${BIG.repo} has ${BIG.files.length} files, ${BIG.weight_files} safetensors shards, ${GB(BIG.weights_bytes)}; ${SMALL.repo} has one shard, ${GB(SMALL.weights_bytes)}. License ${BIG.license} (LICENSE file ${KB(BIG.license_bytes)}). Weights, tokenizer, config and chat template are there; training code and data are not.`,
        `Downloading is literal file transfer: \`snapshot_download\` pulls ${GB(BIG.total_bytes)}, of which ${((BIG.weights_bytes / BIG.total_bytes) * 100).toFixed(1)}% is weights; the tokenizer is only ${MB(BIG.tokenizer_bytes)}, the config ${KB(BIG.config_bytes)}. The whole 0.8B repo is ${GB(SMALL.total_bytes)} — a good first local run.`,
        `Loading decides the footprint: 9B in bf16 is ~${M.infer_bf16_gb.toFixed(1)} GB, 4bit ~${M.infer_4bit_gb.toFixed(1)} GB; 0.8B is ~${smallBf16.toFixed(2)} / ${small4bit.toFixed(2)} GB. \`device_map="auto"\` shards across GPU/CPU and offloads what does not fit — speed traded for capacity.`,
        `Once it runs locally you can serve it behind an OpenAI-compatible endpoint (vLLM / llama.cpp) and only change \`base_url\`. The trade becomes "buy your own GPU, data never leaves" instead of "pay per token, data goes to a vendor". Open weights do not mean open training code/data; the license covers these files.`,
      ],
      outputs: [
        `${BIG.repo} · ${BIG.files.length} files · ${BIG.weight_files} shards · ${GB(BIG.weights_bytes)} weights · tok ${MB(BIG.tokenizer_bytes)} · ${BIG.license}`,
        `snapshot_download · ${GB(BIG.total_bytes)} total · weights ${((BIG.weights_bytes / BIG.total_bytes) * 100).toFixed(1)}% · 0.8B ${GB(SMALL.total_bytes)} / ${SMALL.weight_files} shard`,
        `bf16 ${M.infer_bf16_gb.toFixed(1)} GB · 4bit ${M.infer_4bit_gb.toFixed(1)} GB · 0.8B ${smallBf16.toFixed(2)} / ${small4bit.toFixed(2)} GB · device_map="auto"`,
        `local: vLLM / OpenAI-compatible · data stays · you pay GPU · API: key + per-token`,
      ],
    },
  },
};
