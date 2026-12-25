---
title: C++로 퀵 정렬 구현하기
description: 가운데 값을 기준(pivot)으로 삼는 퀵 정렬 코드와, 같은 값이 많을 때 느려지는 이유.
date: 2017-05-19 02:24:00 +0900
updated: 2026-12-25
tags: [cpp, algorithm]
ref: quick-sort
original: https://zenoahn.tistory.com/61
---

퀵 정렬은 기준값(pivot)을 하나 정해 작은 값은 왼쪽, 크거나 같은 값은 오른쪽으로 보낸 다음, 양쪽을 같은 방법으로 다시 정렬합니다.

```cpp
#include <iostream>
#include <random>
#include <utility>
#include <vector>

// 기준값보다 작은 값을 왼쪽으로 모으고, 기준값의 최종 위치를 돌려준다
int partition(std::vector<int>& a, int low, int high) {
    int pivot = low + (high - low) / 2;
    int l = low, h = high;

    while (l < h) {
        while (l < h && a[l] < a[pivot]) ++l;
        while (l < h && a[h] >= a[pivot]) --h;

        if (l < h) {
            if (l == pivot) pivot = h;      // 기준값이 옮겨지면 위치도 따라간다
            std::swap(a[l], a[h]);
        }
    }

    std::swap(a[pivot], a[h]);
    return h;
}

void quickSort(std::vector<int>& a, int low, int high) {
    if (low >= high) return;

    int pivot = partition(a, low, high);
    quickSort(a, low, pivot - 1);
    quickSort(a, pivot + 1, high);
}

void print(const char* label, const std::vector<int>& a) {
    std::cout << label;
    for (int value : a) std::cout << value << ' ';
    std::cout << '\n';
}

int main() {
    std::mt19937 random(1);
    std::vector<int> numbers(10);
    for (int& value : numbers) value = random() % 100;

    print("before: ", numbers);
    quickSort(numbers, 0, static_cast<int>(numbers.size()) - 1);
    print("after:  ", numbers);
}
```

## 코드에서 볼 곳

- **기준값의 위치를 따라간다.** 기준값을 인덱스로 기억하기 때문에, 교환하면서 기준값이 옮겨지면 인덱스도 고쳐야 합니다. 이 줄을 빼면 엉뚱한 값과 비교하게 됩니다.
- **가운데 값을 고른다.** 맨 앞이나 맨 뒤를 기준으로 잡으면 이미 정렬된 배열에서 한쪽으로만 나뉘어 가장 느려집니다. 가운데를 고르면 이 경우를 피할 수 있습니다.
- **`low + (high - low) / 2`** 로 계산합니다. `(low + high) / 2`는 배열이 아주 크면 더하다가 `int` 범위를 넘을 수 있습니다.

## 시간 복잡도

평균 `O(n log n)`, 가장 나쁠 때 `O(n²)`입니다. 이 코드는 **같은 값이 많으면** 가장 나쁜 경우가 됩니다. 기준값과 같은 값을 모두 오른쪽으로 보내서 한쪽으로 치우치기 때문입니다. 비교 횟수를 세어 보면 차이가 큽니다.

| 원소 10,000개 | 비교 횟수 |
| --- | --- |
| 무작위 값 | 약 21만 번 |
| 이미 정렬됨 | 약 12만 번 |
| 모두 같은 값 | 약 5,000만 번 |

기준값과 같은 값을 따로 모아 두는 3방향 분할(three-way partition)을 쓰면 해결됩니다.

실제 프로그램에서는 `std::sort`를 쓰세요. 대부분의 구현이 퀵 정렬로 시작해 치우치면 힙 정렬로 바꾸기 때문에 가장 나쁠 때도 `O(n log n)`입니다.
