---
title: C++ 템플릿이란
description: 오버로딩과 매크로로 겪는 불편함에서 출발해, 템플릿이 무엇을 해결해 주는지 살펴봅니다.
date: 2018-01-14 00:47:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: cpp-templates
original: https://zenoahn.tistory.com/73
---

예로부터 많은 사람에게 C++ 템플릿은 복잡하고 읽기 힘들다는 인상이 있다.

나도 메타 템플릿 프로그래밍이 유행하던 시절에 템플릿을 마개조해서 쓰다가 읽기 힘들고 유지보수하기 어렵다는 소리를 들었고, 그래서 템플릿을 그다지 좋게 보지 않았다. 하지만 언제까지 외면할 수는 없고, 꼭 써야 하는 기능도 있어서 정리해 보기로 했다.

## 함수 오버로딩

제곱을 구하는 함수를 만들었다.

```cpp
int Square(int n) { return n * n; }
```

`double`도 받고 싶다면 같은 이름의 함수를 하나 더 만들면 된다.

```cpp
int Square(int n) { return n * n; }
double Square(double n) { return n * n; }
```

`float`도 필요하고 `char`도 필요하다면? 하는 일은 똑같은데 타입만 다른 함수를 계속 만들어야 한다.

## 매크로

매크로로 함수의 틀을 만들어 두면 덜 번거롭다.

```cpp
#define MAKE_SQUARE_FUNCTION(T) \
    T Square(T n) { return n * n; }

MAKE_SQUARE_FUNCTION(int)
MAKE_SQUARE_FUNCTION(double)
MAKE_SQUARE_FUNCTION(float)
MAKE_SQUARE_FUNCTION(char)
```

전처리기가 코드를 대신 만들어 주니 조금 간결해졌다. 하지만 여전히 불편하다.

- 쓸 타입을 미리 모두 적어 두어야 한다.
- 쓰지 않는 함수까지 만들어진다.
- 전처리기는 글자만 바꿀 뿐이라 타입을 모르고, 오류가 나면 매크로 안쪽을 가리켜 찾기 어렵다.

## 템플릿

템플릿은 **컴파일러가 코드를 만들어 내는 틀**이다.

```cpp
#include <iostream>

template <typename T>
T Square(T n) {
    return n * n;
}

int main() {
    std::cout << Square(4) << '\n';         // T는 int
    std::cout << Square(1.5) << '\n';       // T는 double
    std::cout << Square<float>(2) << '\n';  // T를 직접 정할 수도 있다
}
```

전처리기가 아니라 컴파일러가 만들기 때문에 매크로와 두 가지가 다르다.

1. 넘긴 값을 보고 `T`가 무엇인지 **추론**한다(template argument deduction).
2. **실제로 쓰는 타입의 함수만** 만든다(template instantiation). 위 코드에서는 `int`, `double`, `float`용 함수만 생긴다.

### 처음 쓸 때 걸리는 것

**헤더에 정의까지 적어야 한다.** 컴파일러가 코드를 만들려면 틀 전체를 볼 수 있어야 한다. 선언만 헤더에 두고 정의를 `.cpp`에 넣으면 링크할 때 정의를 찾을 수 없다는 오류가 난다.

**쓸 때가 되어서야 오류가 난다.** `Square(std::string("a"))`를 부르면 문자열에는 `*` 연산이 없다는 오류가 템플릿 안쪽에서 난다. C++20의 콘셉트(concept)를 쓰면 받을 수 있는 타입을 앞에 적어 두어 오류를 알아보기 쉽게 만들 수 있다.

```cpp
template <typename T>
    requires std::is_arithmetic_v<T>
T Square(T n) {
    return n * n;
}
```

**타입이 섞이면 추론하지 못한다.** `T Max(T a, T b)`에 `Max(1, 2.5)`를 넘기면 `T`가 `int`인지 `double`인지 정할 수 없어 오류가 난다. `Max<double>(1, 2.5)`처럼 직접 정해 준다.

함께 읽기: [템플릿 별칭: typedef로는 안 되는 것](/template-aliases/)
