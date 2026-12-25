---
title: Uniform initialization with braces in C++11
description: One brace syntax initializes variables, arrays and containers. It stops values from being cut off by mistake, but has a few traps.
date: 2018-02-06 23:42:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: uniform-initialization
original: https://zenoahn.tistory.com/78
---

In old C++, the syntax depended on what you were initializing. Since C++11, all are equal before the braces.

## Before and after

You used to have to add values to a container one at a time.

```cpp
int i = 3;
int arr[] = {1, 2, 3, 4, 5};

std::vector<int> v;
for (int n = 0; n < 5; ++n) v.push_back(arr[n]);

std::map<int, std::string> m;
m[0] = "zero";
m[1] = "one";
m[2] = "two";
```

With braces it looks like this.

{% raw %}
```cpp
int i{3};
int arr[]{1, 2, 3, 4, 5};
std::vector<int> v{1, 2, 3, 4, 5};
std::set<int> s{1, 2, 3, 4, 5};
std::map<int, std::string> m{{0, "zero"}, {1, "one"}, {2, "two"}};
```
{% endraw %}

You don't need a separate variable to pass values to a function either.

```cpp
int total = sum({10, 20, 30, 40});      // int sum(const std::vector<int>&)
```

## It stops values from being cut off

This is what I like most about the syntax. If you try to store a value that doesn't fit, the compiler stops you. This kind of conversion is called a narrowing conversion.

```cpp
int a1 = 3.4;       // the fraction is cut off, leaving 3
char c1 = 256;      // out of range for char, becomes 0

int a2{3.4};        // error
char c2{256};       // error
```

The same goes for variables that aren't constants. With a `double` variable `d`, `int a{d};` is an error even if the value would fit exactly. If you really are fine with cutting it off, show that you mean it with `static_cast<int>(d)`.

## Initializing to zero

Empty braces initialize to the default value. That means fewer bugs where you forget to initialize something and read garbage.

```cpp
int count;          // as a local variable, it could hold anything
int zero{};         // 0
int* pointer{};     // nullptr
```

They also get rid of the problem of being mistaken for a function declaration.

```cpp
Timer t();          // not a variable, but a declaration of a function t that returns Timer
Timer t2{};         // a variable
```

## Things to watch out for

If there is a constructor that takes a braced list (`std::initializer_list`), it is chosen **first**. `vector` is where people often get this wrong.

```cpp
std::vector<int> a(5, 1);       // five 1s
std::vector<int> b{5, 1};       // two elements, 5 and 1
```

Use parentheses when you are giving a count and braces when you are listing the values, and you won't mix them up.

With `auto`, the result depends on whether there is an equals sign.

```cpp
auto x{1};          // int
auto y = {1};       // std::initializer_list<int>
```
