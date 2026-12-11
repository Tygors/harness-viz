import { MULTIMODAL } from '../../data/multimodal';
import type { AtomDef } from '../types';

const DATA = MULTIMODAL;
const cfg = DATA.asr.audio_config;
const ttsZh = DATA.tts.runs.find((r) => r.id === 'zh')!;
const ttsEn = DATA.tts.runs.find((r) => r.id === 'en')!;
const human = DATA.asr.runs.find((r) => r.id === 'human-en')!;
const asrZh = DATA.asr.runs.find((r) => r.id === 'tts-zh')!;

const s = (n: number) => (n ? `${n.toFixed(2)} s` : '—');
const n0 = (n: number | null | undefined) => (n ? `${Math.round(n)}` : '—');
const ratio = human.text_tokens
  ? Math.round(cfg.positions_per_chunk / human.text_tokens)
  : 0;

const CODE_ZH = `import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel        # text → speech
from qwen_asr import Qwen3ASRModel        # speech → text

tts = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
    device_map="cuda:0", dtype=torch.float32)

wavs, sr = tts.generate_custom_voice(
    text="多模态，就是把声音也变成 token。",
    language="Chinese", speaker="Vivian")
sf.write("out.wav", wavs[0], sr)   # 12 Hz audio tokens

asr = Qwen3ASRModel.from_pretrained(
    "Qwen/Qwen3-ASR-0.6B",
    device_map="cuda:0", dtype=torch.float16,
    max_new_tokens=256)

r = asr.transcribe(audio="out.wav", language=None)[0]
print(r.language, r.text)          # language ID + transcript`;

const CODE_EN = `import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel        # text → speech
from qwen_asr import Qwen3ASRModel        # speech → text

tts = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
    device_map="cuda:0", dtype=torch.float32)

wavs, sr = tts.generate_custom_voice(
    text="Speech is just another modality.",
    language="English", speaker="Aiden")
sf.write("out.wav", wavs[0], sr)   # 12 Hz audio tokens

asr = Qwen3ASRModel.from_pretrained(
    "Qwen/Qwen3-ASR-0.6B",
    device_map="cuda:0", dtype=torch.float16,
    max_new_tokens=256)

r = asr.transcribe(audio="out.wav", language=None)[0]
print(r.language, r.text)          # language ID + transcript`;

