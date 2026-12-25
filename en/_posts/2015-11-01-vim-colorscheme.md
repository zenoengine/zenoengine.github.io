---
title: Changing the Vim color scheme
description: How to pick a built-in color scheme, how to download and apply one like molokai, and what to check when the colors look wrong.
date: 2015-11-01 20:53:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-colorscheme
original: https://zenoahn.tistory.com/8
---

## Start with the built-in ones

Vim comes with several color schemes. Type `:colorscheme` followed by a space and press `Ctrl+d` to list them, or press `Tab` to step through them one by one.

```vim
:colorscheme desert
```

Vim 9 also includes newer color schemes such as `habamax` and `retrobox`, so one of these may be all you need.

## Download and apply one

If none of them appeal to you, browse the previews at [vimcolorschemes](https://vimcolorschemes.com/). I went with [molokai](https://github.com/tomasr/molokai). Put the downloaded `.vim` file in `~/.vim/colors`.

```bash
mkdir -p ~/.vim/colors
mv molokai.vim ~/.vim/colors/
```

Add it to `~/.vimrc` and it will be applied every time you open Vim.

```vim
syntax on
set background=dark
colorscheme molokai
```

> At first I put the file in `/usr/share/vim/vim74/colors`. That works, but it needs administrator rights, and the setting breaks when Vim is upgraded because the folder name (`vim74`) changes. If you're the only user, your home folder is a better place.
{: .note}

## If the colors look wrong

First check how many colors the terminal reports.

```vim
:echo &t_Co
```

If you see `8` instead of `256`, the `TERM` value is often the cause. Run `echo $TERM` in the shell and check that it prints `xterm-256color`. If your terminal supports 24-bit color, add `set termguicolors` to `~/.vimrc` to see the color scheme in its original colors.
