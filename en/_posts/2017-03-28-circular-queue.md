---
title: Implementing a queue with an array
description: A simple queue made from an array and two indices, and a circular queue that reuses its slots.
date: 2017-03-28 20:38:00 +0900
updated: 2026-12-25
tags: [cpp, algorithm]
ref: circular-queue
original: https://zenoahn.tistory.com/56
---

A queue is a data structure where the first item in is the first item out (FIFO, First In First Out). You can build a simple one from an array and two indices.

## The simplest version

`begin` is the slot to take from next, and `end` is the slot to fill next.

| Operation | How |
| --- | --- |
| push | Store the value in `[end]` and add 1 to `end` |
| pop | Take the value from `[begin]` and add 1 to `begin` |
| size | `end - begin` |
| empty | `begin == end` |

This example reads commands and carries them out. When the queue is empty, `pop`, `front` and `back` print -1.

```cpp
#include <iostream>
#include <string>

int main() {
    std::ios_base::sync_with_stdio(false);

    static int queue[10000];
    int begin = 0, end = 0;

    int n;
    std::cin >> n;
    while (n--) {
        std::string command;
        std::cin >> command;
        const bool empty = (begin == end);

        if (command == "push")
            std::cin >> queue[end++];
        else if (command == "pop")
            std::cout << (empty ? -1 : queue[begin++]) << '\n';
        else if (command == "front")
            std::cout << (empty ? -1 : queue[begin]) << '\n';
        else if (command == "back")
            std::cout << (empty ? -1 : queue[end - 1]) << '\n';
        else if (command == "size")
            std::cout << end - begin << '\n';
        else if (command == "empty")
            std::cout << empty << '\n';
    }
}
```

The input and output look like this.

```text
7
push 1
push 2
front       → 1
pop         → 1
size        → 1
pop         → 2
pop         → -1
```

This is enough for problems where the number of pushes never exceeds the size of the array. But `begin` and `end` only ever grow, so slots you have taken from are never reused. After 10,000 pushes you can't add anything more, even if the queue is empty.

## Circular queue

If the index goes back to 0 when it reaches the end of the array, the slots can be reused forever. This is called a circular queue.

{% include fig/circular-queue.svg %}

```cpp
#include <array>
#include <cstddef>
#include <iostream>

template <typename T, std::size_t N>
class CircularQueue {
public:
    bool empty() const { return count == 0; }
    bool full() const { return count == N; }
    std::size_t size() const { return count; }

    bool push(const T& value) {
        if (full()) return false;
        data[(begin + count) % N] = value;
        ++count;
        return true;
    }

    bool pop(T& value) {
        if (empty()) return false;
        value = data[begin];
        begin = (begin + 1) % N;
        --count;
        return true;
    }

private:
    std::array<T, N> data{};
    std::size_t begin = 0;
    std::size_t count = 0;
};

int main() {
    CircularQueue<int, 3> queue;
    queue.push(1);
    queue.push(2);
    queue.push(3);
    std::cout << queue.push(4) << '\n';     // 0, the queue is full

    int value;
    queue.pop(value);
    queue.push(4);                          // goes into the slot where 1 was
    while (queue.pop(value))
        std::cout << value << ' ';          // 2 3 4
}
```

There is a reason for storing `count` instead of keeping an `end`. With only `begin` and `end`, `begin == end` is true both when the queue is empty and when it is full, so you can't tell the two apart. You have to store the count, or always leave one slot empty.

A circular queue has a fixed size and never allocates new memory, so it is often used where data keeps flowing, such as network packets or audio. Unless you have a particular reason, just use `std::queue` from the standard library.
