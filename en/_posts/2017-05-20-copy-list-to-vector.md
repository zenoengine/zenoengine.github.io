---
title: "Copying values between std::list and std::vector"
description: "How to move values between containers with constructors, assign, insert, and std::copy with back_inserter."
date: 2017-05-20 19:54:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: copy-list-to-vector
original: https://zenoahn.tistory.com/62
---

Here is how to copy values into a different type of container. With iterators, it works the same way for `list`, `vector` and `set`.

## Making a new container: the constructor

This is the simplest way.

```cpp
std::list<int> list{1, 2, 3};
std::vector<int> vector(list.begin(), list.end());
```

Use parentheses. With braces, it can mean that you want to store the two iterators as elements.

## Filling an existing container

```cpp
vector.assign(list.begin(), list.end());                // replace the existing values
vector.insert(vector.end(), list.begin(), list.end());  // append to the end
```

## Filtering or changing values

A loop is easy to read.

```cpp
for (int value : list)
    if (value > 1)
        vector.push_back(value * 10);
```

The functions in `<algorithm>` work too.

```cpp
std::copy(list.begin(), list.end(), std::back_inserter(vector));

std::copy_if(list.begin(), list.end(), std::back_inserter(vector),
             [](int value) { return value > 1; });
```

`std::back_inserter` (from `<iterator>`) calls `push_back` each time a value is written. If you pass `vector.begin()` instead, no room is made and the existing slots are overwritten, so with an empty `vector` you write to invalid memory.

## Which one to use

| Situation | Method |
| --- | --- |
| Making a new container | Constructor |
| Replacing all the contents | `assign` |
| Appending to the end | `insert` |
| Only matching values, or changed values | Loop, `copy_if`, `transform` |

`assign` and `insert` work out in advance how many values are coming and allocate the memory once, so there are fewer reallocations than with one `push_back` at a time. Since C++23 you can also pass the range itself, as in `std::vector<int> v(std::from_range, list);`.
