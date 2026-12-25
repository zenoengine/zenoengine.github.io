---
title: Undo and redo in Vim
description: u and Ctrl+r, plus how to go back by time and how to keep undo working after you close and reopen a file.
date: 2015-11-01 20:46:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-undo-redo
original: https://zenoahn.tistory.com/7
---

Press these in normal mode.

| Key | Action |
| --- | --- |
| `u` | Undo |
| `Ctrl+r` | Redo |
| `3u` | Undo three times |

> `Ctrl+z` is not undo. It suspends Vim and drops you back to the shell. If your editor has disappeared, type `fg` in the shell to return to it.
{: .warning}

## Go back by time

When you don't know how many times to press undo, give a time instead.

| Command | Action |
| --- | --- |
| `:earlier 10m` | Go back to the state 10 minutes ago |
| `:later 10m` | Go forward 10 minutes again |
| `:earlier 1f` | Go back to the last saved state, or to the save before it if nothing has changed since |

If you undo and then type something new, `Ctrl+r` can't bring back the text you had before the undo. Vim doesn't throw it away, though. Press `g-` and `g+` to move through every state in the order you typed it.

## Undo after closing the file

By default, the undo history is lost when you quit Vim. Add the following to `~/.vimrc` and `u` keeps working after you reopen a file.

```vim
if !isdirectory($HOME . '/.vim/undo')
  call mkdir($HOME . '/.vim/undo', 'p', 0700)
endif
set undofile
set undodir=~/.vim/undo
```

If you don't set `undodir`, Vim creates a `.filename.un~` file next to every file you edit, so it's tidier to keep them in one place.
