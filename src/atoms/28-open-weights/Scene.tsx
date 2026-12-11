import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import openWeights from '../../data/open-weights.json';
import scale from '../../data/scale.json';
import { tr } from '../../i18n/ui';
import type { SceneProps } from '../types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const sans =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

const BG = '#0E1116';
const CARD = '#11161D';
const PANEL = '#0C1119';
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';
const TEAL = '#5FD0A8';
const VIOLET = '#A78BFA';
const PINK = '#F472B6';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const progressAt = (frame: number, start: number) => easeOut(clamp01((frame - start) / 40));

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
type Data = { models: ModelRepo[] };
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
const nonWeights = BIG.total_bytes - BIG.weights_bytes;

function Label({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span style={{ fontFamily: mono, fontSize: 9, color: color ?? MUTED, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.5,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: '1px 5px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Band({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '9px 13px',
        opacity: active ? 1 : 0.55,
      }}
    >
      {children}
    </div>
  );
}

function Header({ title, big, unit, sub }: { title: string; big: string; unit: string; sub: string }) {
  return (
    <div style={{ width: 154, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.9, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 25, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 11, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function ModelCard({ repo, active, progress, locale }: { repo: ModelRepo; active: boolean; progress: number; locale: 'en' | 'zh' }) {
  const color = repo.short === '9B' ? ACCENT : TEAL;
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: '7px 9px',
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 7,
        background: '#0A0F16',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <Label color={color}>{repo.short}</Label>
        <Chip text={repo.license} color={TEAL} />
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontFamily: mono, fontSize: 16, color: INK }}>{B(repo.params)}</span>
        <Label>{tr(locale, '参数', 'params')}</Label>
        <span style={{ marginLeft: 'auto' }}>
          <Label color={INK}>{GB(repo.weights_bytes)}</Label>
        </span>
      </div>
      <div style={{ display: 'flex', gap: 2, height: 22 }}>
        {Array.from({ length: repo.weight_files }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              borderRadius: 2,
              background: `${color}${Math.round(progress * 14).toString(16).padStart(2, '0')}`,
              border: `1px solid ${color}66`,
            }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
        <Label>
          {repo.weight_files} {tr(locale, '个分片', 'shard(s)')} · {repo.files.length} {tr(locale, '个文件', 'files')}
        </Label>
        <Label>
          {tr(locale, '下载 ', 'downloads ')}
          {repo.downloads.toLocaleString()}
        </Label>
      </div>
    </div>
  );
}

export function OpenWeightsScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);

  const byName = (name: string) => BIG.files.find((f) => f.name === name)?.bytes ?? 0;
  const templateBytes =
    byName('chat_template.jinja') +
    byName('preprocessor_config.json') +
    byName('video_preprocessor_config.json');
  const smallFiles = [
    { key: 'tokenizer', bytes: BIG.tokenizer_bytes, color: VIOLET },
    { key: 'config + index', bytes: BIG.config_bytes, color: WARM },
    { key: 'template + preproc', bytes: templateBytes, color: TEAL },
    { key: 'license', bytes: BIG.license_bytes, color: PINK },
  ];
  const smallMax = Math.max(...smallFiles.map((s) => s.bytes));
  const logBar = (bytes: number) => (Math.log10(Math.max(bytes, 1)) / Math.log10(smallMax)) * 100;

  const localRows = [
    { key: tr(locale, '9B · bf16', '9B · bf16'), gb: M.infer_bf16_gb, color: ACCENT },
    { key: tr(locale, '9B · 4bit', '9B · 4bit'), gb: M.infer_4bit_gb, color: WARM },
    { key: tr(locale, '0.8B · bf16', '0.8B · bf16'), gb: smallBf16, color: TEAL },
    { key: tr(locale, '0.8B · 4bit', '0.8B · 4bit'), gb: small4bit, color: VIOLET },
  ];

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.1</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '开放权重 · 下载、加载、自己跑', 'Open weights · download, load, run')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          HF API · {BIG.files.length} files · {BIG.license}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '13px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 11,
        }}
      >
        {/* 1 · repo */}
        <Band active={stage === 1}>
          <Header
            title="REPO"
            big={BIG.weight_files.toString()}
            unit={tr(locale, '个权重分片', 'weight shards')}
            sub={`${BIG.repo} · Apache-2.0`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 8 }}>
            <ModelCard repo={BIG} active={stage === 1} progress={p1} locale={locale} />
            <ModelCard repo={SMALL} active={stage === 1} progress={p1} locale={locale} />
          </div>
          <div style={{ width: 170, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, '仓库里有什么', 'what the repo has')}</Label>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
              <Chip text="weights ✓" color={TEAL} filled />
              <Chip text="tokenizer ✓" color={TEAL} filled />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
              <Chip text="config ✓" color={TEAL} filled />
              <Chip text="template ✓" color={TEAL} filled />
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <Chip text="train code ✗" color={PINK} />
              <Chip text="train data ✗" color={PINK} />
            </div>
            <span style={{ fontFamily: mono, fontSize: 8, color: MUTED, lineHeight: 1.35 }}>
              {tr(locale, '权重 ≠ 源码 ≠ 数据', 'weights ≠ source ≠ data')}
            </span>
          </div>
        </Band>

        {/* 2 · files */}
        <Band active={stage === 2}>
          <Header
            title="FILES"
            big={GB(BIG.total_bytes)}
            unit={tr(locale, '整仓', 'repo')}
            sub={`${BIG.weight_files} shards · ${MB(nonWeights)} ${tr(locale, '非权重', 'non-weight')}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', height: 26, borderRadius: 4, overflow: 'hidden', background: '#16202D' }}>
              <div style={{ width: `${(BIG.weights_bytes / BIG.total_bytes) * p2 * 100}%`, background: ACCENT }} />
              <div style={{ width: `${(nonWeights / BIG.total_bytes) * p2 * 100}%`, minWidth: p2 > 0.9 ? 2 : 0, background: WARM }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <Label color={ACCENT}>
                {tr(locale, '权重 ', 'weights ')}
                {GB(BIG.weights_bytes)} · {((BIG.weights_bytes / BIG.total_bytes) * 100).toFixed(1)}%
              </Label>
              <Label color={WARM}>
                {tr(locale, '其余 (log) ', 'rest (log) ')}
                {MB(nonWeights)}
              </Label>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 1 }}>
              {smallFiles.map((f) => (
                <div key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 104, flex: 'none' }}>
                    <Label color={f.color}>{f.key}</Label>
                  </span>
                  <div style={{ flex: 1, height: 6, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${logBar(f.bytes) * p2}%`, height: '100%', background: f.color }} />
                  </div>
                  <span style={{ width: 56, textAlign: 'right', flex: 'none' }}>
                    <Label color={INK}>{f.bytes > 1e6 ? MB(f.bytes) : KB(f.bytes)}</Label>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label>{tr(locale, '下载后落在缓存', 'lands in the cache')}</Label>
            <span style={{ fontFamily: mono, fontSize: 14, color: INK }}>{GB(BIG.total_bytes)}</span>
            <Label>~/.cache/huggingface</Label>
            <Label color={TEAL}>0.8B · {GB(SMALL.total_bytes)}</Label>
          </div>
        </Band>

        {/* 3 · load */}
        <Band active={stage === 3}>
          <Header
            title="LOAD"
            big={M.infer_bf16_gb.toFixed(1)}
            unit="GiB bf16"
            sub={`device_map="auto" · dtype=bfloat16`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
            {localRows.map((r) => (
              <div key={r.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 92, flex: 'none' }}>
                  <Label color={r.color}>{r.key}</Label>
                </span>
                <div style={{ flex: 1, height: 10, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${(r.gb / M.infer_bf16_gb) * 100 * progressAt(frame, 190 + localRows.indexOf(r) * 6)}%`,
                      height: '100%',
                      background: r.color,
                      opacity: 0.85,
                    }}
                  />
                </div>
                <span style={{ width: 58, textAlign: 'right', flex: 'none' }}>
                  <Label color={INK}>{r.gb.toFixed(2)} GB</Label>
                </span>
              </div>
            ))}
            <Label>
              {tr(
                locale,
                '放不下就 offload 到 CPU：容量换速度。',
                'What does not fit is offloaded to CPU: capacity traded for speed.',
              )}
            </Label>
          </div>
          <div style={{ width: 160, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, '同一权重两种精度', 'same weights, two dtypes')}</Label>
            <Chip text={`bf16 ${M.infer_bf16_gb.toFixed(1)} GB`} color={ACCENT} />
            <Chip text={`4bit ${M.infer_4bit_gb.toFixed(1)} GB`} color={WARM} />
            <Label>
              {tr(locale, '4bit 见 3.9 量化', '4bit: see 3.9 quantization')}
            </Label>
          </div>
        </Band>

        {/* 4 · serve */}
        <Band active={stage === 4}>
          <Header
            title="SERVE"
            big="1"
            unit={tr(locale, '个 base_url', 'base_url')}
            sub={tr(locale, '本地服务像 API 一样用', 'local server, API-shaped')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '7px 9px', border: `1px solid ${TEAL}`, borderRadius: 7, background: '#0A0F16', opacity: p4 }}>
              <Label color={TEAL}>{tr(locale, '本地 / 自己部署', 'local / self-hosted')}</Label>
              <span style={{ fontFamily: mono, fontSize: 9, color: '#C9D2E0' }}>vllm serve Qwen/Qwen3.5-9B</span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text={tr(locale, '数据不出门', 'data stays')} color={TEAL} filled />
                <Chip text={tr(locale, '自己买 GPU', 'you pay GPU')} color={ACCENT} />
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '7px 9px', border: `1px solid ${WARM}`, borderRadius: 7, background: '#0A0F16', opacity: p4 }}>
              <Label color={WARM}>{tr(locale, '托管 API', 'hosted API')}</Label>
              <span style={{ fontFamily: mono, fontSize: 9, color: '#C9D2E0' }}>client = OpenAI(base_url=…)</span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text={tr(locale, '按 token 付费', 'pay per token')} color={WARM} filled />
                <Chip text={tr(locale, '数据出本机', 'data leaves')} color={PINK} />
              </div>
            </div>
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, '只改一个字段', 'one field changes')}</Label>
            <span style={{ fontFamily: mono, fontSize: 9, color: INK }}>api_key="local"</span>
            <Label>{tr(locale, '客户端代码不变', 'same client code')}</Label>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
