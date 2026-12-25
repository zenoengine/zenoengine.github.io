---
title: C++11의 중괄호 초기화(uniform initialization)
description: 변수, 배열, 컨테이너를 모두 중괄호로 초기화하는 문법. 값이 잘리는 실수를 막아 주지만 조심할 곳도 있습니다.
date: 2018-02-06 23:42:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: uniform-initialization
original: https://zenoahn.tistory.com/78
---

옛 C++은 무엇을 초기화하느냐에 따라 문법이 달랐다. C++11부터는 모두 중괄호 앞에 평등하다.

## 전과 후

예전에는 컨테이너에 값을 넣으려면 하나씩 추가해야 했다.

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

중괄호를 쓰면 이렇게 된다.

{% raw %}
```cpp
int i{3};
int arr[]{1, 2, 3, 4, 5};
std::vector<int> v{1, 2, 3, 4, 5};
std::set<int> s{1, 2, 3, 4, 5};
std::map<int, std::string> m{{0, "zero"}, {1, "one"}, {2, "two"}};
```
{% endraw %}

함수에 넘길 때도 변수를 따로 만들 필요가 없다.

```cpp
int total = sum({10, 20, 30, 40});      // int sum(const std::vector<int>&)
```

## 값이 잘리는 것을 막아 준다

이 문법에서 가장 마음에 드는 점이다. 담을 수 없는 값을 넣으려 하면 컴파일러가 막아 준다. 이런 변환을 축소 변환(narrowing conversion)이라고 한다.

```cpp
int a1 = 3.4;       // 소수점이 잘려 3이 된다
char c1 = 256;      // char의 범위를 넘어 0이 된다

int a2{3.4};        // 오류
char c2{256};       // 오류
```

상수가 아닌 변수를 넣을 때도 마찬가지다. `double` 변수 `d`로 `int a{d};`라고 쓰면 값이 딱 맞더라도 오류이고, 정말 잘라도 된다면 `static_cast<int>(d)`로 의도를 드러내야 한다.

## 0으로 초기화하기

빈 중괄호는 기본값으로 초기화한다. 초기화를 빠뜨려 쓰레기 값을 읽는 실수를 줄일 수 있다.

```cpp
int count;          // 지역 변수라면 어떤 값이 들어 있을지 모른다
int zero{};         // 0
int* pointer{};     // nullptr
```

함수 선언으로 오해받는 문제도 사라진다.

```cpp
Timer t();          // 변수가 아니라 Timer를 돌려주는 함수 t의 선언
Timer t2{};         // 변수
```

## 조심할 곳

중괄호로 받는 생성자(`std::initializer_list`)가 있으면 그쪽이 **먼저** 선택된다. `vector`에서 자주 실수한다.

```cpp
std::vector<int> a(5, 1);       // 1이 다섯 개
std::vector<int> b{5, 1};       // 5와 1, 두 개
```

개수를 정해서 만들 때는 괄호를, 들어갈 값을 적을 때는 중괄호를 쓰면 헷갈리지 않는다.

`auto`와 함께 쓸 때는 등호가 있는지에 따라 달라진다.

```cpp
auto x{1};          // int
auto y = {1};       // std::initializer_list<int>
```
