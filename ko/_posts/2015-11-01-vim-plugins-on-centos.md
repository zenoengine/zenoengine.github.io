---
title: CentOS에 Vim 플러그인 설치하기
description: Vim을 처음 쓰면서 Vundle로 NERDTree를 설치한 과정. 지금 다시 한다면 고를 더 간단한 방법도 함께 적었습니다.
date: 2015-11-01 19:28:00 +0900
updated: 2026-12-25
tags: [vim, linux]
ref: vim-plugins-on-centos
original: https://zenoahn.tistory.com/6
---

Vim을 처음 써 보는데 파일 트리 같은 기능이 있으면 좋겠다는 생각이 들어 플러그인을 찾아봤습니다. [플러그인 순위](/vim-plugin-rankings/)에서 1위였던 NERDTree를 CentOS 7에 설치한 기록입니다.

우선 Vim과 Git을 설치합니다.

```bash
sudo yum install vim git
```

> CentOS 7은 2024년 6월 30일에 지원이 끝났고, 그 뒤로는 `yum`이 `Could not resolve host: mirrorlist.centos.org` 오류를 냅니다. 계속 써야 한다면 저장소 주소를 보관소(vault)로 바꿉니다. 보안 업데이트는 더 나오지 않으니, 새로 설치한다면 Rocky Linux나 AlmaLinux가 낫습니다.
>
> ```bash
> sudo sed -i \
>   -e 's|^mirrorlist=|#mirrorlist=|' \
>   -e 's|^#baseurl=http://mirror.centos.org|baseurl=https://vault.centos.org|' \
>   /etc/yum.repos.d/CentOS-*.repo
> ```
{: .note}

## ~/.vim이 없다면

NERDTree 설명에는 `~/.vim/bundle` 안에서 `git clone`을 하라고 되어 있는데, 제 컴퓨터에는 `~/.vim`이 없었습니다. 없으면 직접 만들면 됩니다. 혼자 쓸 플러그인은 여기에 두고, 모든 사용자가 함께 쓸 플러그인은 `/usr/share/vim/vimfiles`에 둡니다.

```bash
mkdir -p ~/.vim/bundle
```

## Vundle 설치

플러그인을 하나씩 `git clone` 하는 대신, 설치와 업데이트를 맡아 주는 플러그인 관리자 Vundle을 먼저 설치했습니다.

```bash
git clone https://github.com/VundleVim/Vundle.vim.git ~/.vim/bundle/Vundle.vim
```

그다음 `~/.vimrc`에 쓸 플러그인을 적습니다.

```vim
set nocompatible
filetype off

" Vundle을 찾을 수 있게 경로를 추가하고 시작한다
set rtp+=~/.vim/bundle/Vundle.vim
call vundle#begin()

Plugin 'VundleVim/Vundle.vim'
Plugin 'preservim/nerdtree'

" 플러그인은 모두 이 줄 위에 적는다
call vundle#end()
filetype plugin indent on

" Ctrl+n으로 파일 트리를 열고 닫는다
nnoremap <C-n> :NERDTreeToggle<CR>
```

저장한 뒤 Vim을 다시 열고 `:PluginInstall`을 실행하면 왼쪽 창에 설치 과정이 나옵니다.

![왼쪽 창에는 Vundle이 설치 중인 플러그인 목록, 오른쪽 창에는 .vimrc가 열린 Vim](/images/vim-plugins-on-centos/plugin-install.webp){: width="1200" height="582"}
*처음에는 Vundle 문서의 예제를 통째로 붙여 넣었습니다. L9, command-t 같은 항목은 적는 방법을 보여 주는 예시라 필요 없습니다.*

### 이름으로 찾아 설치하기

`:PluginSearch NERDTree`로 검색한 다음, 원하는 줄에서 `i`를 눌러 설치할 수도 있습니다.

![Vundle 검색 결과에서 The-NERD-tree에 커서가 놓여 있고 아래에 설치되었다는 메시지가 보인다](/images/vim-plugins-on-centos/plugin-search.webp){: width="1200" height="582"}

이 방법은 두 가지를 알고 써야 합니다. 설치만 될 뿐 `~/.vimrc`에는 적히지 않으므로 `Plugin 'The-NERD-tree'`를 직접 추가해야 하고, 검색되는 것은 vim.org의 스크립트를 복사해 둔 오래된 버전입니다. 위 예제처럼 GitHub 주소를 적는 편이 낫습니다.

## NERDTree 쓰기

`:NERDTreeToggle`을 입력하거나 위에서 등록한 `Ctrl+n`을 누르면 트리가 열립니다.

![왼쪽에 홈 폴더의 파일 트리가 열린 Vim](/images/vim-plugins-on-centos/nerdtree.webp){: width="1200" height="582"}

처음에는 창을 오가는 `Ctrl+w w`만 알아도 충분합니다.

| 키 | 동작 |
| --- | --- |
| `Ctrl+w w` | 트리와 편집 창 사이를 오간다 |
| `o` 또는 `Enter` | 파일을 열거나 폴더를 펼친다 |
| `i` / `s` | 가로 / 세로로 나눈 창에 연다 |
| `t` | 새 탭에 연다 |
| `m` | 파일을 만들고 옮기고 지우는 메뉴 |
| `I` | 숨김 파일을 보이거나 숨긴다 |
| `?` | 도움말 |

## 지금 다시 한다면

Vim 8부터는 플러그인 관리자 없이도 됩니다. `~/.vim/pack/<아무 이름>/start/` 아래에 받아 두기만 하면 시작할 때 자동으로 불러옵니다.

```bash
git clone https://github.com/preservim/nerdtree.git ~/.vim/pack/vendor/start/nerdtree
vim -u NONE -c "helptags ~/.vim/pack/vendor/start/nerdtree/doc" -c q
```

CentOS 7에 들어 있는 Vim은 7.4라서 이 방법을 쓸 수 없습니다. 버전은 `vim --version`으로 확인합니다. 플러그인이 여러 개라 한꺼번에 업데이트하고 싶다면 [vim-plug](https://github.com/junegunn/vim-plug)가 Vundle과 쓰는 법이 비슷하면서 더 빠릅니다.
