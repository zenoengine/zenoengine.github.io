---
title: "std::list와 std::vector 사이에 값 복사하기"
description: "생성자, assign, insert, std::copy와 back_inserter로 컨테이너끼리 값을 옮기는 방법."
date: 2017-05-20 19:54:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: copy-list-to-vector
original: https://zenoahn.tistory.com/62
---

종류가 다른 컨테이너로 값을 복사하는 방법입니다. 반복자(iterator)를 쓰면 `list`, `vector`, `set` 어느 쪽이든 똑같이 됩니다.

## 새로 만들 때: 생성자

가장 간단합니다.

```cpp
std::list<int> list{1, 2, 3};
std::vector<int> vector(list.begin(), list.end());
```

괄호를 써야 합니다. 중괄호를 쓰면 반복자 두 개를 원소로 넣으려는 뜻이 될 수 있습니다.

## 이미 있는 컨테이너에 넣을 때

```cpp
vector.assign(list.begin(), list.end());                // 기존 값을 바꾼다
vector.insert(vector.end(), list.begin(), list.end());  // 뒤에 덧붙인다
```

## 값을 걸러 내거나 바꿀 때

반복문이 읽기 쉽습니다.

```cpp
for (int value : list)
    if (value > 1)
        vector.push_back(value * 10);
```

`<algorithm>`의 함수로도 됩니다.

```cpp
std::copy(list.begin(), list.end(), std::back_inserter(vector));

std::copy_if(list.begin(), list.end(), std::back_inserter(vector),
             [](int value) { return value > 1; });
```

`std::back_inserter`(`<iterator>`)는 값을 쓸 때마다 `push_back`을 불러 줍니다. 이것 없이 `vector.begin()`을 넘기면 자리를 만들지 않고 있는 자리에 덮어쓰기 때문에, 비어 있는 `vector`라면 잘못된 메모리에 쓰게 됩니다.

## 무엇을 쓸까

| 상황 | 방법 |
| --- | --- |
| 새 컨테이너를 만든다 | 생성자 |
| 내용을 통째로 바꾼다 | `assign` |
| 뒤에 덧붙인다 | `insert` |
| 조건에 맞는 것만, 또는 바꿔서 | 반복문, `copy_if`, `transform` |

`assign`과 `insert`는 몇 개가 들어올지 미리 계산해 메모리를 한 번에 잡으므로, 하나씩 `push_back`하는 것보다 재할당이 적습니다. C++23부터는 `std::vector<int> v(std::from_range, list);`처럼 범위를 그대로 넘길 수도 있습니다.
