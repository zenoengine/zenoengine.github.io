---
title: Opening a folder in the file manager from the terminal
description: Commands that open the current folder in a GUI. xdg-open and nautilus on Ubuntu, plus macOS, Windows and WSL.
date: 2019-04-12 23:36:00 +0900
updated: 2026-12-25
tags: [linux]
ref: open-folder-from-terminal
original: https://zenoahn.tistory.com/97
---

Sometimes you are working in a terminal and want to see the current folder in a file manager. On Ubuntu (GNOME), the file manager is `nautilus`.

```bash
nautilus ~/Downloads
```

`xdg-open` opens things with whatever program suits your desktop environment. It works outside GNOME too, and it opens files and web addresses as well as folders.

```bash
xdg-open .
xdg-open report.pdf
```

On recent versions of Ubuntu and Debian, you can just type `open`. The `xdg-utils` package links `open` to `xdg-open`.

## Commands by operating system

| Environment | Open the current folder |
| --- | --- |
| Linux | `xdg-open .` |
| macOS | `open .` |
| Windows (cmd, PowerShell) | `explorer .` |
| WSL | `explorer.exe .` |

## When the terminal is blocked or flooded with messages

If you run `nautilus` directly, the terminal may wait until you close the window, or warnings may appear. Discard the output and run it in the background.

```bash
nautilus . > /dev/null 2>&1 &
```

Reference: [Ask Ubuntu, How to open a folder with GUI from terminal](https://askubuntu.com/questions/265641/how-to-open-a-folder-with-gui-from-terminal)
