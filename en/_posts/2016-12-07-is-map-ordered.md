---
title: Does a map have to be ordered?
description: "I read that a map must be ordered to count as a map, so I compared the maps in C++, Java, C#, JavaScript and Python."
date: 2016-12-07 01:07:00 +0900
updated: 2026-12-25
tags: [javascript, algorithm]
ref: is-map-ordered
original: https://zenoahn.tistory.com/29
---

A map is usually described as a data structure that stores pairs of keys and values. Then I read a post on the web claiming that "it's only a map if it is ordered". C++'s `std::map` is a red-black tree, so it does come out in key order. But does a map as a data structure have to work that way? I was curious, so I looked at several languages.

## There are two kinds of order

It helps to separate the terms first.

- **Sorted**: items come out in order of their keys.
- **Insertion order**: items come out in the order you put them in.

If you insert `banana`, `apple` and `cherry` in that order, a sorted map gives you `apple, banana, cherry`, and a map that keeps insertion order gives you `banana, apple, cherry`.

## Comparing languages

| Language | Unordered | Sorted by key | Keeps insertion order |
| --- | --- | --- | --- |
| C++ | `std::unordered_map` | `std::map` | |
| Java | `HashMap` | `TreeMap` | `LinkedHashMap` |
| C# | `Dictionary` | `SortedDictionary` | `OrderedDictionary` |
| JavaScript | | | `Map` |
| Python | | | `dict` (since 3.7) |

### Java

`Map` is an interface that describes what you can do with key-value pairs. It promises nothing about order, and the implementations `HashMap`, `LinkedHashMap` and `TreeMap` each behave differently. If you need sorting, use the `SortedMap` interface, which extends `Map`.

### C#

`Dictionary` corresponds to C++'s `std::unordered_map`, and `SortedDictionary` to `std::map`. The documentation for `Dictionary`, the one used most often, says that the order is not guaranteed.

### JavaScript

`Map` doesn't sort, but it does keep insertion order. Changing the value of an existing key leaves it where it was. If you delete a key and add it again, it goes to the end.

```js
const m = new Map([["banana", 1], ["apple", 2], ["cherry", 3]]);
[...m.keys()];       // ["banana", "apple", "cherry"]

m.delete("banana");
m.set("banana", 1);
[...m.keys()];       // ["apple", "cherry", "banana"]
```

Using a plain object as a map is different. Keys that look like numbers come first, from smallest to largest.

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

The sorted one is the one named `map`, and the one without order carries the `unordered_` prefix. That gives the impression that a map is ordered by nature. The post I read probably got the idea from here.

## Conclusion

A map is a data structure for finding a value by its key. Whether it has an order is up to the implementation. Many languages provide a hash table as their default map and don't guarantee any order.

So if your code depends on order, check that the type you are using actually **promises** that order. With little data, even a type that guarantees nothing often happens to come out in insertion order, so tests may not catch the problem.

References: Java [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), C# [Dictionary](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.dictionary-2), JavaScript [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
