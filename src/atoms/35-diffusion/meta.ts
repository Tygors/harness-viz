import { DIFFUSION } from '../../data/diffusion';
import type { AtomDef } from '../types';

const D = DIFFUSION;
const en = D.en;
const zh = D.zh;
const vid = D.video;

const f2 = (n?: number | null) => (n ? n.toFixed(2) : '—');
const f3 = (n?: number | null) => (n ? n.toFixed(3) : '—');
const steps = (m: { step: number }[]) => (m.length ? m.map((x) => x.step).join('/') : '—');

const CODE_EN = `import torch
from diffusers import StableDiffusionPipeline, DDIMScheduler

# English lane: SD 1.5 · CLIP text encoder · latent 4x64x64
pipe = StableDiffusionPipeline.from_pretrained(
    "stable-diffusion-v1-5/stable-diffusion-v1-5",
    torch_dtype=torch.float16, variant="fp16",
)
# SD 1.5 fits a 16 GB T4: every module stays on GPU
pipe.scheduler = DDIMScheduler.from_config(
    pipe.scheduler.config)
pipe.scheduler.set_timesteps(${en.gen.steps})

prompt = "${en.gen.prompt}"

# text -> tokens -> conditioning  [1, 77, 768]
tok = pipe.tokenizer(prompt, padding="max_length", max_length=77,
                     truncation=True, return_tensors="pt")
cond = pipe.text_encoder(tok.input_ids.to("cuda"))[0]
uncond = pipe.text_encoder(
    pipe.tokenizer("").input_ids.to("cuda"))[0]

latent = torch.randn(1, 4, 64, 64,
                     device="cuda", dtype=torch.float16)
latent = latent * pipe.scheduler.init_noise_sigma

for t in pipe.scheduler.timesteps:              # ${en.gen.steps} steps
    eps = pipe.unet(torch.cat([latent] * 2), t,
                    encoder_hidden_states=torch.cat([uncond, cond])).sample
    eps = eps[0] + ${en.gen.guidance} * (eps[1] - eps[0])   # CFG
    latent = pipe.scheduler.step(eps, t, latent).prev_sample

image = pipe.vae.decode(latent / ${en.model.vae_scale}).sample

# training: closed-form forward step
# x_t = sqrt(abar_t) * x0 + sqrt(1 - abar_t) * eps
x_t = pipe.scheduler.add_noise(x0, noise, t)`;

const CODE_ZH = `import torch
from diffusers import DPMSolverMultistepScheduler, KolorsPipeline

# 中文 lane：Kolors · ChatGLM3 文本编码器 · latent 4x96x96
pipe = KolorsPipeline.from_pretrained(
    "Kwai-Kolors/Kolors-diffusers",
    torch_dtype=torch.float16, variant="fp16",
)
pipe.enable_model_cpu_offload()   # 6B 文本编码器留在 CPU
pipe.scheduler = DPMSolverMultistepScheduler.from_config(
    pipe.scheduler.config, use_karras_sigmas=True)
pipe.scheduler.set_timesteps(${zh.gen.steps})

prompt = "${zh.gen.prompt}"

# ChatGLM3 tokens -> conditioning  [1, 256, 4096]
tok = pipe.tokenizer(prompt, padding="max_length", max_length=256,
                     truncation=True, return_tensors="pt")
pos, neg = pipe.encode_prompt(prompt, device="cuda",
    num_images_per_prompt=1, do_classifier_free_guidance=True,
    negative_prompt="")[:2]

latent = torch.randn(1, 4, 96, 96,
                     device="cuda", dtype=torch.float16)
latent = latent * pipe.scheduler.init_noise_sigma

for t in pipe.scheduler.timesteps:       # ${zh.gen.steps} steps
    eps = pipe.unet(torch.cat([latent] * 2), t,
                    encoder_hidden_states=torch.cat([neg, pos])).sample
    eps = eps[0] + ${zh.gen.guidance} * (eps[1] - eps[0])
    latent = pipe.scheduler.step(eps, t, latent).prev_sample

image = pipe.vae.decode(latent / ${zh.model.vae_scale}).sample

# 训练时的前向闭式
# x_t = sqrt(abar_t)*x0 + sqrt(1-abar_t)*eps
x_t = pipe.scheduler.add_noise(x0, noise, t)`;

