---
title: Windows에서 Jekyll 블로그 만들기
description: GitHub Pages에 Jekyll 블로그를 만들고, 올리기 전에 Windows에서 미리 보는 환경을 갖추기까지.
date: 2016-12-01 04:02:00 +0900
updated: 2026-12-25
tags: [blog, windows]
ref: jekyll-on-windows
original: https://zenoahn.tistory.com/26
---

마크다운으로 편하게 글을 쓸 수 있는 블로그 플랫폼을 찾다가 Jekyll을 발견했습니다. 심플한 디자인이 마음에 들었습니다. 문서가 macOS 위주라서, Windows에서 겪은 과정을 적어 둡니다.

## 1. GitHub에 저장소 만들기

저는 [jekyll-now](https://github.com/barryclark/jekyll-now)를 fork한 다음 저장소 이름을 `<계정 이름>.github.io`로 바꿨습니다. 이름만 바꾸면 바로 `https://<계정 이름>.github.io`에 블로그가 뜹니다. 설치할 것이 하나도 없어서 가장 빨리 시작할 수 있는 방법입니다.

## 2. 올리기 전에 내 컴퓨터에서 보기

글을 올릴 때마다 푸시하고 기다리는 것이 불편해서 로컬에서 미리 볼 방법을 찾았습니다.

### Ruby 설치

[RubyInstaller](https://rubyinstaller.org/downloads/)에서 이름에 **WITH DEVKIT**이 붙은 것을 받습니다. 설치하면서 **Add Ruby executables to your PATH**를 켜고, 마지막에 나오는 `ridk install` 창에서는 `Enter`를 눌러 기본값대로 진행합니다.

> 이 글을 처음 쓴 2016년에는 DevKit을 따로 받아 `ruby dk.rb init`, `ruby dk.rb install`로 연결하고, 코드 강조를 위해 Python과 Pygments까지 설치해야 했습니다. 지금은 DevKit이 함께 설치되고 코드 강조는 Jekyll에 들어 있는 Rouge가 해 주므로 모두 필요 없습니다.
{: .note}

### Jekyll 설치와 실행

`gem`은 Ruby의 패키지 관리자이고, `bundler`는 프로젝트마다 필요한 패키지 버전을 맞춰 주는 도구입니다. 새 명령 창을 열고 실행합니다.

```bat
gem install bundler
git clone https://github.com/<계정 이름>/<계정 이름>.github.io.git
cd <계정 이름>.github.io
```

저장소에 `Gemfile`이 없다면 만듭니다. `github-pages`를 쓰면 GitHub가 사용하는 것과 같은 버전으로 설치되어, 내 컴퓨터에서는 되는데 올리면 안 되는 일을 줄일 수 있습니다.

```ruby
source "https://rubygems.org"
gem "github-pages", group: :jekyll_plugins
gem "tzinfo-data", platforms: [:windows]
```

```bat
bundle install
bundle exec jekyll serve
```

웹 브라우저에서 `http://127.0.0.1:4000`을 열면 블로그가 보입니다. 파일을 저장하면 다시 빌드되고, 새로 고치면 바뀐 내용이 나옵니다.

### 자주 만나는 오류

| 메시지 | 해결 |
| --- | --- |
| `cannot load such file -- webrick` | Ruby 3.0부터 webrick이 빠졌습니다. `bundle add webrick` |
| 플러그인을 찾을 수 없다 | `Gemfile`에 추가하고 `bundle install` |
| `TZInfo::DataSourceNotFound` | 위 `Gemfile`의 `tzinfo-data` 줄이 있는지 확인 |
| 한글이 들어간 파일에서 인코딩 오류 | 명령 창에서 `chcp 65001`을 실행한 뒤 다시 시도 |

## 써 보고 느낀 점

마크다운으로 쓰는 것이 정말 편합니다. 대신 글마다 이미지 파일을 직접 관리해야 하고, 템플릿에 익숙해질 시간이 필요했습니다. 이미지는 `images/<글 이름>/`처럼 글마다 폴더를 나눠 두면 나중에 찾기 쉽습니다. 지금 이 블로그도 그렇게 하고 있습니다.

참고: [Jekyll 문서, Windows에서 설치하기](https://jekyllrb-ko.github.io/docs/installation/windows/)
