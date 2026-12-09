import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'skills',
  num: '5.6',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2, 4, 5, 6, 7, 8] },
    { from: 90, at: 140, lines: [10, 11] },
    { from: 180, at: 225, lines: [13, 14, 15, 16] },
    { from: 250, at: 285, lines: [17, 18] },
  ],
  text: {
    zh: {
      title: 'Skill / 插件：把能力打包',
      subtitle:
        '工具是单个函数，MCP 是一条连接；Skill 把「指令 + 脚本 + 资源」打成一个可复用的能力包，并渐进加载：平时上下文里只有名字和一句描述，命中任务才读 SKILL.md 正文和自带脚本。',
      tags: ['skill', 'plugin', 'progressive disclosure', 'agent', 'context'],
      refs: [
        {
          label: 'Agent Skills (anthropics/skills)',
          href: 'https://github.com/anthropics/skills',
        },
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `from pathlib import Path
import yaml

# 一个 skill = 一个文件夹：SKILL.md（元数据 + 玩法）+ scripts/ + 资源
def discover(skills_dir):
    for p in Path(skills_dir).glob("*/SKILL.md"):
        meta = yaml.safe_load(front_matter(p))   # name, description
        yield Skill(name=meta["name"], desc=meta["description"], dir=p.parent)

# 渐进披露：上下文里只放 name + description（很便宜）
context += [f"{s.name}: {s.desc}" for s in skills]

if model.picks("pdf-report"):
    s = skills["pdf-report"]
    context += read(s.dir / "SKILL.md")          # 正文按需进入上下文
    tools = bind_scripts(s.dir / "scripts")      # 自带脚本 → 可调用工具
    result = run(s.playbook, tools, task)        # 像普通工具一样执行
    context += result                            # observation 回到循环`,
      notes: [
        '一个 skill 就是一个文件夹：SKILL.md（front-matter 里的 name/description + 正文玩法）+ 可选 scripts/ 与资源；它是可复用的「能力包」，不只是单个函数',
        '渐进披露：上下文里长期只放 name + description（很便宜）；完整 SKILL.md 与文件按需才读，避免撑爆上下文',
        '模型判断任务匹配后，宿主才读 SKILL.md 正文、把 scripts/ 绑定成可调用工具——指令与工具一起进入上下文',
        'skill 用自己的工具跑玩法，结果作为 observation 回到循环；skill 能组合工具（5.1）与 MCP（5.5），插件再把 skill / 命令 / 子代理打包',
      ],
      outputs: [
        'discover → 3 skills\n• pdf-report · data-cleanup · brand-voice',
        'context += 3 × "name: description"\nmetadata only · cheap',
        'pick = pdf-report\n+ SKILL.md body\n+ tools: render.py',
        'run playbook → output.pdf\nobservation → context · trace',
      ],
    },
    en: {
      title: 'Skills / plugins: packaging an ability',
      subtitle:
        'A tool is one function; MCP is a connection; a Skill packages instructions + scripts + assets into one reusable ability, loaded progressively: only the name and a one-line description sit in context until a task matches, then the SKILL.md body and bundled scripts load.',
      tags: ['skill', 'plugin', 'progressive disclosure', 'agent', 'context'],
      refs: [
        {
          label: 'Agent Skills (anthropics/skills)',
          href: 'https://github.com/anthropics/skills',
        },
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `from pathlib import Path
import yaml

# a skill = a folder: SKILL.md (metadata + playbook) + scripts/ + assets
def discover(skills_dir):
    for p in Path(skills_dir).glob("*/SKILL.md"):
        meta = yaml.safe_load(front_matter(p))   # name, description
        yield Skill(name=meta["name"], desc=meta["description"], dir=p.parent)

# progressive disclosure: context carries only name + description (cheap)
context += [f"{s.name}: {s.desc}" for s in skills]

if model.picks("pdf-report"):
    s = skills["pdf-report"]
    context += read(s.dir / "SKILL.md")          # body enters context on demand
    tools = bind_scripts(s.dir / "scripts")      # bundled scripts -> tools
    result = run(s.playbook, tools, task)        # executes like a tool call
    context += result                            # observation back into the loop`,
      notes: [
        'A skill is just a folder: SKILL.md (front-matter name/description + the playbook body) plus optional scripts/ and assets — a reusable ability pack, not a single function',
        'Progressive disclosure: context carries only name + description (cheap); the full SKILL.md and files are read on demand, so they never blow up context',
        'Once the model judges the task matches, the host reads the SKILL.md body and binds scripts/ into callable tools — instructions and tools enter context together',
        'The skill runs its playbook with its own tools; the result returns to the loop as an observation. Skills compose tools (5.1) and MCP (5.5); a plugin bundles skills, commands, and subagents',
      ],
      outputs: [
        'discover → 3 skills\n• pdf-report · data-cleanup · brand-voice',
        'context += 3 × "name: description"\nmetadata only · cheap',
        'pick = pdf-report\n+ SKILL.md body\n+ tools: render.py',
        'run playbook → output.pdf\nobservation → context · trace',
      ],
    },
  },
};
