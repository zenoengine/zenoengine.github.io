---
title: Vim에서 실행 취소와 다시 실행
description: u와 Ctrl+r. 시간을 지정해 되돌리기와, 파일을 닫았다 열어도 실행 취소가 되는 설정까지.
date: 2015-11-01 20:46:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-undo-redo
original: https://zenoahn.tistory.com/7
---

일반 모드에서 누릅니다.

| 키 | 동작 |
| --- | --- |
| `u` | 실행 취소 |
| `Ctrl+r` | 다시 실행 |
| `3u` | 세 번 실행 취소 |

> `Ctrl+z`는 실행 취소가 아니라 Vim을 잠시 멈추고 셸로 나가는 키입니다. 편집 화면이 사라졌다면 셸에서 `fg`를 입력해 돌아옵니다.
{: .warning}

## 시간으로 되돌리기

몇 번을 눌러야 할지 모를 때는 시간을 지정합니다.

| 명령 | 동작 |
| --- | --- |
| `:earlier 10m` | 10분 전 상태로 |
| `:later 10m` | 다시 10분 뒤 상태로 |
| `:earlier 1f` | 마지막으로 저장한 상태로 |

실행 취소를 한 다음 새로 입력하면, `Ctrl+r`로는 취소하기 전 내용으로 돌아갈 수 없습니다. 그래도 Vim은 그 내용을 버리지 않습니다. `g-`와 `g+`를 누르면 입력한 시간 순서대로 모든 상태를 오갈 수 있습니다.

## 파일을 닫은 뒤에도 실행 취소하기

기본 설정에서는 Vim을 끄면 실행 취소 기록도 사라집니다. `~/.vimrc`에 다음을 추가하면 파일을 다시 열어도 `u`가 이어집니다.

```vim
if !isdirectory($HOME . '/.vim/undo')
  call mkdir($HOME . '/.vim/undo', 'p', 0700)
endif
set undofile
set undodir=~/.vim/undo
```

`undodir`을 정하지 않으면 편집한 파일 옆에 `.파일이름.un~` 파일이 하나씩 생기므로, 한곳에 모으는 편이 깔끔합니다.
