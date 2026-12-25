---
title: Showing line numbers in Vim
description: Commands to turn line numbers on and off, how to keep them on, relative line numbers, and how to jump straight to a line.
date: 2016-01-27 15:33:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-line-numbers
original: https://zenoahn.tistory.com/19
---

Type these in normal mode.

| Command | Action |
| --- | --- |
| `:set number` or `:set nu` | Show line numbers |
| `:set nonumber` or `:set nonu` | Hide them |
| `:set nu!` | Toggle them on or off |

```text
  1 #include <stdio.h>
  2
  3 int main(void)
  4 {
  5     puts("hello");
```

## Keep them on

These commands only affect the Vim session you have open. To keep line numbers on, add one line to your config file, `~/.vimrc`.

```vim
set number
```

## Relative line numbers

With `:set relativenumber`, each line shows how far it is from the current line. If you turn on `number` as well, only the current line shows its real number.

```text
  2 #include <stdio.h>
  1
3   int main(void)
  1 {
  2     puts("hello");
```

This is handy for commands that take a count, such as `3j` to move down three lines or `2dd` to delete two lines, because you don't have to count the lines yourself.

## Jump to a line

| Command | Action |
| --- | --- |
| `:42` or `42G` | Go to line 42 |
| `gg` / `G` | Go to the first / last line |
| `vim +42 main.c` | Open the file at line 42 from the shell |

When a compiler error says `main.c:42`, you can go straight to that line.

Reference: [How to show line numbers in vi / vim](https://www.cyberciti.biz/faq/vi-show-line-numbers/)
