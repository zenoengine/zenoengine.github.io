---
title: Mean, median and mode
description: What the three common measures of a typical value mean, how to find them, and which one to use when.
date: 2018-06-10 17:55:00 +0900
updated: 2026-12-25
tags: [statistics]
ref: mean-median-mode
original: https://zenoahn.tistory.com/92
math: true
---

These are three ways to sum up a set of data in a single number.

| Name | Meaning |
| --- | --- |
| Mean | The sum of all values divided by how many there are |
| Median | The middle value when they are lined up in order |
| Mode | The value that appears most often |

## Mean

Add up all the values and divide by how many there are. This is what people usually mean by "average".

For the data 2, 3, 4, 5, 6:

$$
\frac{2 + 3 + 4 + 5 + 6}{5} = \frac{20}{5} = 4
$$

## Median

Let's find the median of 5, 2, 3, 4, 6.

1. Sort the values. → 2, 3, 4, 5, 6
2. Pick the one in the middle. → **4**

If there is an even number of values, there are two in the middle, so take the mean of the two. For 2, 3, 4, 5:

$$
\frac{3 + 4}{2} = 3.5
$$

## Mode

In 2, 2, 3, 4, 5, the mode is **2**, which appears twice.

There can be more than one mode. The modes of 1, 1, 2, 2, 3 are 1 and 2.

## Which one to use

A single outlier can shift the mean a lot. Say five people earn $2,000, $2,100, $2,200, $2,300 and $20,000 a month. The mean is $5,720, but four of them don't earn even half of that. The median, $2,200, is closer to the real picture.

- **Mean**: when the values are spread evenly. It takes every value into account.
- **Median**: when there are outliers, as with income, house prices or response times.
- **Mode**: when you want to know what is most common, such as a favorite color or a shoe size. It also works for data that isn't numeric.

## In Python

```python
from statistics import mean, median, multimode

pay = [2000, 2100, 2200, 2300, 20000]
print(mean(pay))      # 5720
print(median(pay))    # 2200
print(multimode([1, 1, 2, 2, 3]))    # [1, 2]
```
