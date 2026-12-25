---
title: Vim 줄 번호 표시하기
description: 줄 번호를 켜고 끄는 명령, 항상 켜 두는 설정, 상대 줄 번호, 원하는 줄로 바로 이동하는 방법.
date: 2016-01-27 15:33:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-line-numbers
original: https://zenoahn.tistory.com/19
---

일반 모드에서 입력합니다.

| 명령 | 동작 |
| --- | --- |
| `:set number` 또는 `:set nu` | 줄 번호 표시 |
| `:set nonumber` 또는 `:set nonu` | 끄기 |
| `:set nu!` | 켜져 있으면 끄고, 꺼져 있으면 켜기 |

```text
  1 #include <stdio.h>
  2
  3 int main(void)
  4 {
  5     puts("hello");
```

## 항상 켜 두기

위 명령은 지금 열려 있는 Vim에만 적용됩니다. 항상 켜 두려면 설정 파일 `~/.vimrc`에 한 줄을 추가합니다.

```vim
set number
```

## 상대 줄 번호

`:set relativenumber`를 켜면 지금 있는 줄을 기준으로 몇 줄 떨어져 있는지 보여 줍니다. `number`와 함께 켜면 현재 줄만 실제 번호로 나옵니다.

```text
  2 #include <stdio.h>
  1
3   int main(void)
  1 {
  2     puts("hello");
```

세 줄 아래로 가는 `3j`, 두 줄을 지우는 `2dd`처럼 숫자를 붙이는 명령을 쓸 때, 줄을 세지 않아도 되어 편합니다.

## 원하는 줄로 이동하기

| 명령 | 동작 |
| --- | --- |
| `:42` 또는 `42G` | 42번째 줄로 |
| `gg` / `G` | 첫 줄 / 마지막 줄로 |
| `vim +42 main.c` | 셸에서 42번째 줄을 보며 열기 |

컴파일 오류가 `main.c:42`처럼 나왔을 때 바로 그 줄로 갈 수 있습니다.

참고: [How to show line numbers in vi / vim](https://www.cyberciti.biz/faq/vi-show-line-numbers/)
