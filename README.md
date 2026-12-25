# zenoengine.github.io

[zenoengine.github.io](https://zenoengine.github.io)의 소스입니다. GitHub Pages가 `master` 브랜치를 Jekyll로 빌드해 그대로 배포합니다.

## 로컬에서 보기

Ruby 3.0 이상과 Bundler가 필요합니다.

```bash
bundle install
bundle exec jekyll serve --livereload
```

<http://localhost:4000>에서 확인합니다.

## 글 쓰기

한국어 글은 `ko/_posts/`, 영어 글은 `en/_posts/`에 **같은 파일 이름**으로 둡니다. 파일 이름이 주소가 됩니다.

| 파일 | 주소 |
| --- | --- |
| `ko/_posts/2026-01-31-my-post.md` | `/my-post/` |
| `en/_posts/2026-01-31-my-post.md` | `/en/my-post/` |

```yaml
---
title: 글 제목
description: 목록, 검색 결과, 공유 카드에 나오는 한두 문장
date: 2026-01-31
tags: [unity, graphics]
ref: my-post
---
```

| 항목 | 설명 |
| --- | --- |
| `ref` | 두 언어의 글을 잇는 이름. 같은 값을 쓰면 서로의 번역본으로 연결됩니다. 한 언어로만 써도 됩니다. |
| `tags` | 영어 소문자로 씁니다. 화면에 보일 이름은 `_data/tags.yml`에서 언어별로 정합니다. |
| `updated` | (선택) 고친 날짜 |
| `image` | (선택) 공유 카드에 쓸 그림 주소 |
| `original` | (선택) 옮겨 온 글의 원문 주소 |
| `redirect_from` | (선택) 예전 주소. 접속하면 이 글로 보냅니다. |
| `math` | (선택) `true`면 수식(MathJax)을 불러옵니다. |
| `interactive`, `shader`, `threejs`, `chartjs` | (선택) `_includes/libs.html` 참고 |

그림은 `images/<글 이름>/`에 넣습니다. 크기를 적어 두면 로딩 중에 본문이 밀리지 않습니다.

```markdown
![그림이 보이지 않을 때 대신 읽을 설명](/images/my-post/result.png){: width="1280" height="720"}
*그림 아래에 나올 설명*

> 참고 상자
{: .note}

> 경고 상자
{: .warning}
```

수식은 문장 안에서도, 따로 한 줄로 쓸 때도 `$$x^2$$`처럼 `$$`로 감쌉니다.

동영상은 `<video controls muted playsinline preload="metadata" width="480" height="404" src="/images/my-post/demo.mp4" aria-label="설명"></video>`처럼 넣습니다.

### 직접 그린 그림

`_includes/fig/`에 있는 SVG는 글에 `{% include fig/<이름>.svg %}`로 넣습니다. 화면 밝기에 따라 색이 바뀌고, 글의 언어에 맞춰 글자가 바뀝니다. 새로 그릴 때는 색을 직접 쓰지 않고 `site.css`의 `.fig` 아래에 있는 클래스를 씁니다.

| 클래스 | 용도 |
| --- | --- |
| `box`, `box on`, `box hot` | 상자. 기본, 파란색, 강조색 |
| `ln`, `ln on`, `ln hot`, `ln dash` | 선 |
| `dot`, `dot on`, `dot hot` | 점과 화살촉 |
| `mono`, `sm`, `dim`, `mid`, `end` | 글자. 고정폭, 작게, 흐리게, 가운데 맞춤, 오른쪽 맞춤 |

## 구조

| 위치 | 내용 |
| --- | --- |
| `_config.yml` | 사이트 정보, Disqus와 Google Analytics(GA4) ID |
| `_data/i18n.yml` | 화면 문구 (한국어, 영어) |
| `_data/tags.yml` | 태그 표시 이름 |
| `_layouts/`, `_includes/` | 화면 틀 |
| `public/css/site.css`, `public/js/site.js` | 디자인과 동작. 색은 `site.css` 맨 위 토큰에서 바꿉니다. |
| `public/fonts/` | 자체 호스팅 웹폰트와 라이선스(OFL) |

## 라이선스

코드는 [MIT](LICENSE.md)입니다. [Lanyon](https://github.com/poole/lanyon) 테마에서 출발했고, 목차는 [jekyll-toc](https://github.com/allejo/jekyll-toc)를 씁니다.
