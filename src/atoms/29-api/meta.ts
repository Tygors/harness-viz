import api from '../../data/api.json';
import type { AtomDef } from '../types';

type Loc = {
  question: string;
  answer: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  chunks: string[];
  seconds: number;
};
type Data = {
  protocol: { name: string; endpoint: string; stream: string; auth: string; source: string };
  request: { model: string; stream: boolean; temperature: number; max_tokens: number };
  locales: { en: Loc; zh: Loc };
  errors: { status: number; reason: string; body: unknown }[];
  retry: { max_attempts: number; base_ms: number; factor: number; jitter: string };
  cost: { rule: string };
};
const DATA = api as unknown as Data;
const EN = DATA.locales.en;
const ZH = DATA.locales.zh;

const CODE = `import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["OPENAI_API_KEY"],   # never hard-code
    base_url="https://api.example.com/v1",
)

resp = client.chat.completions.create(
    model="Qwen/Qwen3.5-9B",
    messages=[{"role": "user", "content": question}],
    temperature=0.2, max_tokens=256, stream=True,
)

for chunk in resp:
    delta = chunk.choices[0].delta.content
    if delta:
        print(delta, end="", flush=True)

# 401 invalid key · 429 rate limit · 5xx retry with backoff
# billed = prompt_tokens x in_price + completion_tokens x out_price`;

export const def: AtomDef = {
  slug: 'api',
  num: '4.2',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [1, 2, 4, 5, 6, 7] },
    { from: 90, at: 140, lines: [9, 10, 11, 12, 13] },
    { from: 180, at: 225, lines: [15, 16, 17, 18] },
    { from: 250, at: 300, lines: [20, 21] },
  ],
  text: {
    zh: {
      title: 'API / API Key：模型在别人的服务器上',
      subtitle:
        '调用 API 不是魔法，就是一次带鉴权头的 HTTPS POST：请求体里有 model、messages、stream；响应是 SSE 的 data 帧。响应文本用 3.6 真跑过的 Qwen3.5-9B 结果，协议按 OpenAI Chat Completions 契约。',
      tags: ['API', 'API key', 'HTTP', 'SSE', 'OpenAI SDK', 'rate limit', 'retry'],
      refs: [
        { label: 'OpenAI · Chat Completions', href: 'https://platform.openai.com/docs/api-reference/chat' },
        { label: 'openai-python (GitHub)', href: 'https://github.com/openai/openai-python' },
      ],
      code: CODE,
      notes: [
        `端点就是 \`POST /v1/chat/completions\`，鉴权在 HTTP 头：\`Authorization: Bearer $OPENAI_API_KEY\`。key 只从环境变量读，不进代码、不进 URL、不进 git；\`base_url\` 换一下就能指向中转站、vLLM 或本地服务。`,
        `请求体是契约：\`model\` 决定用哪个模型，\`messages\` 是 role/content 列表，\`stream\` 决定一次性返回还是逐帧，\`temperature\` / \`max_tokens\` 控制采样与预算。同一题在 Qwen3.5-9B 上：中 prompt ${ZH.prompt_tokens} token，英 prompt ${EN.prompt_tokens} token。`,
        `\`stream=True\` 时响应是 \`text/event-stream\`：每个 \`data:\` 帧带一小段 delta，最后 \`data: [DONE]\`，usage 里给 token 数。真实生成：中 ${ZH.completion_tokens} token / ${ZH.seconds.toFixed(2)} s，英 ${EN.completion_tokens} token / ${EN.seconds.toFixed(2)} s。流式降低首字延迟，不改变总 token 账。`,
        `错误是协议的一部分：401 是 key 错，429 是限流，5xx 是服务端错。客户端要指数退避 + jitter（${DATA.retry.base_ms} ms × ${DATA.retry.factor}，最多 ${DATA.retry.max_attempts} 次），并区分“可重试”和“重试也没用”。计费按 token：prompt + completion，重试成功的请求只算一次。`,
      ],
      outputs: [
        `POST /v1/chat/completions · Authorization: Bearer $OPENAI_API_KEY · base_url switchable`,
        `model Qwen/Qwen3.5-9B · stream=true · temp ${DATA.request.temperature} · prompt ${ZH.prompt_tokens} ZH / ${EN.prompt_tokens} EN tok`,
        `completion ${ZH.completion_tokens} ZH / ${EN.completion_tokens} EN tok · ${ZH.seconds.toFixed(2)} / ${EN.seconds.toFixed(2)} s · data: [DONE]`,
        `401 invalid_api_key · 429 rate_limit_exceeded · 5xx retry ${DATA.retry.max_attempts}x · billed = prompt + completion`,
      ],
    },
    en: {
      title: 'API / API key: the model runs on someone else’s server',
      subtitle:
        'Calling an API is an authenticated HTTPS POST: the body carries model, messages and stream; the response is a series of SSE data frames. The answer text is the real Qwen3.5-9B run from 3.6; the wire format follows the OpenAI Chat Completions contract.',
      tags: ['API', 'API key', 'HTTP', 'SSE', 'OpenAI SDK', 'rate limit', 'retry'],
      refs: [
        { label: 'OpenAI · Chat Completions', href: 'https://platform.openai.com/docs/api-reference/chat' },
        { label: 'openai-python (GitHub)', href: 'https://github.com/openai/openai-python' },
      ],
      code: CODE,
      notes: [
        `The endpoint is \`POST /v1/chat/completions\`; auth lives in an HTTP header: \`Authorization: Bearer $OPENAI_API_KEY\`. The key comes from an env var — never code, URL or git. Change \`base_url\` and the same client points at a gateway, vLLM or a local server.`,
        `The body is the contract: \`model\` picks the model, \`messages\` is a role/content list, \`stream\` chooses one response or frames, and \`temperature\` / \`max_tokens\` control sampling and budget. On Qwen3.5-9B the prompt is ${EN.prompt_tokens} tokens in EN and ${ZH.prompt_tokens} in ZH.`,
        `With \`stream=True\` the response is \`text/event-stream\`: each \`data:\` frame carries a delta, ending with \`data: [DONE]\` and usage token counts. Real run: ${EN.completion_tokens} tokens / ${EN.seconds.toFixed(2)} s in EN, ${ZH.completion_tokens} tokens / ${ZH.seconds.toFixed(2)} s in ZH. Streaming cuts time-to-first-token, not the total token bill.`,
        `Errors are part of the protocol: 401 means a bad key, 429 rate limit, 5xx server error. Retry with exponential backoff + jitter (${DATA.retry.base_ms} ms × ${DATA.retry.factor}, up to ${DATA.retry.max_attempts}); distinguish retryable failures from permanent ones. Billing is prompt + completion tokens; a retried request is charged once.`,
      ],
      outputs: [
        `POST /v1/chat/completions · Authorization: Bearer $OPENAI_API_KEY · base_url switchable`,
        `model Qwen/Qwen3.5-9B · stream=true · temp ${DATA.request.temperature} · prompt ${EN.prompt_tokens} EN / ${ZH.prompt_tokens} ZH tok`,
        `completion ${EN.completion_tokens} EN / ${ZH.completion_tokens} ZH tok · ${EN.seconds.toFixed(2)} / ${ZH.seconds.toFixed(2)} s · data: [DONE]`,
        `401 invalid_api_key · 429 rate_limit_exceeded · 5xx retry ${DATA.retry.max_attempts}x · billed = prompt + completion`,
      ],
    },
  },
};
