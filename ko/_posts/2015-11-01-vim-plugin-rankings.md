---
title: Vim 플러그인 순위를 볼 수 있는 곳
description: 실제로 많이 쓰는 Vim 플러그인을 순위로 보여 주는 VimAwesome과, 플러그인을 고르기 전에 확인할 것.
date: 2015-11-01 18:29:00 +0900
updated: 2026-12-25
tags: [vim]
ref: vim-plugin-rankings
original: https://zenoahn.tistory.com/5
---

Vim 플러그인을 처음 고를 때는 다른 사람들이 많이 쓰는 것부터 보는 편이 빠릅니다. [VimAwesome](https://vimawesome.com/)은 GitHub에 공개된 dotfiles(각자 올려 둔 Vim 설정)를 모아, 플러그인마다 몇 명이 쓰는지 세어 순위를 매긴 사이트입니다.

![VimAwesome 첫 화면. The NERD tree, fugitive.vim, Syntastic, ctrlp.vim, surround.vim 순서로 플러그인이 나열되어 있다](/images/vim-plugin-rankings/vimawesome-2015.webp){: width="1140" height="561"}
*2015년 11월 1일의 첫 화면. 사람 아이콘이 사용자 수, 별 아이콘이 GitHub 스타 수입니다.*

그때의 1~5위는 이랬습니다.

| 순위 | 플러그인 | 하는 일 |
| --- | --- | --- |
| 1 | NERDTree | 파일 트리 |
| 2 | fugitive.vim | Vim 안에서 Git 쓰기 |
| 3 | Syntastic | 문법 검사 |
| 4 | ctrlp.vim | 파일, 버퍼, 태그 이름을 대충 쳐도 찾아 주는 검색 |
| 5 | surround.vim | 괄호, 따옴표, 태그로 감싸고 바꾸기 |

## 고르기 전에 확인할 것

이 순위는 오랫동안 쌓인 설정 파일을 센 결과라서, 개발이 멈춘 플러그인도 위쪽에 남아 있습니다. 위 목록에서도 Syntastic은 관리가 끝나 [ALE](https://github.com/dense-analysis/ale)를 대신 권하고, ctrlp.vim은 [새 저장소](https://github.com/ctrlpvim/ctrlp.vim)에서 이어지고 있습니다. 설치하기 전에 저장소에서 두 가지만 확인하면 됩니다.

- 마지막 커밋이 언제인가
- README에 관리가 끝났다는 안내가 있는가

새로 나온 플러그인은 GitHub의 [vim-plugin 토픽](https://github.com/topics/vim-plugin)에서 찾는 편이 낫습니다.

고른 플러그인을 설치하는 과정은 [CentOS에 Vim 플러그인 설치하기](/vim-plugins-on-centos/)에 적어 두었습니다.
