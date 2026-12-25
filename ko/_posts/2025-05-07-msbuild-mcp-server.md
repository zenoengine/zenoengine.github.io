---
title: "msbuild-mcp-server: AI 에이전트에게 빌드 맡기기"
description: 코드를 고친 AI 에이전트가 직접 MSBuild를 실행하고 오류를 읽어 다시 고치게 하는 MCP 서버를 만들었습니다. 설치 방법과 동작 방식을 소개합니다.
date: 2025-05-07 00:20:00 +0900
updated: 2026-12-25
tags: [llm, dev-tools]
ref: msbuild-mcp-server
original: https://zenoahn.tistory.com/134
---

AI 코딩 도구는 점점 똑똑해지고 있지만, 조금 쓰다 보면 **빌드가 되는지 확인하지 않은 코드**를 내놓습니다. 결국 사람이 빌드해 보고 오류를 복사해서 다시 붙여 넣습니다. 내가 왜 매번 이걸 하고 있을까요?

그래서 에이전트가 직접 빌드하게 해 주는 [msbuild-mcp-server](https://github.com/zenoengine/msbuild-mcp-server)를 만들었습니다.

{% include fig/build-loop.svg %}

MCP(Model Context Protocol)는 AI 에이전트에 도구를 연결하는 표준입니다. 이 서버를 등록하면 에이전트가 쓸 수 있는 도구에 "MSBuild로 빌드하기"가 추가됩니다. `.sln`, `.vcxproj`, `.csproj`를 빌드할 수 있어 C++과 C# 프로젝트, 언리얼 엔진 프로젝트에도 쓸 수 있습니다.

## 준비

- Windows와 Visual Studio, 또는 Visual Studio Build Tools
- [uv](https://docs.astral.sh/uv/getting-started/installation/): Python 도구를 설치하지 않고 바로 실행해 줍니다.

MSBuild의 위치는 서버가 알아서 찾습니다.

## 등록하기

쓰는 도구의 MCP 설정에 추가합니다.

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

| 도구 | 설정 파일 |
| --- | --- |
| Cursor | `~/.cursor/mcp.json` 또는 프로젝트의 `.cursor/mcp.json` |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` |
| VS Code | 프로젝트의 `.vscode/mcp.json` |

VS Code는 `mcpServers` 대신 `servers`라는 이름을 씁니다.

Cursor에서는 **Cursor Settings > MCP**의 **Add new global MCP server**를 누르면 이 파일이 열립니다. 저장하면 목록에 `msbuild-mcp-server`와 `build_msbuild_project` 도구가 나타납니다.

![Cursor Settings의 MCP Servers 목록. msbuild-mcp-server가 켜져 있다](/images/msbuild-mcp-server/cursor-settings.webp){: width="1200" height="254"}

## 써 보기

에이전트에게 말로 부탁합니다.

> `C:/Projects/MyGame/MyGame.sln`을 `Development Editor|Win64`로 빌드하고, 오류가 있으면 고쳐 줘.

에이전트는 이런 값으로 도구를 부릅니다.

```json
{
  "project_path": "C:/Projects/MyGame/MyGame.sln",
  "configuration": "Development Editor",
  "platform": "Win64"
}
```

실패하면 오류가 있는 줄만 앞에 모아 돌려줍니다. 긴 빌드 기록에서 무엇을 고쳐야 하는지 에이전트가 바로 찾을 수 있습니다.

```text
Build failed with errors.
Filtered Errors:
Main.cpp(42,5): error C2143: syntax error: missing ';' before 'return'
...
```

에이전트는 이것을 읽고 코드를 고친 다음 다시 빌드합니다. 성공할 때까지 사람이 끼어들지 않아도 됩니다.

구성과 플랫폼 말고도 병렬 빌드에 쓸 CPU 수, NuGet 복원, 추가 인자를 정할 수 있습니다.

## 매번 말하지 않으려면

"코드를 고치면 항상 빌드해서 확인할 것"이라고 규칙 파일에 적어 두면 됩니다. Cursor는 `.cursor/rules`, 다른 도구는 `AGENTS.md` 같은 파일을 읽습니다. 솔루션의 경로와 자주 쓰는 구성도 함께 적어 두면 에이전트가 헤매지 않습니다.

빌드가 된다고 해서 맞는 코드는 아닙니다. 하지만 컴파일도 되지 않는 코드를 사람이 검사하는 일은 없앨 수 있습니다. 단순한 아이디어에서 시작한 프로젝트이니, 써 보고 불편한 점이 있으면 [이슈](https://github.com/zenoengine/msbuild-mcp-server/issues)로 알려 주세요.