export const def: AtomDef = {
  slug: 'multimodal',
  num: '6.2',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [2, 3, 5, 6, 14, 15] },
    { from: 90, at: 140, lines: [14, 15, 16, 19, 20] },
    { from: 180, at: 225, lines: [5, 6, 9, 10, 11, 12] },
    { from: 250, at: 285, lines: [12, 19, 20] },
  ],
  text: {
    zh: {
      title: '多模态 · 声音也是 token',
      subtitle:
        '模型不再只吃文字：语音走 ASR，图像走 vision encoder，最后都变成同一串 token 位置，进同一个 decoder。下面两条路径都来自真实运行——Qwen3-ASR 转写一段真人语音和一段机器合成的中文，Qwen3-TTS 再把文字说回 24 kHz 波形。「多模态」的本质，是给每种信号配一个前端，把世界翻译成 token。',
      tags: ['多模态', '语音识别 ASR', '语音合成 TTS', '12Hz audio token'],
      refs: [
        { label: 'Qwen3-TTS (GitHub)', href: 'https://github.com/QwenLM/Qwen3-TTS' },
        {
          label: 'Qwen3-TTS-12Hz-0.6B-CustomVoice',
          href: 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice',
        },
        { label: 'Qwen3-ASR-0.6B', href: 'https://huggingface.co/Qwen/Qwen3-ASR-0.6B' },
      ],
      code: CODE_ZH,
      notes: [
        `前端把每种信号翻译成位置。Qwen3-ASR 的音频前端固定 ${cfg.num_mel_bins} 个 mel 频段 × ${cfg.nb_max_frames} 帧（${cfg.chunk_length_s} s 窗口），encoder（${cfg.encoder_layers} 层）输出 ${cfg.max_source_positions} 个位置——${cfg.positions_per_second} 位置/秒。`,
        `ASR 真跑：${s(human.duration_s)} 真人语音被补齐到 ${cfg.chunk_length_s}s 窗口 → ${n0(human.encoder_positions)} 个音频位置 → 转写「${human.text || '—'}」，语言 ${human.language || '—'}，${n0(human.text_tokens)} 个文本 token，用时 ${s(human.wall_s)}。`,
        `TTS 反过来：Qwen3-TTS 用 ${DATA.tts.token_rate_hz}Hz tokenizer，1 秒语音 = ${DATA.tts.token_rate_hz} 个 token。中文 ${s(ttsZh.duration_s)} → ${n0(ttsZh.audio_tokens)} token；英文 ${s(ttsEn.duration_s)} → ${n0(ttsEn.audio_tokens)} token，再解码成 ${ttsZh.sample_rate || '—'} Hz 波形。`,
        `语音 agent 就是 ASR → LLM → TTS 的循环。音频进上下文很贵：每个 ${cfg.chunk_length_s}s 窗口固定 ${n0(cfg.positions_per_chunk)} 个位置（不管音频多短），而同一段转写只有 ${n0(human.text_tokens)} 个文本 token——差约 ${ratio} 倍。所以 harness 要么先转写只用文本，要么流式分段控制预算（接 4.4）。`,
      ],
      outputs: [
        `audio → log-mel → encoder → ${cfg.max_source_positions} positions\nimage → patches → encoder → positions\ntext → tokenizer → tokens\n同一个 decoder`,
        `Human EN ${s(human.duration_s)} → padded ${cfg.chunk_length_s}s → ${n0(human.encoder_positions)} pos\n${human.language || '—'} · ${n0(human.text_tokens)} tok · ${s(human.wall_s)}`,
        `ZH ${s(ttsZh.duration_s)} → ${n0(ttsZh.audio_tokens)} audio tok @${DATA.tts.token_rate_hz}Hz\nEN ${s(ttsEn.duration_s)} → ${n0(ttsEn.audio_tokens)} audio tok\n${ttsZh.sample_rate || '—'} Hz waveform`,
        `ASR ${s(human.wall_s)} + LLM + TTS ${s(ttsZh.wall_s)}\n${cfg.chunk_length_s}s window = ${n0(cfg.positions_per_chunk)} positions\n${ratio}× cheaper after transcription`,
      ],
    },
    en: {
      title: 'Multimodal · sound is tokens too',
      subtitle:
        'The model no longer eats only text: speech goes through ASR, images through a vision encoder, and everything becomes positions in the same token stream for the same decoder. Both lanes below are real runs — Qwen3-ASR transcribes a human clip and a machine-synthesized Chinese clip; Qwen3-TTS speaks text back into a 24 kHz waveform. Multimodal means giving each signal a front end that translates the world into tokens.',
      tags: ['multimodal', 'speech recognition', 'speech synthesis', '12Hz audio tokens'],
      refs: [
        { label: 'Qwen3-TTS (GitHub)', href: 'https://github.com/QwenLM/Qwen3-TTS' },
        {
          label: 'Qwen3-TTS-12Hz-0.6B-CustomVoice',
          href: 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice',
        },
        { label: 'Qwen3-ASR-0.6B', href: 'https://huggingface.co/Qwen/Qwen3-ASR-0.6B' },
      ],
      code: CODE_EN,
      notes: [
        `Each front end translates one signal into positions. Qwen3-ASR fixes ${cfg.num_mel_bins} mel bins × ${cfg.nb_max_frames} frames (a ${cfg.chunk_length_s} s window); its ${cfg.encoder_layers}-layer audio encoder emits ${cfg.max_source_positions} positions — ${cfg.positions_per_second} positions/s.`,
        `Real ASR: ${s(human.duration_s)} of human speech, padded to a ${cfg.chunk_length_s} s window → ${n0(human.encoder_positions)} audio positions → "${human.text || '—'}", language ${human.language || '—'}, ${n0(human.text_tokens)} text tokens, ${s(human.wall_s)} wall time.`,
        `TTS runs the other way: Qwen3-TTS uses a ${DATA.tts.token_rate_hz} Hz tokenizer, so 1 s of speech = ${DATA.tts.token_rate_hz} tokens. Chinese ${s(ttsZh.duration_s)} → ${n0(ttsZh.audio_tokens)} tokens; English ${s(ttsEn.duration_s)} → ${n0(ttsEn.audio_tokens)} tokens, decoded to a ${ttsZh.sample_rate || '—'} Hz waveform.`,
        `A voice agent is just ASR → LLM → TTS. Audio is expensive in context: every ${cfg.chunk_length_s} s window costs a fixed ${n0(cfg.positions_per_chunk)} positions, however short the clip, while its transcript is ${n0(human.text_tokens)} text tokens — about ${ratio}× cheaper. A harness either transcribes to text first or streams bounded chunks (see 4.4).`,
      ],
      outputs: [
        `audio → log-mel → encoder → ${cfg.max_source_positions} positions\nimage → patches → encoder → positions\ntext → tokenizer → tokens\nsame decoder`,
        `Human EN ${s(human.duration_s)} → padded ${cfg.chunk_length_s}s → ${n0(human.encoder_positions)} pos\n${human.language || '—'} · ${n0(human.text_tokens)} tok · ${s(human.wall_s)}`,
        `ZH ${s(ttsZh.duration_s)} → ${n0(ttsZh.audio_tokens)} audio tok @${DATA.tts.token_rate_hz}Hz\nEN ${s(ttsEn.duration_s)} → ${n0(ttsEn.audio_tokens)} audio tok\n${ttsZh.sample_rate || '—'} Hz waveform`,
        `ASR ${s(human.wall_s)} + LLM + TTS ${s(ttsZh.wall_s)}\n${cfg.chunk_length_s}s window = ${n0(cfg.positions_per_chunk)} positions\n${ratio}× cheaper after transcription`,
      ],
    },
  },
};
