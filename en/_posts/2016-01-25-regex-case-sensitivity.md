---
title: Regular expressions are case-sensitive
description: Matching literal characters, the most basic part of regular expressions, and how to ignore case in different languages and tools.
date: 2016-01-25 23:11:00 +0900
updated: 2026-12-25
tags: [javascript]
ref: regex-case-sensitivity
original: https://zenoahn.tistory.com/18
---

In a regular expression, an ordinary character matches itself. `Hello` matches `Hello`, and a letter in a different case counts as a different letter.

The sample text is `Hello, world!`.

| Regular expression | Result |
| --- | --- |
| `Hello` | **Hello**, world! |
| `hello` | No match |
| `o` | Hell**o**, w**o**rld! |

As the last row shows, there can be more than one match. Whether you get only the first or all of them depends on the function.

```js
const text = "Hello, world!";

/Hello/.test(text);   // true
/hello/.test(text);   // false
text.match(/o/g);     // ["o", "o"], g finds every match
```

## Ignoring case

Instead of changing the expression itself, pass an option.

| Tool | How |
| --- | --- |
| JavaScript | `/hello/i` |
| Python | `re.search("hello", text, re.IGNORECASE)` |
| C++ | `std::regex("hello", std::regex::icase)` |
| grep | `grep -i hello` |
| Vim | `/hello\c` |

Where you can't pass an option, you can write both letters, as in `[Hh]ello`.

Reference: [the regular expression tutorial at zvon.org](http://zvon.org/comp/r/tut-Regexp.html#Pages~Page_1). This post started as a translation of its first chapter.
