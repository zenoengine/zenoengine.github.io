---
title: Quartiles and the IQR
description: How to find Q1, Q2 and Q3, the points that split data into four, what the IQR says about the middle half, and how to read a box plot.
date: 2018-06-13 16:36:00 +0900
updated: 2026-12-25
tags: [statistics]
ref: quartiles
original: https://zenoahn.tistory.com/94
math: true
---

Quartiles are the **three points that split sorted data into four equal parts**.

| Name | Position |
| --- | --- |
| $$Q_1$$ | 25% from the bottom |
| $$Q_2$$ | 50%, the same as the median |
| $$Q_3$$ | 75% from the bottom |

## How to find them

Say these are the scores of a class of 12.

98, 90, 70, 18, 92, 92, 55, 83, 45, 95, 88, 76

**1. Sort them.**

18, 45, 55, 70, 76, 83, 88, 90, 92, 92, 95, 98

**2. Find the median.** This is $$Q_2$$.

$$
Q_2 = \frac{83 + 88}{2} = 85.5
$$

**3. Split the data in half at the median, then find the median of each half.**

$$
Q_1 = \frac{55 + 70}{2} = 62.5, \qquad Q_3 = \frac{92 + 92}{2} = 92
$$

The data is now split into four groups of three.

18, 45, 55 / 70, 76, 83 / 88, 90, 92 / 92, 95, 98

## IQR

The IQR (interquartile range) is the difference between $$Q_3$$ and $$Q_1$$. It shows **how spread out the middle half is**.

$$
IQR = Q_3 - Q_1 = 92 - 62.5 = 29.5
$$

So the middle half of this class falls within 29.5 points. The full range, 98 − 18 = 80 points, is stretched a lot by the single score of 18, but the IQR isn't affected by the values at either end.

## Box plots

A box plot shows all of these values at a glance.

{% include fig/box-plot.svg %}

- The box runs from $$Q_1$$ to $$Q_3$$. Its width is the IQR.
- The line inside the box is the median. Here it sits toward the right, which tells you that the high scores are bunched together and the low scores are spread out.
- Values farther than $$1.5 \times IQR$$ from the box are usually treated as outliers and drawn as separate points. Here the lower limit is $$62.5 - 44.25 = 18.25$$, so strictly speaking, 18 is an outlier.

## Why different programs give different values

```python
import numpy as np

scores = [98, 90, 70, 18, 92, 92, 55, 83, 45, 95, 88, 76]
print(np.percentile(scores, [25, 50, 75]))    # [66.25 85.5  92.  ]
```

NumPy says $$Q_1$$ is 66.25. That isn't wrong. It just picks a different spot between the two values. There are several ways to calculate quartiles, and the differences almost disappear as the data grows. When you compare quartiles, make sure they were calculated the same way.
