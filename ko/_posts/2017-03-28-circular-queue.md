---
title: 배열로 큐(Queue) 구현하기
description: 배열과 인덱스 두 개로 만드는 간단한 큐와, 자리를 다시 쓰는 원형 큐.
date: 2017-03-28 20:38:00 +0900
updated: 2026-12-25
tags: [cpp, algorithm]
ref: circular-queue
original: https://zenoahn.tistory.com/56
---

큐(Queue)는 먼저 넣은 것이 먼저 나오는(FIFO, First In First Out) 자료구조입니다. 배열과 인덱스 두 개로 간단하게 만들 수 있습니다.

## 가장 간단한 구현

`begin`은 다음에 꺼낼 자리, `end`는 다음에 넣을 자리를 가리킵니다.

| 동작 | 방법 |
| --- | --- |
| push | `[end]`에 값을 넣고 `end`를 1 늘린다 |
| pop | `[begin]`의 값을 꺼내고 `begin`을 1 늘린다 |
| size | `end - begin` |
| empty | `begin == end` |

명령을 입력받아 처리하는 예제입니다. 큐가 비었을 때 `pop`, `front`, `back`은 -1을 출력합니다.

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

입력과 출력은 이렇습니다.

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

push 횟수가 배열 크기를 넘지 않는 문제라면 이것으로 충분합니다. 하지만 `begin`과 `end`가 계속 커지기만 해서, 꺼낸 자리를 다시 쓰지 못합니다. 10,000번 넣으면 큐가 비어 있어도 더 넣을 수 없습니다.

## 원형 큐

배열의 끝에 닿으면 0번으로 돌아가게 하면 자리를 계속 다시 쓸 수 있습니다. 이것을 원형 큐(circular queue)라고 합니다.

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
    std::cout << queue.push(4) << '\n';     // 0, 가득 찼다

    int value;
    queue.pop(value);
    queue.push(4);                          // 1이 있던 자리에 들어간다
    while (queue.pop(value))
        std::cout << value << ' ';          // 2 3 4
}
```

`end`를 따로 두지 않고 개수(`count`)를 저장한 데는 이유가 있습니다. `begin`과 `end`만 있으면 큐가 비었을 때와 가득 찼을 때 모두 `begin == end`가 되어 구분할 수 없습니다. 개수를 저장하거나, 한 칸을 항상 비워 두어야 합니다.

원형 큐는 크기가 정해져 있고 메모리를 새로 할당하지 않아서, 네트워크 패킷이나 오디오처럼 데이터가 계속 흘러가는 곳에 많이 쓰입니다. 특별한 이유가 없다면 표준 라이브러리의 `std::queue`를 쓰면 됩니다.
