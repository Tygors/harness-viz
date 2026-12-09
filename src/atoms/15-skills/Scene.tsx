import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 16) => clamp01((frame - start) / dur);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// 上下文成本随「按需加载」上涨
const KP: [number, number][] = [
  [0, 6],
  [95, 6],
  [135, 26],
  [180, 26],
  [225, 66],
  [250, 66],
  [285, 76],
];
const meterPct = (f: number) => {
  if (f >= 285) return 76;
  for (let i = 0; i < KP.length - 1; i++) {
    const [fa, pa] = KP[i];
    const [fb, pb] = KP[i + 1];
    if (f <= fb) return pa + (pb - pa) * easeOut((f - fa) / (fb - fa));
  }
  return 76;
};

type Skill = { name: string; when: { zh: string; en: string }; files: string[]; color: string };
const SKILLS: Skill[] = [
  {
    name: 'pdf-report',
    when: { zh: '导出 PDF 报告', en: 'export a PDF report' },
    files: ['SKILL.md', 'scripts/render.py'],
    color: ACCENT,
  },
  {
    name: 'data-cleanup',
    when: { zh: '清洗 CSV 数据', en: 'clean CSV data' },
    files: ['SKILL.md', 'scripts/clean.py'],
    color: TEAL,
  },
  {
    name: 'brand-voice',
    when: { zh: '统一文案语气', en: 'keep the brand voice' },
    files: ['SKILL.md'],
    color: WARM,
  },
];

function Column({
  title,
  sub,
  active,
  color,
  children,
}: {
  title: string;
  sub: string;
  active: boolean;
  color: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        background: PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 10,
        padding: 10,
        boxShadow: active ? `0 0 0 1px ${color}22, 0 10px 24px ${color}18` : 'none',
        opacity: active ? 1 : 0.74,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            letterSpacing: 1,
            color: active ? color : MUTED,
            flex: 'none',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: 10,
            color: MUTED,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minWidth: 0,
          }}
        >
          {sub}
        </span>
      </div>
      {children}
    </div>
  );
}

