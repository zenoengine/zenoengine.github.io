---
title: lvalue와 rvalue, 왼쪽과 오른쪽만으로는 부족할 때
description: 등호의 왼쪽과 오른쪽이라는 설명이 들어맞지 않는 예와, lvalue와 rvalue를 이해하는 데 도움이 된 글.
date: 2016-12-25 01:14:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: lvalue-rvalue-links
original: https://zenoahn.tistory.com/35
---

lvalue와 rvalue를 단순히 등호의 왼쪽(left), 오른쪽(right)으로만 알고 있다가, 정말 맞나 싶어 찾아봤습니다. 굉장히 잘 설명해 놓은 글이 있어 기록합니다.

- 한글 번역: [lvalue와 rvalue에 대하여](https://jeremyko.blogspot.com/2012/08/lvalue-rvalue.html)
- 원문: [The Notion of Lvalues and Rvalues](https://web.archive.org/web/2024/https://www.codeproject.com/articles/313469/the-notion-of-lvalues-and-rvalues) (CodeProject가 문을 닫아 웹 보관소로 연결합니다)

## 왼쪽, 오른쪽으로는 설명되지 않는 것

```cpp
int x = 0, y = 5;
x = y;            // y는 오른쪽에 있지만 lvalue

const int c = 1;
c = 2;            // 오류. c는 왼쪽에 올 수 없지만 lvalue
```

위치 대신 이렇게 생각하면 두 경우가 모두 설명됩니다.

- **lvalue**: 이름이나 주소로 다시 찾아갈 수 있는 값. `&x`처럼 주소를 얻을 수 있습니다.
- **rvalue**: 그 식이 끝나면 사라지는 임시 값. `&10`이나 `&(x + y)`는 오류입니다.

등호의 오른쪽에 lvalue가 오면 컴파일러가 그 안의 값을 읽어서 씁니다. 그래서 lvalue는 오른쪽에도 올 수 있습니다.

나중에 rvalue 참조까지 포함해 다시 정리한 글은 [lvalue, rvalue와 rvalue 참조](/lvalue-rvalue/)입니다.
