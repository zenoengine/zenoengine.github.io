---
title: Installing Vim plugins on CentOS
description: How I installed NERDTree with Vundle when I was new to Vim, plus the simpler way I would choose today.
date: 2015-11-01 19:28:00 +0900
updated: 2026-12-25
tags: [vim, linux]
ref: vim-plugins-on-centos
original: https://zenoahn.tistory.com/6
---

I was using Vim for the first time and wanted something like a file tree, so I went looking for plugins. These are my notes on installing NERDTree, which was number one in the [plugin rankings](/en/vim-plugin-rankings/), on CentOS 7.

First, install Vim and Git.

```bash
sudo yum install vim git
```

> CentOS 7 reached end of life on June 30, 2024. Since then, `yum` fails with `Could not resolve host: mirrorlist.centos.org`. If you have to keep using it, point the repositories at the archive (vault). There are no more security updates, so for a new installation Rocky Linux or AlmaLinux is a better choice.
>
> ```bash
> sudo sed -i \
>   -e 's|^mirrorlist=|#mirrorlist=|' \
>   -e 's|^#baseurl=http://mirror.centos.org|baseurl=https://vault.centos.org|' \
>   /etc/yum.repos.d/CentOS-*.repo
> ```
{: .note}

## If you don't have ~/.vim

The NERDTree instructions say to run `git clone` inside `~/.vim/bundle`, but my machine had no `~/.vim`. If it's missing, just create it. Plugins only you will use go here, and plugins shared by all users go in `/usr/share/vim/vimfiles`.

```bash
mkdir -p ~/.vim/bundle
```

## Install Vundle

Instead of running `git clone` for each plugin, I first installed Vundle, a plugin manager that takes care of installing and updating them.

```bash
git clone https://github.com/VundleVim/Vundle.vim.git ~/.vim/bundle/Vundle.vim
```

Then list the plugins you want in `~/.vimrc`.

```vim
set nocompatible
filetype off

" Add Vundle to the runtime path and start it
set rtp+=~/.vim/bundle/Vundle.vim
call vundle#begin()

Plugin 'VundleVim/Vundle.vim'
Plugin 'preservim/nerdtree'

" List all plugins above this line
call vundle#end()
filetype plugin indent on

" Open and close the file tree with Ctrl+n
nnoremap <C-n> :NERDTreeToggle<CR>
```

Save the file, reopen Vim, and run `:PluginInstall`. The progress appears in the left window.

![Vim with the list of plugins Vundle is installing in the left window and .vimrc open in the right window](/images/vim-plugins-on-centos/plugin-install.webp){: width="1200" height="582"}
*At first I pasted in the whole example from the Vundle documentation. Entries like L9 and command-t are only there to show the syntax, so you don't need them.*

### Search by name and install

You can also search with `:PluginSearch NERDTree`, move to the line you want, and press `i` to install it.

![Vundle search results with the cursor on The-NERD-tree and a message below saying it was installed](/images/vim-plugins-on-centos/plugin-search.webp){: width="1200" height="582"}

There are two things to know about this method. It only installs the plugin and doesn't write anything to `~/.vimrc`, so you have to add `Plugin 'The-NERD-tree'` yourself. Also, the search results are old versions copied from the scripts on vim.org. It's better to use the GitHub address, as in the example above.

## Using NERDTree

Type `:NERDTreeToggle`, or press the `Ctrl+n` mapping from above, to open the tree.

![Vim with the file tree of the home folder open on the left](/images/vim-plugins-on-centos/nerdtree.webp){: width="1200" height="582"}

To begin with, `Ctrl+w w` for switching between windows is all you need to know.

| Key | Action |
| --- | --- |
| `Ctrl+w w` | Switch between the tree and the editing window |
| `o` or `Enter` | Open a file or expand a folder |
| `i` / `s` | Open in a horizontal / vertical split |
| `t` | Open in a new tab |
| `m` | Menu for creating, moving, and deleting files |
| `I` | Show or hide hidden files |
| `?` | Help |

## If I did it again today

Since Vim 8, you don't need a plugin manager. Put a plugin under `~/.vim/pack/<any name>/start/` and Vim loads it automatically at startup.

```bash
git clone https://github.com/preservim/nerdtree.git ~/.vim/pack/vendor/start/nerdtree
vim -u NONE -c "helptags ~/.vim/pack/vendor/start/nerdtree/doc" -c q
```

CentOS 7 comes with Vim 7.4, so this doesn't work there. You can check your version with `vim --version`. If you have several plugins and want to update them all at once, [vim-plug](https://github.com/junegunn/vim-plug) works much like Vundle and is faster.
