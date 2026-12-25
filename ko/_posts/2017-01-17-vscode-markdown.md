---
title: VS Code에서 마크다운 미리 보기
description: 확장을 설치하지 않고 마크다운을 미리 보는 단축키와, 문서를 쓸 때 켜 두면 좋은 설정.
date: 2017-01-17 17:12:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: vscode-markdown
original: https://zenoahn.tistory.com/42
---

VS Code에는 마크다운 미리 보기가 들어 있어서 확장을 설치하지 않아도 됩니다. `.md` 파일을 열고 단축키를 누릅니다.

| 단축키 | 동작 |
| --- | --- |
| `Ctrl+Shift+V` | 미리 보기로 바꾸기 |
| `Ctrl+K` 다음 `V` | 옆에 나란히 열기 |

macOS에서는 `Ctrl` 대신 `Cmd`를 누릅니다. `F1`을 누르고 `markdown`을 입력해도 됩니다.

![명령 팔레트에 markdown을 입력해 미리 보기 열기, 소스 표시, 측면에서 미리 보기 열기가 나온 모습](/images/vscode-markdown/command-palette.webp){: width="609" height="114"}

나란히 열면 왼쪽에서 쓰는 대로 오른쪽에 바로 반영되고, 스크롤도 함께 움직입니다.

![왼쪽에는 마크다운 원본, 오른쪽에는 제목과 목록, 표가 그려진 미리 보기](/images/vscode-markdown/side-by-side.webp){: width="900" height="482"}

## 함께 쓰면 좋은 기능

- 이미지 파일을 `Shift`를 누른 채 편집기로 끌어다 놓으면 이미지 문법이 자동으로 입력됩니다.
- `$` 또는 `$$` 사이에 쓴 수식도 미리 보기에 나옵니다.
- 설정에서 `markdown.validate.enabled`를 켜면 없는 파일이나 제목을 가리키는 링크에 밑줄이 생깁니다. 문서가 여러 개일 때 깨진 링크를 찾기 좋습니다.
