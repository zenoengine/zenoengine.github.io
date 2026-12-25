---
title: "Alias templates: what typedef can't do"
description: "How to give a type another name with C++11's using, and alias templates, which typedef can't express."
date: 2018-01-30 22:36:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: template-aliases
original: https://zenoahn.tistory.com/75
---

## typedef

`typedef` has long been the way to give a type another name. You see it a lot in the Windows headers.

```cpp
typedef unsigned long DWORD;
typedef int BOOL;
typedef unsigned char BYTE;
```

## using

`using` brings names into scope, as in `using namespace std;`, but since C++11 it can also give a type another name.

```cpp
using DWORD = unsigned long;
```

It does exactly what `typedef` does. The new name comes on the left, so it is easier to read for complicated types such as function pointers.

```cpp
typedef void (*Callback)(int, const char*);     // the name is in the middle
using Callback = void (*)(int, const char*);    // the name is on the left
```

## What is the difference?

`typedef` can only name a **fully specified type**.

```cpp
template <typename T, typename U>
struct Pair {
    T first;
    U second;
};

typedef Pair<int, int> IntIntPair;      // OK
```

What if you want to fix the first one as `int` and choose the second when you use it?

```cpp
template <typename V>
typedef Pair<int, V> IntPair;           // error
```

```text
error C2823: a typedef template is illegal
```

`using` can do this. A name made this way is called an alias template.

```cpp
template <typename V>
using IntPair = Pair<int, V>;

IntPair<float> a;                       // Pair<int, float>
```

Before C++11, people got something similar by wrapping the type in a struct. You had to add `::type` every time you used it, and inside a template you had to write `typename` as well.

```cpp
template <typename V>
struct IntPairOld {
    typedef Pair<int, V> type;
};

IntPairOld<float>::type b;
```

## Where to use it

The standard library has them too. `std::enable_if_t<condition>` is an alias template that shortens `typename std::enable_if<condition>::type`.

In your own code, they are good for hiding arguments you would otherwise repeat every time. Containers with a custom allocator are a typical case.

```cpp
template <typename T>
using FrameVector = std::vector<T, FrameAllocator<T>>;

FrameVector<int> indices;
```

If you change the allocator later, you only have to edit one place.

An alias is just a name, not a new type. Even if you define `using Meter = float;` and `using Second = float;`, both are `float` to the compiler, and it won't stop you from mixing them up.
