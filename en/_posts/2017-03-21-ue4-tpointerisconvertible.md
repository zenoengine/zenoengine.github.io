---
title: "TPointerIsConvertibleFromTo: checking inheritance at compile time"
description: A trick from the Unreal Engine source that uses only function overloading and sizeof to test pointer conversion at compile time.
date: 2017-03-21 21:53:00 +0900
updated: 2026-12-25
tags: [unreal-engine, cpp]
ref: ue4-tpointerisconvertible
original: https://zenoahn.tistory.com/55
---

I came across a neat trick while reading the Unreal Engine 4 source code. It checks **at compile time** whether a `From*` can be converted to a `To*`, in other words whether `From` inherits from `To`.

```cpp
template <typename From, typename To>
struct TPointerIsConvertibleFromTo {
private:
    static uint8  Test(...);
    static uint16 Test(To*);

public:
    enum { Value = sizeof(Test((From*)nullptr)) - 1 };
};
```

## How it works

There are two functions named `Test`. One takes a `To*` and returns 2 bytes (`uint16`). The other takes anything (`...`) and returns 1 byte (`uint8`).

When `Test` is called with a `From*`, the compiler picks one of the two.

| Case | Function chosen | Calculation | Value |
| --- | --- | --- | --- |
| `From*` → `To*` converts | `uint16 Test(To*)` | 2 - 1 | 1 |
| It doesn't convert | `uint8 Test(...)` | 1 - 1 | 0 |

The split works because `...` is chosen only when there is no other candidate.

`sizeof` doesn't run the expression inside it. It only works out the size of the result. So `Test` needs a declaration but no definition, and there is no cost at run time.

## Where it is used

It checks that a template parameter inherits from a given class, and if not, stops the build with a readable message.

```cpp
static_assert(TPointerIsConvertibleFromTo<T, const UActorComponent>::Value,
    "'T' template parameter to FindComponentByClass must be derived from UActorComponent");
```

Write something wrong like `FindComponentByClass<AActor>()` and you get this message right away. Without the check, you would get a cryptic error from somewhere deep inside the template.

Unlike `dynamic_cast`, it only checks the direction from child to parent. Which child a parent pointer really points to is known only when the program runs, so it can't be checked at compile time.

## Today

Since C++11, the standard library has the same feature. Use it in new code. The short name ending in `_v` below is available from C++17.

```cpp
#include <type_traits>

static_assert(std::is_convertible_v<T*, const UActorComponent*>,
    "T must be derived from UActorComponent");
```

Still, getting the answer out of nothing but overloading and `sizeof` is a fun and clever idea.
