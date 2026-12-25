---
title: "Algorithm study, week 1: how to study and time complexity"
description: What an algorithm is, how to study them, how to work out time complexity, and the input and output you need for solving problems.
date: 2017-03-17 01:12:00 +0900
updated: 2026-12-25
tags: [algorithm]
ref: algorithm-study-week-1
original: https://zenoahn.tistory.com/52
---

## What is an algorithm?

An algorithm is a procedure for solving a problem. That covers everyday problems too, not only the ones you solve with a computer.

Say you're going home from work.

| | Time | Fare |
| --- | --- | --- |
| Bus | 30 min | 1,200 won |
| Taxi | 10 min | 12,000 won |

If money matters, you take the bus. If time matters, you take a taxi. In the same way, the right algorithm depends on what matters to you.

## How to study

1. Understand the algorithm or the solution first.
2. Solve some related problems.
3. Ask about the parts you don't understand.
4. Go over the algorithm again and solve the problems again.

Writing a lot of code matters, but what matters most is **thinking a lot**.

You can find problems on [Algospot](https://algospot.com/), [Codeforces](https://codeforces.com/), [Topcoder](https://www.topcoder.com/) and [Baekjoon Online Judge](https://www.acmicpc.net/). As for books, the preface of the Korean book *Algorithmic Problem Solving Strategies* is worth reading.

## Which language to use

C++ is the most common choice for problem solving. It is fast, and its standard library (STL) comes with data structures and sorting. If you use C, I recommend moving to C++. You can keep your C code almost as it is and add `vector`, `sort` and `map`.

## Time complexity

Time complexity describes how much the running time grows as the input gets larger. It is written with a capital O, as in `O(n)`, and this is called Big O notation.

There are only three rules to remember when working it out.

| Rule | Example |
| --- | --- |
| Drop constants | 3n → O(n) |
| Same variable: keep only the largest term | n² + n → O(n²) |
| Different variables: keep both | n + m → O(n + m) |

```cpp
for (int i = 0; i < n; ++i)
    for (int j = 0; j < n; ++j)
        ++count;                    // n × n times, O(n²)

for (int i = 0; i < m; ++i)
    ++count;                        // m times, O(n² + m) in total
```

When solving a problem, plug in the input size and estimate whether your solution will finish in time. A rough rule is about 100 million simple operations per second.

| Input size n | Fast enough |
| --- | --- |
| 20 | O(2ⁿ) |
| 500 | O(n³) |
| 5,000 | O(n²) |
| 1,000,000 | O(n log n) |

## Input and output

### Streams

A running program exchanges data with the keyboard, the screen and files through channels called streams. Three of them are opened automatically when the program starts.

| Name | Purpose |
| --- | --- |
| `stdin` | Standard input |
| `stdout` | Standard output |
| `stderr` | Standard error. Used to keep error messages separate from results |

### Reading until the input ends

Some problems don't tell you how many inputs there are. In that case, read until the end of the file (EOF). If you're typing in a console, EOF is `Ctrl+Z` and then `Enter` on Windows, and `Ctrl+D` on Linux and macOS.

```cpp
int a;

while (std::scanf("%d", &a) == 1) { /* … */ }   // C style

while (std::cin >> a) { /* … */ }               // C++ style
```

`scanf` returns `EOF` (usually -1) at the end of the file, but it returns 0 when it meets a character that isn't part of a number. If you compare with `!= EOF`, that case becomes an infinite loop, so it is safer to compare with the number of items you want to read. For details, see [why scanf loops forever when you type a letter](/en/scanf-infinite-loop/).

### Reading fast

With hundreds of thousands of inputs, `cin` can be slow enough to exceed the time limit. Use `scanf`, or put these two lines at the start of `main`. Once they are in, don't mix in `scanf` or `printf`.

```cpp
std::ios_base::sync_with_stdio(false);
std::cin.tie(nullptr);
```

Use `'\n'` instead of `endl` for line breaks too. `endl` flushes the buffer every time, which is slow.
