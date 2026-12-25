---
title: 언리얼 에디터 언어 바꾸기
description: 언리얼 에디터의 메뉴를 한국어나 영어로 바꾸는 방법과, 메뉴는 한국어로 두고 노드 이름만 영어로 보는 설정.
date: 2016-12-22 13:57:00 +0900
updated: 2026-12-25
tags: [unreal-engine]
ref: ue4-editor-language
original: https://zenoahn.tistory.com/34
---

## 메뉴에서 바꾸기

1. **편집 > 에디터 개인설정**(Edit > Editor Preferences)을 엽니다.
2. 왼쪽 **일반** 아래의 **지역 & 언어**(Region & Language)를 고릅니다.
3. **에디터 언어**(Editor Language)를 바꿉니다. 대부분 바로 적용됩니다.

영어로 바꾼 뒤 되돌리려면 괄호 안의 영어 이름을 따라가면 됩니다.

## 노드 이름만 영어로 보기

메뉴는 한국어가 편하지만 블루프린트 노드는 영어인 편이 검색하고 자료를 따라 하기 좋습니다. 같은 화면에 이 둘을 나누는 옵션이 있습니다.

- **Use Localized Graph Editor Nodes and Pins**: 끄면 블루프린트 노드와 핀이 영어로 나옵니다.
- **Use Localized Property Names**: 끄면 디테일 패널의 속성 이름이 영어로 나옵니다.

## 한 번만 다른 언어로 열기

실행할 때 `-culture`를 붙이면 설정을 바꾸지 않고 그 언어로 엽니다. 번역에 따라 화면이 어떻게 달라지는지 확인할 때 씁니다.

```bat
UnrealEditor.exe MyProject.uproject -culture=en
```

언리얼 엔진 4에서는 실행 파일 이름이 `UE4Editor.exe`입니다.
