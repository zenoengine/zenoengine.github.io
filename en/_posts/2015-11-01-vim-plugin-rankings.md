---
title: Where to find Vim plugin rankings
description: VimAwesome ranks Vim plugins by how many people actually use them. Also, what to check before you pick one.
date: 2015-11-01 18:29:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-plugin-rankings
original: https://zenoahn.tistory.com/5
---

When you're choosing Vim plugins for the first time, the quickest way is to start with what other people use. [VimAwesome](https://vimawesome.com/) collects public dotfiles (the Vim settings people upload) from GitHub, counts how many people use each plugin, and ranks them.

![VimAwesome home page listing The NERD tree, fugitive.vim, Syntastic, ctrlp.vim, and surround.vim in that order](/images/vim-plugin-rankings/vimawesome-2015.webp){: width="1140" height="561"}
*The home page on November 1, 2015. The person icon shows the number of users and the star icon shows GitHub stars.*

The top five at the time were:

| Rank | Plugin | What it does |
| --- | --- | --- |
| 1 | NERDTree | File tree |
| 2 | fugitive.vim | Git inside Vim |
| 3 | Syntastic | Syntax checking |
| 4 | ctrlp.vim | Fuzzy search for files, buffers, and tags |
| 5 | surround.vim | Adding and changing surrounding brackets, quotes, and tags |

## What to check before you pick one

The ranking counts config files that have piled up over many years, so plugins that are no longer developed can still sit near the top. Even in the list above, Syntastic is no longer maintained and recommends [ALE](https://github.com/dense-analysis/ale) instead, and ctrlp.vim lives on in a [new repository](https://github.com/ctrlpvim/ctrlp.vim). Before installing a plugin, check two things in its repository.

- When was the last commit?
- Does the README say it is no longer maintained?

For newer plugins, GitHub's [vim-plugin topic](https://github.com/topics/vim-plugin) is a better place to look.

I wrote about installing the plugins you pick in [Installing Vim plugins on CentOS](/en/vim-plugins-on-centos/).
