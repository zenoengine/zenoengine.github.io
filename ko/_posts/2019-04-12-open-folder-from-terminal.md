---
title: 터미널에서 파일 탐색기로 폴더 열기
description: 우분투의 xdg-open과 nautilus, 그리고 macOS, Windows, WSL에서 지금 폴더를 GUI로 여는 명령.
date: 2019-04-12 23:36:00 +0900
updated: 2026-12-25
tags: [linux]
ref: open-folder-from-terminal
original: https://zenoahn.tistory.com/97
---

터미널에서 작업하다가 지금 있는 폴더를 파일 탐색기로 보고 싶을 때가 있습니다. 우분투(GNOME)의 파일 탐색기는 `nautilus`입니다.

```bash
nautilus ~/Downloads
```

`xdg-open`은 데스크톱 환경에 맞는 프로그램으로 열어 줍니다. GNOME이 아니어도 되고, 폴더뿐 아니라 파일과 웹 주소도 엽니다.

```bash
xdg-open .
xdg-open report.pdf
```

요즘 우분투와 데비안에서는 `open`이라고만 써도 됩니다. `xdg-utils` 패키지가 `open`을 `xdg-open`으로 연결해 둡니다.

## 운영체제별 명령

| 환경 | 지금 폴더 열기 |
| --- | --- |
| 리눅스 | `xdg-open .` |
| macOS | `open .` |
| Windows (cmd, PowerShell) | `explorer .` |
| WSL | `explorer.exe .` |

## 터미널이 묶이거나 메시지가 쏟아질 때

`nautilus`를 직접 실행하면 창을 닫을 때까지 터미널이 기다리거나 경고 메시지가 나올 수 있습니다. 출력을 버리고 뒤에서 실행하면 됩니다.

```bash
nautilus . > /dev/null 2>&1 &
```

참고: [Ask Ubuntu, How to open a folder with GUI from terminal](https://askubuntu.com/questions/265641/how-to-open-a-folder-with-gui-from-terminal)