export const def: AtomDef = {
  slug: 'diffusion',
  num: '6.3',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [10, 11, 12, 35, 36, 37] },
    { from: 90, at: 140, lines: [27, 28, 29, 30, 31, 33] },
    { from: 180, at: 225, lines: [16, 17, 18, 19, 20, 21] },
    { from: 250, at: 285, lines: [12, 27, 33] },
  ],
  text: {
    zh: {
      title: '扩散 · 从噪声里雕出图像',
      subtitle:
        '文生图不是一次画完，而是从纯噪声开始，一步步把噪声减掉。下面全部来自真实运行：英文用 SD 1.5（30 步 DDIM），中文用 Kolors（ChatGLM3 文本编码器，25 步）；前向加噪用的是调度器真实的 alphas_cumprod，里程碑图是生成途中真实 latent 的解码，视频是 AnimateDiff-Lightning 真跑的 2 秒片段。扩散的本质：学会「怎么去噪」，就学会了「怎么生成」。',
      tags: ['扩散模型', '潜空间', 'CFG 文本引导', 'AnimateDiff 视频'],
      refs: [
        {
          label: 'stable-diffusion-v1-5',
          href: 'https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5',
        },
        {
          label: 'diffusers · Kolors',
          href: 'https://huggingface.co/docs/diffusers/main/en/api/pipelines/kolors',
        },
        {
          label: 'AnimateDiff-Lightning',
          href: 'https://huggingface.co/ByteDance/AnimateDiff-Lightning',
        },
      ],
      code: CODE_ZH,
      notes: [
        `图像先被压进潜空间：${zh.model.size}×${zh.model.size}×3 的像素，VAE 编码成 ${zh.model.latent_channels}×${zh.model.size / 8}×${zh.model.size / 8} 的 latent，数字少了 ${Math.round((zh.model.size * zh.model.size * 3) / (zh.model.latent_channels * (zh.model.size / 8) ** 2))} 倍。前向加噪是闭式的：按真实 ${zh.scheduler.name} 调度，ᾱ 从 1 一路降到 0，任意 t 都能一步算出 x_t，不需要逐步走。`,
        `生成就是把这个过程倒过来：${zh.gen.steps} 次 UNet 前向，T4 上真实用时 ${f2(zh.gen.wall_s)} s。每一步 UNet 预测它看到的噪声，调度器只扣掉一小片；里程碑 ${steps(zh.gen.milestones)} 是途中真实 latent 解码出来的。latent 的 L2 范数从 ${f2(zh.gen.latent_l2_series[0])} 走到 ${f2(zh.gen.latent_l2_series[zh.gen.latent_l2_series.length - 1])}。`,
        `文字通过 cross-attention 注入每一步。Kolors 用 ChatGLM3-6B 做文本编码器：${zh.text.n_tokens} 个 token 位置（含 [gMASK] / sop）放进 ${zh.text.position_count} 个位置的窗口，每步 K/V 是 ${zh.text.position_count}×${zh.text.embed_dim}。中文是原生分词（「坐在」「窗」「台上」「午后」是完整词，不像 CLIP 那样被拆成字节碎片），这就是中文页用 Kolors 的原因；guidance ${zh.gen.guidance} 放大条件方向。`,
        `成本随步数线性涨：一张图 = ${zh.gen.steps} 次 UNet + 1 次 VAE 解码。视频再加一条时间轴：AnimateDiff-Lightning 真跑 ${vid.frames} 帧 × ${vid.steps} 步、${vid.size}px，得到 ${f2(vid.duration_s)} s @ ${vid.fps} fps；数字人只是把文本条件换成音频 + 动作条件。采样器（DDIM / DPM++）只决定「怎么走这几步」，不改变「要学的去噪」本身。`,
      ],
      outputs: [
        `${zh.model.size}²×3 → latent ${zh.model.latent_channels}×${zh.model.size / 8}×${zh.model.size / 8}\n${f2(zh.gen.wall_s)} s · ${zh.scheduler.name} · window ${zh.text.position_count}`,
        `${zh.gen.steps} UNet passes · ${f2(zh.gen.wall_s)} s · ${D.gpu}\nmilestones ${steps(zh.gen.milestones)} · guidance ${zh.gen.guidance}`,
        `ChatGLM3 ${zh.text.position_count}×${zh.text.embed_dim} · ${zh.text.n_tokens} tokens\nprompt → cross-attention K/V 每步复用`,
        `video ${vid.frames} frames × ${vid.steps} steps · ${f2(vid.duration_s)} s @ ${vid.fps} fps\n${f2(vid.wall_s)} s wall · motion ${f2(vid.motion.reduce((a, b) => a + b, 0) / Math.max(1, vid.motion.length))}`,
      ],
    },
    en: {
      title: 'Diffusion · sculpting images out of noise',
      subtitle:
        'Text-to-image is not one brushstroke: it starts from pure noise and removes a little at every step. Everything below is a real run — English on SD 1.5 (30-step DDIM), Chinese on Kolors (ChatGLM3 text encoder, 25 steps); forward noising uses the scheduler’s real alphas_cumprod, milestones are decoded from real intermediate latents, and the clip is a real 2-second AnimateDiff-Lightning run. Learn to remove noise, and you have learned to generate.',
      tags: ['diffusion', 'latent space', 'classifier-free guidance', 'AnimateDiff'],
      refs: [
        {
          label: 'stable-diffusion-v1-5',
          href: 'https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5',
        },
        {
          label: 'diffusers · Kolors',
          href: 'https://huggingface.co/docs/diffusers/main/en/api/pipelines/kolors',
        },
        {
          label: 'AnimateDiff-Lightning',
          href: 'https://huggingface.co/ByteDance/AnimateDiff-Lightning',
        },
      ],
      code: CODE_EN,
      notes: [
        `The image is compressed first: ${en.model.size}×${en.model.size}×3 pixels become a ${en.model.latent_channels}×${en.model.size / 8}×${en.model.size / 8} latent — ${Math.round((en.model.size * en.model.size * 3) / (en.model.latent_channels * (en.model.size / 8) ** 2))}× fewer numbers. Forward noising is closed-form: on the real ${en.scheduler.name} schedule ᾱ falls from 1 to 0, so any x_t is one step away from x0 — no loop needed.`,
        `Generation runs that process backwards: ${en.gen.steps} UNet passes, ${f2(en.gen.wall_s)} s on a T4. At each step the UNet predicts the noise it sees and the scheduler removes a slice; milestones ${steps(en.gen.milestones)} are real intermediate latents decoded to pixels. The latent L2 norm travels ${f2(en.gen.latent_l2_series[0])} → ${f2(en.gen.latent_l2_series[en.gen.latent_l2_series.length - 1])}.`,
        `Text enters every step through cross-attention. CLIP tokenizes the prompt into ${en.text.n_tokens} real tokens inside a ${en.text.position_count}-position window; the encoder emits ${en.text.position_count}×${en.text.embed_dim}. Classifier-free guidance (${en.gen.guidance}×) pushes the conditional direction away from the empty prompt — the side-by-side 1.0 vs ${en.gen.guidance} is a real control run.`,
        `Cost grows linearly with steps: one image = ${en.gen.steps} UNet forwards + one VAE decode. Video adds a time axis: AnimateDiff-Lightning ran ${vid.frames} frames × ${vid.steps} steps at ${vid.size}px for a real ${f2(vid.duration_s)} s clip at ${vid.fps} fps. A talking avatar just swaps text conditioning for audio + motion. The sampler (DDIM / DPM++) only decides how to walk the steps; it does not change the denoising that was learned.`,
      ],
      outputs: [
        `${en.model.size}²×3 → latent ${en.model.latent_channels}×${en.model.size / 8}×${en.model.size / 8}\nᾱ(250)=${f3(en.scheduler.alphas_cumprod_at?.[1])} · (500)=${f3(en.scheduler.alphas_cumprod_at?.[2])} · (999)=${f3(en.scheduler.alphas_cumprod_at?.[4])}`,
        `${en.gen.steps} UNet passes · ${f2(en.gen.wall_s)} s · ${D.gpu}\nmilestones ${steps(en.gen.milestones)} · CFG 1.0 ↔ ${en.gen.guidance}`,
        `CLIP ${en.text.position_count}×${en.text.embed_dim} · ${en.text.n_tokens} tokens\nprompt → cross-attention K/V reused every step`,
        `video ${vid.frames} frames × ${vid.steps} steps · ${f2(vid.duration_s)} s @ ${vid.fps} fps\n${f2(vid.wall_s)} s wall · mean motion ${f2(vid.motion.reduce((a, b) => a + b, 0) / Math.max(1, vid.motion.length))}`,
      ],
    },
  },
};