export function SkillsScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const metaIn = reveal(frame, 100, 14);
  const bodyIn = reveal(frame, 186, 16);
  const toolIn = reveal(frame, 212, 14);
  const obsIn = reveal(frame, 258, 16);
  const pct = meterPct(frame);

  const task = tr(
    locale,
    '把这个月的数据导出成一份 PDF 报告',
    'Turn this month’s data into a PDF report',
  );

  const bodyLines =
    locale === 'zh'
      ? ['# pdf-report', '1) 组装报告数据', '2) render.py 渲染成 PDF']
      : ['# pdf-report', '1) assemble report data', '2) render.py → PDF'];

  const events = [
    { at: 104, text: tr(locale, 'metadata → context', 'metadata → context'), color: ACCENT },
    { at: 190, text: tr(locale, 'SKILL.md 载入', 'SKILL.md loaded'), color: ACCENT },
    { at: 214, text: tr(locale, 'scripts → tools', 'scripts → tools'), color: WARM },
    { at: 262, text: 'render.py → output.pdf', color: TEAL },
  ];

  const caption =
    stage === 1
      ? tr(
          locale,
          '一个 skill 是一个文件夹：SKILL.md（name/description + 玩法）+ scripts/ 与资源；是可复用的能力包，不是单个函数',
          'A skill is a folder: SKILL.md (name/description + playbook) + scripts/ and assets — a reusable ability pack, not a single function',
        )
      : stage === 2
        ? tr(
            locale,
            '渐进披露：上下文里长期只放 name + description；完整 SKILL.md 与文件按需才读，省上下文',
            'Progressive disclosure: context carries only name + description; the full SKILL.md and files are read on demand to save context',
          )
        : stage === 3
          ? tr(
              locale,
              '模型判断匹配后，宿主才读 SKILL.md 正文、把 scripts/ 绑定成工具；指令与工具一起进入上下文',
              'When the model sees a match, the host reads the SKILL.md body and binds scripts/ into tools; instructions and tools enter context together',
            )
          : tr(
              locale,
              'skill 用自己的工具跑玩法，结果作为 observation 回到循环；可组合 5.1 工具、5.5 MCP，插件再把它们打包',
              'The skill runs its playbook with its own tools; the result returns as an observation. It composes tools (5.1) and MCP (5.5); a plugin bundles them',
            );

  const dotColor = stage === 4 ? TEAL : stage === 3 ? ACCENT : MUTED;

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 44,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 16,
          flex: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.6</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, 'Skill / 插件', 'Skills / plugins')}
          </span>
        </div>
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            color: MUTED,
            flex: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {tr(
            locale,
            'progressive disclosure · 指令 + 脚本 + 资源',
            'progressive disclosure · instructions + scripts + assets',
          )}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '18px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flex: 'none',
          }}
        >
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: PANEL,
              border: `1px solid ${LINE}`,
              borderRadius: 999,
              padding: '7px 12px',
              fontFamily: mono,
              fontSize: 12,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: MUTED, flex: 'none' }}>task</span>
            <span style={{ color: INK, overflow: 'hidden', textOverflow: 'ellipsis' }}>{task}</span>
          </div>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 11,
              color: MUTED,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '3 个 skill', '3 skills')}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
          <Column
            title="SKILLS"
            sub={tr(locale, '已安装 · 文件夹', 'installed · folders')}
            active={stage >= 1}
            color={ACCENT}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, minHeight: 0 }}>
              {SKILLS.map((skill, i) => {
                const on = i === 0 && stage >= 1;
                const loaded = i === 0 && stage >= 3;
                return (
                  <div
                    key={skill.name}
                    style={{
                      background: on ? '#121C2E' : 'transparent',
                      border: `1px solid ${on ? skill.color : LINE}`,
                      borderRadius: 7,
                      padding: '6px 8px',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 6,
                        minWidth: 0,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 11,
                          color: on ? skill.color : INK,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {skill.name}
                      </span>
                      {loaded && (
                        <span
                          style={{
                            flex: 'none',
                            fontFamily: mono,
                            fontSize: 9,
                            color: skill.color,
                            border: `1px solid ${skill.color}44`,
                            borderRadius: 999,
                            padding: '1px 6px',
                          }}
                        >
                          {tr(locale, '载入', 'loaded')}
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        marginTop: 2,
                        fontSize: 10,
                        color: MUTED,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {skill.when[locale]}
                    </div>
                    <div
                      style={{
                        marginTop: 3,
                        fontFamily: mono,
                        fontSize: 9,
                        color: MUTED,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {skill.files.join(' · ')}
                    </div>
                  </div>
                );
              })}
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '可版本化 · 可共享', 'versionable · shareable')}
            </span>
          </Column>

          <div
            style={{
              flex: 'none',
              width: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: mono,
              fontSize: 15,
              color: ACCENT,
              opacity: stage >= 2 ? 0.9 : 0.25,
            }}
          >
            →
          </div>

          <Column
            title="CONTEXT"
            sub={tr(locale, '模型读到的', 'what the model reads')}
            active={stage >= 2}
            color={stage >= 3 ? ACCENT : MUTED}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                overflow: 'hidden',
              }}
            >
              {stage < 2 ? (
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    fontFamily: mono,
                    fontSize: 11,
                    lineHeight: 1.5,
                    color: MUTED,
                    padding: '0 6px',
                  }}
                >
                  {tr(locale, 'name + description 会进上下文', 'name + description go into context')}
                </div>
              ) : (
                <>
                  {/* 成本条 */}
                  <div style={{ flex: 'none' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontFamily: mono,
                        fontSize: 9,
                        color: MUTED,
                        marginBottom: 3,
                      }}
                    >
                      <span>context</span>
                      <span>{Math.round(pct)}%</span>
                    </div>
                    <div
                      style={{
                        height: 4,
                        borderRadius: 2,
                        background: LINE,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: pct > 55 ? WARM : ACCENT,
                        }}
                      />
                    </div>
                  </div>

                  {/* metadata */}
                  <div
                    style={{
                      flex: 'none',
                      opacity: metaIn,
                      transform: `translateY(${(1 - metaIn) * 4}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                    }}
                  >
                    {SKILLS.map((s) => (
                      <div
                        key={s.name}
                        style={{
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: 6,
                          minWidth: 0,
                          fontFamily: mono,
                          fontSize: 10,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ color: s.color, flex: 'none' }}>{s.name}</span>
                        <span
                          style={{
                            color: MUTED,
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          — {s.when[locale]}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* SKILL.md body */}
                  <div
                    style={{
                      flex: 'none',
                      opacity: bodyIn,
                      transform: `translateY(${(1 - bodyIn) * 4}px)`,
                      background: '#0B1220',
                      border: `1px solid ${ACCENT}55`,
                      borderRadius: 7,
                      padding: '6px 8px',
                      fontFamily: mono,
                      fontSize: 10,
                      lineHeight: 1.45,
                      color: INK,
                      whiteSpace: 'pre',
                      minWidth: 0,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ color: MUTED, marginBottom: 2 }}>SKILL.md</div>
                    {bodyLines.join('\n')}
                  </div>

                  {/* scripts → tools */}
                  <div
                    style={{
                      flex: 'none',
                      opacity: toolIn,
                      transform: `translateY(${(1 - toolIn) * 4}px)`,
                      fontFamily: mono,
                      fontSize: 10,
                      color: MUTED,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    tools: <span style={{ color: WARM }}>render.py</span>
                  </div>

                  {/* observation */}
                  <div
                    style={{
                      flex: 'none',
                      opacity: obsIn,
                      transform: `translateY(${(1 - obsIn) * 4}px)`,
                      fontFamily: mono,
                      fontSize: 10,
                      color: TEAL,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    observation: output.pdf ✓
                  </div>
                </>
              )}
            </div>
            <span style={{ marginTop: 'auto', fontFamily: mono, fontSize: 10, color: MUTED }}>
              {tr(locale, '按需加载 · 不撑爆上下文', 'load on demand · keeps context lean')}
            </span>
          </Column>
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: mono,
              fontSize: 11,
              letterSpacing: 1,
              color: MUTED,
              flex: 'none',
            }}
          >
            run
          </span>
          {events.map((event) => {
            const t = reveal(frame, event.at, 14);
            return (
              <span
                key={event.text}
                style={{
                  opacity: t,
                  transform: `translateY(${(1 - t) * 4}px)`,
                  fontFamily: mono,
                  fontSize: 10,
                  color: event.color,
                  background: PANEL,
                  border: `1px solid ${event.color}33`,
                  borderRadius: 6,
                  padding: '3px 7px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}
              >
                {event.text}
              </span>
            );
          })}
          <span
            style={{
              marginLeft: 'auto',
              fontFamily: mono,
              fontSize: 10,
              color: stage === 4 ? ACCENT : MUTED,
              opacity: stage === 4 ? 1 : 0.5,
              whiteSpace: 'nowrap',
              flex: 'none',
            }}
          >
            {tr(locale, 'compose: tools 5.1 · MCP 5.5', 'compose: tools 5.1 · MCP 5.5')}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            lineHeight: 1.4,
            color: '#C9D2E0',
            flex: 'none',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: dotColor,
              flex: 'none',
            }}
          />
          <span style={{ minWidth: 0 }}>{caption}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
