---
title: Map은 순서가 있어야 하는 자료구조일까?
description: "Map이라면 반드시 순서가 있어야 한다는 말을 보고 C++, Java, C#, JavaScript, Python의 Map을 비교해 봤습니다."
date: 2016-12-07 01:07:00 +0900
updated: 2026-12-25
tags: [javascript, algorithm]
ref: is-map-ordered
original: https://zenoahn.tistory.com/29
---

Map은 키(key)와 값(value)의 쌍을 저장하는 자료구조로 알려져 있습니다. 그런데 웹에서 "순서(ordered)를 제공해야 Map이다"라는 글을 보았습니다. C++의 `std::map`이 레드-블랙 트리로 되어 있어 키 순서대로 나오기는 하지만, Map이라는 자료구조가 꼭 그래야 하는지 궁금해서 여러 언어를 찾아봤습니다.

## 순서에는 두 가지가 있다

먼저 말부터 나눠야 헷갈리지 않습니다.

- **정렬(sorted)**: 키의 크기 순서로 나온다.
- **삽입 순서(insertion order)**: 넣은 순서로 나온다.

`banana`, `apple`, `cherry`를 차례로 넣으면 정렬된 Map은 `apple, banana, cherry`로, 삽입 순서를 지키는 Map은 `banana, apple, cherry`로 나옵니다.

## 언어별 비교

| 언어 | 순서 없음 | 키로 정렬 | 삽입 순서 유지 |
| --- | --- | --- | --- |
| C++ | `std::unordered_map` | `std::map` | |
| Java | `HashMap` | `TreeMap` | `LinkedHashMap` |
| C# | `Dictionary` | `SortedDictionary` | `OrderedDictionary` |
| JavaScript | | | `Map` |
| Python | | | `dict` (3.7부터) |

### Java

`Map`은 키-값 쌍으로 무엇을 할 수 있는지 적어 둔 인터페이스입니다. 순서에 대한 약속은 없고, 구현체인 `HashMap`, `LinkedHashMap`, `TreeMap`이 저마다 다르게 동작합니다. 정렬이 필요하면 `Map`을 확장한 `SortedMap` 인터페이스를 씁니다.

### C#

C++의 `std::unordered_map`은 `Dictionary`에, `std::map`은 `SortedDictionary`에 해당합니다. 가장 자주 쓰는 `Dictionary`는 문서에서 순서를 보장하지 않는다고 밝히고 있습니다.

### JavaScript

`Map`은 정렬하지 않지만 넣은 순서는 지킵니다. 이미 있는 키의 값을 바꿔도 자리는 그대로이고, 지웠다가 다시 넣으면 맨 뒤로 갑니다.

```js
const m = new Map([["banana", 1], ["apple", 2], ["cherry", 3]]);
[...m.keys()];       // ["banana", "apple", "cherry"]

m.delete("banana");
m.set("banana", 1);
[...m.keys()];       // ["apple", "cherry", "banana"]
```

일반 객체를 Map처럼 쓸 때는 다릅니다. 숫자처럼 생긴 키가 먼저, 작은 순서로 나옵니다.

```js
Object.keys({ b: 1, 10: 1, 2: 1, a: 1 });   // ["2", "10", "b", "a"]
```

### C++

{% raw %}
```cpp
std::map<std::string, int> m{{"banana", 1}, {"apple", 2}, {"cherry", 3}};
for (const auto& [key, value] : m) std::cout << key << ' ';
// apple banana cherry
```
{% endraw %}

이름이 `map`인 쪽이 정렬되고, 순서가 없는 쪽에 `unordered_`가 붙어 있어서 "Map은 원래 순서가 있는 것"이라는 인상을 줍니다. 처음에 본 글도 아마 여기서 나온 말일 것입니다.

## 결론

Map은 키로 값을 찾는 자료구조이고, 순서가 있는지는 구현이 정합니다. 많은 언어가 기본 Map을 해시 테이블로 제공하면서 순서를 보장하지 않습니다.

그래서 순서에 기대는 코드를 쓴다면 내가 쓰는 자료형이 그 순서를 **약속하는지** 확인해야 합니다. 순서를 보장하지 않는 자료형도 데이터가 적을 때는 우연히 넣은 순서대로 나오곤 해서, 테스트로는 드러나지 않을 수 있습니다.

참고: Java [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), C# [Dictionary](https://learn.microsoft.com/ko-kr/dotnet/api/system.collections.generic.dictionary-2), JavaScript [Map](https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Global_Objects/Map)
