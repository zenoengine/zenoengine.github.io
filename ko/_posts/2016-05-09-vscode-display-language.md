---
title: VS Code 표시 언어를 영어로 바꾸기
description: 한글로 나오는 Visual Studio Code의 메뉴와 명령을 영어로 되돌리는 방법. 명령 팔레트와 설정 파일 두 가지.
date: 2016-05-09 00:48:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: vscode-display-language
original: https://zenoahn.tistory.com/22
---

VS Code가 한국어를 지원하면서 메뉴와 명령이 한글로 바뀌었습니다. 반가운 일이지만, 영어로 된 문서나 답변을 보며 따라 할 때는 영어 메뉴가 편합니다.

## 명령 팔레트에서 바꾸기

1. `F1` 또는 `Ctrl+Shift+P`로 명령 팔레트를 엽니다.
2. **표시 언어 구성**(Configure Display Language)을 입력합니다.
3. 목록에서 **English (en)**를 고르고 다시 시작합니다.

한국어로 돌아가려면 같은 자리에서 **한국어 (ko)**를 고릅니다. 목록에 없으면 확장에서 [Korean Language Pack](https://marketplace.visualstudio.com/items?itemName=MS-CEINTL.vscode-language-pack-ko)을 먼저 설치합니다.

## 설정 파일로 바꾸기

명령 팔레트에서 **Preferences: Configure Runtime Arguments**를 실행하면 `argv.json`이 열립니다. `locale` 값을 바꾸고 다시 시작합니다.

```json
{
  "locale": "en"
}
```

한 번만 영어로 띄워 보고 싶다면 실행할 때 지정합니다.

```bash
code --locale=en
```

참고: [VS Code 문서, Display Language](https://code.visualstudio.com/docs/configure/locales)

## 2016년에는

이 글을 처음 쓴 2016년 5월에는 업데이트 뒤에 명령까지 한글로 입력해야 했습니다. `ext install` 대신 `확장: 확장 설치`라고 쳐야 했고, 그래서 설치할 때마다 언어부터 영어로 바꾸곤 했습니다. 설정 파일도 `argv.json`이 아니라 `locale.json`이었습니다. 이 파일을 안내하는 글을 보았다면 오래된 방법입니다.

![locale.json 파일에 locale 값이 en-US로 적혀 있는 2016년의 VS Code](/images/vscode-display-language/locale-json.webp){: width="814" height="142"}
*2016년의 설정 파일. 여기의 `en-US`를 `en`으로 바꾸면 영어 메뉴로 돌아왔습니다.*
