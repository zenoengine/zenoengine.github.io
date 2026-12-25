---
title: Weighted mean
description: The weighted mean is for values that differ in importance. We work through a course grade where exams and attendance count differently.
date: 2018-06-10 18:36:00 +0900
updated: 2026-12-25
tags: [statistics]
ref: weighted-mean
original: https://zenoahn.tistory.com/93
math: true
---

A weighted mean is the mean to use **when some values matter more than others**. Multiply each value by its weight, add up the results, and divide by the sum of the weights.

$$
\bar{x} = \frac{\sum_{i=1}^{n} w_i x_i}{\sum_{i=1}^{n} w_i}
$$

## Calculating a course grade

Let's calculate a student's grade in one course. Each item counts for a different share.

| Item | Weight | Score | Weight × score |
| --- | --- | --- | --- |
| Midterm | 40 | 70 | 2800 |
| Quizzes | 10 | 90 | 900 |
| Attendance | 10 | 100 | 1000 |
| Final | 40 | 75 | 3000 |
| Total | 100 | | 7700 |

$$
\frac{7700}{100} = 77
$$

A plain mean of the four scores would be 83.75. The student did well on quizzes and attendance, but their weights are low, so they didn't raise the grade much.

## Good to know

- If all the weights are equal, the result is the same as the ordinary mean.
- If the weights add up to 1, you don't need to divide. Use 0.4 and 0.1 instead of 40 and 10, and you only have to multiply and add.
- Taking the mean of means also calls for a weighted mean. If a class of 10 averages 90 and a class of 40 averages 70, the overall mean is not 80 but $$(10 \times 90 + 40 \times 70) / 50 = 74$$.

## In Python

```python
from statistics import fmean

print(fmean([70, 90, 100, 75], weights=[40, 10, 10, 40]))    # 77.0
```

The `weights` argument of `fmean` is available from Python 3.11. With NumPy, use `np.average(x, weights=w)`.
