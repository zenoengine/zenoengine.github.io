---
title: "lvalue and rvalue: when left and right aren't enough"
description: "Examples where \"left and right of the equals sign\" doesn't hold up, and the article that helped me understand lvalues and rvalues."
date: 2016-12-25 01:14:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: lvalue-rvalue-links
original: https://zenoahn.tistory.com/35
---

I only knew lvalue and rvalue as the left and right side of the equals sign. I wondered if that was really true, so I looked it up. I found an article that explains it very well, so I'm noting it here.

- Korean translation: [About lvalues and rvalues](https://jeremyko.blogspot.com/2012/08/lvalue-rvalue.html)
- Original: [The Notion of Lvalues and Rvalues](https://web.archive.org/web/2024/https://www.codeproject.com/articles/313469/the-notion-of-lvalues-and-rvalues) (CodeProject has closed, so this goes to the Web Archive)

## What left and right don't explain

```cpp
int x = 0, y = 5;
x = y;            // y is on the right, but it's an lvalue

const int c = 1;
c = 2;            // error: c can't go on the left, but it's an lvalue
```

Both cases make sense if you think of it this way instead of by position.

- **lvalue**: a value you can get back to by name or address. You can take its address, as in `&x`.
- **rvalue**: a temporary value that is gone when the expression ends. `&10` and `&(x + y)` are errors.

When an lvalue appears on the right of the equals sign, the compiler reads the value stored in it and uses that. That's why an lvalue can appear on the right as well.

I later wrote this up again, this time including rvalue references: [lvalues, rvalues and rvalue references](/en/lvalue-rvalue/).
