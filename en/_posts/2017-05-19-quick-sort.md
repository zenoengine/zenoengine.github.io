---
title: Implementing quicksort in C++
description: Quicksort code that uses the middle element as the pivot, and why it slows down when many values are equal.
date: 2017-05-19 02:24:00 +0900
updated: 2026-12-25
tags: [cpp, algorithm]
ref: quick-sort
original: https://zenoahn.tistory.com/61
---

Quicksort picks a pivot, moves smaller values to the left and equal or larger values to the right, then sorts each side the same way.

```cpp
#include <iostream>
#include <random>
#include <utility>
#include <vector>

// Gathers values smaller than the pivot on the left and returns the pivot's final position
int partition(std::vector<int>& a, int low, int high) {
    int pivot = low + (high - low) / 2;
    int l = low, h = high;

    while (l < h) {
        while (l < h && a[l] < a[pivot]) ++l;
        while (l < h && a[h] >= a[pivot]) --h;

        if (l < h) {
            if (l == pivot) pivot = h;      // if the pivot moves, follow it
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

## What to look for in the code

- **It follows the pivot.** The pivot is remembered by index, so when a swap moves it, the index has to change too. Leave that line out and you end up comparing against the wrong value.
- **It picks the middle element.** If you use the first or last element, an array that is already sorted splits entirely to one side, which is the slowest case. Picking the middle avoids this.
- **It computes `low + (high - low) / 2`.** With a very large array, the addition in `(low + high) / 2` can go past the range of `int`.

## Time complexity

It is `O(n log n)` on average and `O(n²)` at worst. This code hits the worst case **when many values are equal**, because everything equal to the pivot goes to the right and the split becomes lopsided. Counting the comparisons shows a big difference.

| 10,000 elements | Comparisons |
| --- | --- |
| Random values | about 210,000 |
| Already sorted | about 120,000 |
| All equal | about 50 million |

A three-way partition, which groups the values equal to the pivot separately, solves this.

In real programs, use `std::sort`. Most implementations start with quicksort and switch to heapsort when the splits get lopsided, so even the worst case is `O(n log n)`.
