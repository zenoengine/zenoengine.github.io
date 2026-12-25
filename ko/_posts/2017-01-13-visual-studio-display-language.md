---
title: Visual Studio 표시 언어 바꾸기
description: Visual Studio의 메뉴를 영어나 다른 언어로 바꾸는 방법. 2017 이후 버전과 2015의 언어 팩 설치가 다릅니다.
date: 2017-01-13 17:53:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: visual-studio-display-language
original: https://zenoahn.tistory.com/40
---

오류 메시지를 검색하거나 영어 문서를 따라 할 때는 Visual Studio도 영어인 편이 편합니다. 언어 팩을 설치한 다음 옵션에서 고르면 됩니다.

## 1. 언어 팩 설치

### Visual Studio 2017 이후

1. **Visual Studio Installer**를 실행하고 설치된 버전의 **수정**을 누릅니다.
2. **언어 팩** 탭에서 **영어**를 선택하고 설치합니다.

### Visual Studio 2015

언어 팩을 따로 내려받습니다. 당시 한국어 다운로드 페이지에서는 영어를 골라도 한국어 언어 팩이 받아지는 문제가 있었습니다. [영어 페이지](https://www.microsoft.com/en-us/download/details.aspx?id=48157)로 들어가서 받으면 됩니다.

## 2. 언어 고르기

**도구 > 옵션 > 환경 > 국가별 설정**에서 언어를 고르고 다시 시작합니다. 영어 메뉴에서는 **Tools > Options > Environment > International Settings**입니다. 한국어로 되돌릴 때 필요하니 기억해 두면 좋습니다.

## 컴파일러 메시지까지 영어로

메뉴를 바꿔도 명령줄에서 `cl`을 직접 실행하면 메시지가 한글로 나올 수 있습니다. 환경 변수 `VSLANG`을 `1033`(영어)으로 지정하면 영어로 나옵니다.

```bat
set VSLANG=1033
cl main.cpp
```
