---
title: Vim 색 구성표 바꾸기
description: 내장된 색 구성표를 고르는 방법, molokai 같은 색 구성표를 내려받아 적용하는 방법, 색이 이상할 때 확인할 것.
date: 2015-11-01 20:53:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-colorscheme
original: https://zenoahn.tistory.com/8
---

## 내장된 것부터 보기

Vim에는 색 구성표가 여러 개 들어 있습니다. `:colorscheme` 뒤에 한 칸 띄우고 `Ctrl+d`를 누르면 목록이 나오고, `Tab`으로 하나씩 고를 수 있습니다.

```vim
:colorscheme desert
```

Vim 9에는 `habamax`, `retrobox` 같은 새 색 구성표도 들어 있어서, 여기서 고르는 것으로 충분할 수도 있습니다.

## 내려받아 적용하기

마음에 드는 것이 없다면 [vimcolorschemes](https://vimcolorschemes.com/)에서 미리 보고 고릅니다. 저는 [molokai](https://github.com/tomasr/molokai)를 골랐습니다. 내려받은 `.vim` 파일을 `~/.vim/colors`에 넣습니다.

```bash
mkdir -p ~/.vim/colors
mv molokai.vim ~/.vim/colors/
```

`~/.vimrc`에 적어 두면 Vim을 열 때마다 적용됩니다.

```vim
syntax on
set background=dark
colorscheme molokai
```

> 처음에는 `/usr/share/vim/vim74/colors`에 넣었습니다. 되기는 하지만 관리자 권한이 필요하고, Vim 버전이 올라가면 폴더 이름(`vim74`)이 바뀌어 설정이 풀립니다. 혼자 쓴다면 홈 폴더에 두는 편이 낫습니다.
{: .note}

## 색이 이상하게 보인다면

터미널이 알려 준 색 개수를 먼저 확인합니다.

```vim
:echo &t_Co
```

`256`이 아니라 `8`이 나오면 `TERM` 값이 원인일 때가 많습니다. 셸에서 `echo $TERM`이 `xterm-256color`인지 확인합니다. 24비트 색을 지원하는 터미널이라면 `~/.vimrc`에 `set termguicolors`를 넣어 색 구성표의 원래 색을 그대로 볼 수 있습니다.
