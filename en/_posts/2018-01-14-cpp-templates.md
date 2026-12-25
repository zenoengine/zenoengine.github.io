---
title: What C++ templates are for
description: Starting from the annoyances of overloading and macros, a look at what templates solve.
date: 2018-01-14 00:47:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: cpp-templates
original: https://zenoahn.tistory.com/73
---

C++ templates have long had a reputation for being complicated and hard to read.

Back when template metaprogramming was in fashion, I bent templates into all sorts of odd shapes myself, and was told the result was hard to read and hard to maintain. After that I didn't think much of templates. But I can't avoid them forever, and some features are only possible with them, so I decided to write up the basics.

## Function overloading

Here is a function that squares a number.

```cpp
int Square(int n) { return n * n; }
```

If you want it to take a `double` too, add another function with the same name.

```cpp
int Square(int n) { return n * n; }
double Square(double n) { return n * n; }
```

What if you also need `float`, and `char`? You have to keep adding functions that do exactly the same thing and differ only in type.

## Macros

Defining the shape of the function once as a macro makes this less tedious.

```cpp
#define MAKE_SQUARE_FUNCTION(T) \
    T Square(T n) { return n * n; }

MAKE_SQUARE_FUNCTION(int)
MAKE_SQUARE_FUNCTION(double)
MAKE_SQUARE_FUNCTION(float)
MAKE_SQUARE_FUNCTION(char)
```

The preprocessor writes the code for you, so it is a little shorter. It is still inconvenient, though.

- You have to list every type you will use in advance.
- You get functions you never use.
- The preprocessor only replaces text and knows nothing about types. Errors point inside the macro, which makes them hard to track down.

## Templates

A template is **a pattern the compiler uses to generate code**.

```cpp
#include <iostream>

template <typename T>
T Square(T n) {
    return n * n;
}

int main() {
    std::cout << Square(4) << '\n';         // T is int
    std::cout << Square(1.5) << '\n';       // T is double
    std::cout << Square<float>(2) << '\n';  // you can also specify T yourself
}
```

Because the compiler generates the code, not the preprocessor, templates differ from macros in two ways.

1. The compiler **deduces** what `T` is from the value you pass (template argument deduction).
2. It generates functions **only for the types you actually use** (template instantiation). The code above produces only the `int`, `double` and `float` versions.

### What trips you up at first

**The definition has to be in the header too.** To generate code, the compiler must be able to see the whole template. If you put only the declaration in the header and the definition in a `.cpp` file, the linker complains that it can't find the definition.

**Errors only show up when you use it.** If you call `Square(std::string("a"))`, you get an error from inside the template saying that strings have no `*` operator. With C++20 concepts you can state up front which types are accepted, which makes the errors easier to understand.

```cpp
template <typename T>
    requires std::is_arithmetic_v<T>
T Square(T n) {
    return n * n;
}
```

**Deduction fails when types are mixed.** If you call `Max(1, 2.5)` on `T Max(T a, T b)`, the compiler can't decide whether `T` is `int` or `double`, so you get an error. Specify it yourself, as in `Max<double>(1, 2.5)`.

Related: [Alias templates: what typedef can't do](/en/template-aliases/)
