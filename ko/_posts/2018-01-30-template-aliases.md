---
title: "템플릿 별칭: typedef로는 안 되는 것"
description: C++11의 using으로 타입에 별명을 붙이는 방법과, typedef로는 만들 수 없는 템플릿 별칭.
date: 2018-01-30 22:36:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: template-aliases
original: https://zenoahn.tistory.com/75
---

## typedef

오래전부터 타입에 다른 이름을 붙일 때 `typedef`를 써 왔다. Windows 헤더에서 많이 볼 수 있다.

```cpp
typedef unsigned long DWORD;
typedef int BOOL;
typedef unsigned char BYTE;
```

## using

`using`은 `using namespace std;`처럼 이름을 가져올 때도 쓰지만, C++11부터는 타입에 별명을 붙일 때도 쓴다.

```cpp
using DWORD = unsigned long;
```

하는 일은 `typedef`와 똑같다. 새 이름이 왼쪽에 오기 때문에 함수 포인터처럼 복잡한 타입에서는 읽기가 더 쉽다.

```cpp
typedef void (*Callback)(int, const char*);     // 이름이 가운데에 있다
using Callback = void (*)(int, const char*);    // 이름이 왼쪽에 있다
```

## 무엇이 다를까

`typedef`는 **완성된 타입**에만 이름을 붙일 수 있다.

```cpp
template <typename T, typename U>
struct Pair {
    T first;
    U second;
};

typedef Pair<int, int> IntIntPair;      // 된다
```

그렇다면 첫 번째는 `int`로 정하고, 두 번째는 쓸 때 정하고 싶다면 어떨까?

```cpp
template <typename V>
typedef Pair<int, V> IntPair;           // 오류
```

```text
error C2823: a typedef template is illegal
```

`using`은 이것이 된다. 이렇게 만든 이름을 템플릿 별칭(alias template)이라고 한다.

```cpp
template <typename V>
using IntPair = Pair<int, V>;

IntPair<float> a;                       // Pair<int, float>
```

C++11 이전에는 구조체로 감싸서 비슷하게 만들었다. 쓸 때마다 `::type`을 붙이고, 템플릿 안에서는 `typename`까지 적어야 했다.

```cpp
template <typename V>
struct IntPairOld {
    typedef Pair<int, V> type;
};

IntPairOld<float>::type b;
```

## 어디에 쓸까

표준 라이브러리에서도 볼 수 있다. `std::enable_if_t<조건>`은 `typename std::enable_if<조건>::type`을 줄인 템플릿 별칭이다.

내 코드에서는 매번 똑같이 적는 인자를 감출 때 좋다. 전용 할당자를 쓰는 컨테이너가 대표적이다.

```cpp
template <typename T>
using FrameVector = std::vector<T, FrameAllocator<T>>;

FrameVector<int> indices;
```

나중에 할당자를 바꾸더라도 한 곳만 고치면 된다.

별칭은 새로운 타입이 아니라 이름일 뿐이다. `using Meter = float;`와 `using Second = float;`를 만들어도 컴파일러에게는 둘 다 `float`라서, 서로 섞어 써도 막아 주지 않는다.
