---
title: 정규 표현식은 대소문자를 구분한다
description: 정규 표현식의 가장 기본인 글자 그대로 찾기와, 언어와 도구별로 대소문자를 무시하고 찾는 방법.
date: 2016-01-25 23:11:00 +0900
updated: 2026-12-25
tags: [javascript]
ref: regex-case-sensitivity
original: https://zenoahn.tistory.com/18
---

정규 표현식에서 보통 글자는 자기 자신을 찾습니다. `Hello`는 `Hello`를 찾고, 대소문자가 다르면 다른 글자로 봅니다.

예문은 `Hello, world!`입니다.

| 정규 표현식 | 결과 |
| --- | --- |
| `Hello` | **Hello**, world! |
| `hello` | 찾지 못함 |
| `o` | Hell**o**, w**o**rld! |

마지막 줄처럼 맞는 곳이 여러 군데일 수 있습니다. 첫 번째만 돌려줄지 모두 돌려줄지는 함수마다 다릅니다.

```js
const text = "Hello, world!";

/Hello/.test(text);   // true
/hello/.test(text);   // false
text.match(/o/g);     // ["o", "o"], g를 붙이면 모두 찾는다
```

## 대소문자를 무시하려면

정규 표현식 자체를 바꾸는 대신 옵션을 줍니다.

| 도구 | 방법 |
| --- | --- |
| JavaScript | `/hello/i` |
| Python | `re.search("hello", text, re.IGNORECASE)` |
| C++ | `std::regex("hello", std::regex::icase)` |
| grep | `grep -i hello` |
| Vim | `/hello\c` |

옵션을 줄 수 없는 곳이라면 `[Hh]ello`처럼 두 글자를 모두 적어 줄 수도 있습니다.

참고: [zvon.org의 정규 표현식 튜토리얼](http://zvon.org/comp/r/tut-Regexp.html#Pages~Page_1). 이 글은 튜토리얼의 첫 장을 번역한 것에서 출발했습니다.
