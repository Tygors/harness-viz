import type { AtomDef } from '../types';

// 真实抓取自 kaggle/atoms/5.5-mcp（stdio JSON-RPC 会话）→ notebook/notebook.json
export const mcpCapture = {
  protocolVersion: '2025-06-18',
  serverName: 'harness-viz-filesystem',
  tools: ['read_file', 'list_dir', 'run_tests'],
  call: { name: 'read_file', path: 'auth.py', content: 'def parse_token_str(token):' },
};

export const def: AtomDef = {
  slug: 'mcp',
  num: '5.5',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2, 4, 5, 6, 7, 8] },
    { from: 95, at: 145, lines: [10, 11, 12] },
    { from: 180, at: 225, lines: [14, 15] },
    { from: 250, at: 285, lines: [17, 18, 19, 20] },
  ],
  text: {
    zh: {
      title: 'MCP：给工具一个统一插座',
      subtitle:
        'MCP（Model Context Protocol）把「应用 × 工具」的 N×M 适配收敛成「一个 client + 一个协议」：host 用 JSON-RPC 连各个 MCP server，先握手、再发现 tools/resources/prompts，最后 tools/call 调用，结果回到模型上下文。（协议帧来自真实 stdio 会话：protocol 2025-06-18，见 notebook.json）',
      tags: ['mcp', 'protocol', 'json-rpc', 'tools', 'agent'],
      refs: [
        {
          label: 'MCP · Introduction',
          href: 'https://modelcontextprotocol.io/introduction',
        },
        {
          label: 'MCP · Specification',
          href: 'https://modelcontextprotocol.io/specification/latest',
        },
      ],
      code: `from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

# 一个标准协议连任意 MCP server：filesystem / github / postgres
params = StdioServerParameters(
    command="npx",
    args=["-y", "@modelcontextprotocol/server-filesystem", "/repo"],
)

async with stdio_client(params) as (read, write):   # transport: stdio（或 Streamable HTTP）
    async with ClientSession(read, write) as session:
        await session.initialize()                    # JSON-RPC 握手 + capabilities

        tools = await session.list_tools()            # 发现：名字 + JSON schema
        # [Tool(name="read_file", inputSchema={...}), ...]

        result = await session.call_tool(             # JSON-RPC tools/call
            "read_file", {"path": "auth.py"},
        )
        # result.content -> [TextContent("def parse_token_str(...)")]`,
      notes: [
        '以前每个 host 都要为每个工具各写一套对接（N×M）；MCP 让 host 只需实现一个 client，按同一协议连所有 server（N+M）',
        '连接走 JSON-RPC 2.0（stdio 或 Streamable HTTP）；initialize 交换协议版本和 capabilities，server 声明自己有哪些能力',
        '发现：tools/list 拿回工具名 + JSON schema——和 5.1 的 tools 数组同构，只是变成标准化、可跨进程 / 跨语言',
        '调用：tools/call 带 name + arguments，server 执行并回 content 块；结果作为 observation 回到模型上下文，server 还能提供 resources / prompts',
      ],
      outputs: [
        'host × tool = N×M 套适配\nMCP: 1 个 client · N + M',
        `→ initialize {protocolVersion:"${mcpCapture.protocolVersion}"}\n← serverInfo "${mcpCapture.serverName}" · tools/resources/prompts`,
        `→ tools/list\n← [${mcpCapture.tools.join(', ')}]  (JSON schema)`,
        `→ tools/call ${mcpCapture.call.name} {path:"${mcpCapture.call.path}"}\n← content: "${mcpCapture.call.content}"`,
      ],
    },
    en: {
      title: 'MCP: one socket for every tool',
      subtitle:
        'MCP (Model Context Protocol) collapses the N×M "app × tool" matrix into one client + one protocol: the host speaks JSON-RPC to each MCP server — handshake, discover tools/resources/prompts, then tools/call — and the result returns to the model context. (Frames captured from a real stdio session: protocol 2025-06-18; see notebook.json.)',
      tags: ['mcp', 'protocol', 'json-rpc', 'tools', 'agent'],
      refs: [
        {
          label: 'MCP · Introduction',
          href: 'https://modelcontextprotocol.io/introduction',
        },
        {
          label: 'MCP · Specification',
          href: 'https://modelcontextprotocol.io/specification/latest',
        },
      ],
      code: `from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

# one standard protocol to any MCP server: filesystem / github / postgres
params = StdioServerParameters(
    command="npx",
    args=["-y", "@modelcontextprotocol/server-filesystem", "/repo"],
)

async with stdio_client(params) as (read, write):   # transport: stdio (or Streamable HTTP)
    async with ClientSession(read, write) as session:
        await session.initialize()                    # JSON-RPC handshake + capabilities

        tools = await session.list_tools()            # discovery: name + JSON schema
        # [Tool(name="read_file", inputSchema={...}), ...]

        result = await session.call_tool(             # JSON-RPC tools/call
            "read_file", {"path": "auth.py"},
        )
        # result.content -> [TextContent("def parse_token_str(...)")]`,
      notes: [
        'Before, every host wrote custom glue for every tool (N×M). MCP lets a host implement one client and reach all servers over one protocol (N+M)',
        'The link is JSON-RPC 2.0 (stdio or Streamable HTTP); initialize exchanges protocol version and capabilities — the server declares what it supports',
        'Discovery: tools/list returns names + JSON schemas — the same tools array as 5.1, now standardized and cross-process / cross-language',
        'Call: tools/call carries name + arguments; the server runs it and returns content blocks; the result becomes an observation in context, and servers can also expose resources / prompts',
      ],
      outputs: [
        'host × tool = N×M adapters\nMCP: 1 client · N + M',
        `→ initialize {protocolVersion:"${mcpCapture.protocolVersion}"}\n← serverInfo "${mcpCapture.serverName}" · tools/resources/prompts`,
        `→ tools/list\n← [${mcpCapture.tools.join(', ')}]  (JSON schema)`,
        `→ tools/call ${mcpCapture.call.name} {path:"${mcpCapture.call.path}"}\n← content: "${mcpCapture.call.content}"`,
      ],
    },
  },
};
