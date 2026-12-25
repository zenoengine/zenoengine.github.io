---
title: lvalue, rvalue와 rvalue 참조
description: lvalue와 rvalue를 구분하는 기준, 임시 객체를 붙잡는 rvalue 참조, 그리고 이것이 이동(move)으로 이어지는 과정.
date: 2018-02-13 00:36:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: lvalue-rvalue
original: https://zenoahn.tistory.com/79
---

lvalue와 rvalue를 구분하는 가장 기초적인 방법은 등호를 기준으로 왼쪽(left), 오른쪽(right)에 오는 것을 보는 것이다.

```cpp
int x = 0;
x = 10;     // x는 lvalue, 10은 rvalue
```

그런데 다음 코드에서 `y`는 rvalue일까?

```cpp
int x = 0;
int y = 5;
x = y;
```

그렇지 않다. `x`와 `y`는 둘 다 lvalue다. 위치만으로는 부족하니 특징을 살펴보자.

## 구분하는 기준

| | lvalue | rvalue |
| --- | --- | --- |
| 등호의 어느 쪽에 | 양쪽 모두 | 대개 오른쪽에만 |
| 이름 | 대개 있다 | 없다 |
| 언제까지 유효한가 | 그 식이 끝난 뒤에도 | 그 식이 끝날 때까지 |
| 주소를 얻을 수 있나 | `&x` | 없다 |

가장 확실한 기준은 마지막 줄, **주소를 얻을 수 있는가**다. `*p`나 `arr[0]`은 이름이 없지만 주소를 얻을 수 있으니 lvalue다.

```cpp
struct Goo {
    int x;
};

int Foo() { return 1; }

int main() {
    int y = 5;
    y = Foo();      // 1. 된다
    Foo() = y;      // 2. 오류

    Goo a;
    a.x = 10;       // 3. 된다
    Goo().x = 5;    // 4. 오류
}
```

`Foo()`가 돌려준 값은 이름이 없고 그 줄이 끝나면 사라지는 rvalue다. 그래서 1번처럼 읽을 수는 있지만 2번처럼 값을 넣을 수는 없다.

3번의 `a`는 이름이 있는 lvalue이고, 4번의 `Goo()`는 이름 없이 만들어졌다 사라지는 임시 객체라서 rvalue다. rvalue의 멤버도 rvalue이므로 오류가 난다.

## rvalue 참조

임시 객체가 큰 데이터를 담고 있다면 한 줄 쓰고 버리기 아깝다. 다시 쓸 수는 없을까? C++11의 rvalue 참조로 붙잡을 수 있다. `&`를 하나 더 붙여 선언한다.

```cpp
int a = 10;
int& b = a;         // lvalue 참조
int&& c = 5;        // rvalue 참조
int&& d = a;        // 오류. rvalue 참조는 lvalue를 받지 못한다
const int& e = 5;   // const lvalue 참조는 rvalue도 받는다
```

rvalue 참조에 담으면 임시 객체의 수명이 그 참조와 같아진다. 위에서 `c`가 살아 있는 동안에는 5도 살아 있다.

### rvalue 참조는 lvalue일까, rvalue일까

재미있는 질문이다. `c`는 이름이 있고, 등호의 양쪽에 모두 올 수 있고, 여러 줄에 걸쳐 유효하다. 그러니 `c`라는 식은 **lvalue**다. 타입이 `int&&`인 것과 그 변수를 가리키는 식이 lvalue인 것은 별개다.

## 어디에 쓸까: 이동

rvalue 참조가 필요한 진짜 이유는 **"곧 사라질 값"을 구분할 수 있다는 것**이다. 곧 사라질 객체라면 내용을 복사하지 않고 통째로 가져와도 아무도 모른다.

```cpp
std::vector<int> a(1'000'000);

std::vector<int> b = a;                 // a는 lvalue. 100만 개를 복사한다
std::vector<int> c = std::move(a);      // 메모리의 주인만 바꾼다
```

`std::move`는 이름과 달리 아무것도 옮기지 않는다. `a`를 rvalue로 바꿔 부를 뿐이고, 실제로 옮기는 일은 rvalue 참조를 받는 이동 생성자가 한다. 옮긴 뒤의 `a`에 무엇이 남아 있는지는 기대하지 말고, 새 값을 넣기 전에는 읽지 않는다.

여기서 앞의 질문이 다시 나온다. 함수가 받은 rvalue 참조도 이름이 있으므로 lvalue다. 멤버로 옮기려면 `std::move`를 한 번 더 써야 한다.

```cpp
class Mesh {
public:
    explicit Mesh(std::vector<int>&& data)
        : indices(std::move(data)) {}   // move를 빠뜨리면 복사된다

private:
    std::vector<int> indices;
};
```

함께 읽기: [lvalue와 rvalue, 왼쪽과 오른쪽만으로는 부족할 때](/lvalue-rvalue-links/)
