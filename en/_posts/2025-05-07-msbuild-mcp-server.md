---
title: "msbuild-mcp-server: let your AI agent run the build"
description: I made an MCP server that lets an AI agent run MSBuild after changing code, read the errors and fix them. Here is how to install it and how it works.
date: 2025-05-07 00:20:00 +0900
updated: 2026-12-25
tags: [llm, dev-tools]
ref: msbuild-mcp-server
original: https://zenoahn.tistory.com/134
---

AI coding tools keep getting smarter, but use one for a while and it will hand you **code it never checked would build**. In the end a person builds it, copies the errors and pastes them back in. Why am I doing this every time?

So I made [msbuild-mcp-server](https://github.com/zenoengine/msbuild-mcp-server), which lets the agent build for itself.

{% include fig/build-loop.svg %}

MCP (Model Context Protocol) is a standard for connecting tools to AI agents. Once you register this server, "build with MSBuild" is added to the tools the agent can use. It can build `.sln`, `.vcxproj` and `.csproj` files, so it works for C++ and C# projects, and for Unreal Engine projects too.

## Requirements

- Windows with Visual Studio or Visual Studio Build Tools
- [uv](https://docs.astral.sh/uv/getting-started/installation/): runs Python tools directly, without installing them.

The server finds MSBuild on its own.

## Register the server

Add it to the MCP settings of the tool you use.

```json
{
  "mcpServers": {
    "msbuild-mcp-server": {
      "command": "uvx",
      "args": ["msbuild-mcp-server@latest"]
    }
  }
}
```

| Tool | Settings file |
| --- | --- |
| Cursor | `~/.cursor/mcp.json` or `.cursor/mcp.json` in the project |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` |
| VS Code | `.vscode/mcp.json` in the project |

VS Code uses the name `servers` instead of `mcpServers`.

In Cursor, clicking **Add new global MCP server** under **Cursor Settings > MCP** opens this file. After you save it, `msbuild-mcp-server` and its `build_msbuild_project` tool appear in the list.

![MCP Servers list in Cursor Settings with msbuild-mcp-server turned on](/images/msbuild-mcp-server/cursor-settings.webp){: width="1200" height="254"}

## Try it

Ask the agent in plain words.

> Build `C:/Projects/MyGame/MyGame.sln` with `Development Editor|Win64`, and fix any errors.

The agent calls the tool with values like these.

```json
{
  "project_path": "C:/Projects/MyGame/MyGame.sln",
  "configuration": "Development Editor",
  "platform": "Win64"
}
```

If the build fails, the server puts just the lines with errors at the top of its response. The agent can see right away what to fix instead of digging through a long build log.

```text
Build failed with errors.
Filtered Errors:
Main.cpp(42,5): error C2143: syntax error: missing ';' before 'return'
...
```

The agent reads this, fixes the code and builds again. Nobody has to step in until the build succeeds.

Besides the configuration and platform, you can set the number of CPUs for parallel builds, NuGet restore and extra arguments.

## So you don't have to ask every time

Write "always build to check after changing code" in a rules file. Cursor reads `.cursor/rules`, and other tools read files such as `AGENTS.md`. If you also write down the solution path and the configuration you usually use, the agent won't have to guess.

Code that builds isn't necessarily correct. But at least nobody has to review code that doesn't even compile. This project started from a simple idea, so if something bothers you when you use it, please let me know in the [issues](https://github.com/zenoengine/msbuild-mcp-server/issues).
