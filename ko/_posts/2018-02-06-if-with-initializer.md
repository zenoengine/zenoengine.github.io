---
title: C++17의 초기화가 있는 if 문
description: if 문 안에서 변수를 만들고 바로 검사하는 문법. 변수가 필요한 곳에서만 살아 있게 됩니다.
date: 2018-02-06 23:29:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: if-with-initializer
original: https://zenoahn.tistory.com/77
---

C++17에 추가된 좋은 기능을 짧게 코드로 소개한다.

```cpp
bool ret = foo();
if (ret) {
    std::cout << "success";
}
// ret은 여기서도 살아 있다
```

이제 이렇게 쓸 수 있다.

```cpp
if (bool ret = foo(); ret) {    // (변수 만들기; 조건 검사)
    std::cout << "success";
}
// 여기서는 ret이 없다
```

`ret`은 `if`와 그에 딸린 `else` 안에서만 존재한다.

이 문법이 마음에 드는 이유는 두 가지다.

1. 쓰고 난 변수가 바로 사라져서, 나중에 실수로 다시 쓰는 일을 막아 준다.
2. `ret2`, `ret3`처럼 이름을 새로 짓지 않고 같은 이름을 계속 쓸 수 있다.

## 잘 어울리는 곳

맵에서 값을 찾을 때 가장 자주 쓰게 된다.

```cpp
if (auto it = users.find(id); it != users.end())
    std::cout << it->second;
else
    std::cout << "not found";
```

`if` 문이 도는 동안에만 잠그고 싶을 때도 좋다. `lock`은 `if`와 `else`가 끝나면 풀린다.

```cpp
if (std::lock_guard lock(mutex); !queue.empty()) {
    // 잠긴 상태에서 꺼낸다
}
```

이때 `lock`이라는 이름을 빠뜨리지 않도록 주의한다. `std::lock_guard{mutex}`처럼 이름 없이 만들면 임시 객체라서 만들자마자 사라지고, 잠금도 바로 풀린다.

`switch`에도 똑같이 쓸 수 있다.

```cpp
switch (auto state = connection.state(); state) {
    // …
}
```

포인터처럼 값 자체로 참과 거짓을 가릴 수 있다면 예전부터 있던 짧은 문법으로 충분하다.

```cpp
if (auto* actor = FindActor(name))
    actor->Destroy();
```
