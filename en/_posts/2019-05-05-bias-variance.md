---
title: Diagnosing a model with bias and variance
description: Comparing training error with dev error tells you what your model is missing. Here is what to do when bias is high and when variance is high.
date: 2019-05-05 21:38:00 +0900
updated: 2026-12-25
tags: [deep-learning]
ref: bias-variance
original: https://zenoahn.tistory.com/105
---

When you aren't happy with a model's performance, should you collect more data or make the network bigger? You can find out by comparing the **error on the training data** with the **error on the dev (validation) data**.

## Diagnosis

If the task is telling cats from dogs, people almost never get it wrong. Taking human error as close to 0%, the model's errors tell you this.

| Training error | Dev error | Diagnosis |
| --- | --- | --- |
| 1% | 11% | High variance |
| 15% | 16% | High bias |
| 15% | 30% | Both high |
| 0.5% | 1% | Both low |

- **High bias**: the model can't even get the training data right. This is called underfitting. Look at the gap between human error and training error.
- **High variance**: the model does well on the training data but poorly on data it hasn't seen. This is called overfitting. Look at the gap between training error and dev error.

## Human error is the baseline

If the problem is harder, the baseline changes too. If the photos are so blurry that people also get about 15% of them wrong, a training error of 15% doesn't mean high bias. In that case the second row of the table is actually a well-trained model.

## How to fix it

| High bias | High variance |
| --- | --- |
| Make the network bigger | Collect more data |
| Train longer | Add regularization |
| Try a different architecture | Try a different architecture |

Bias comes first. Once the model can fit the training data, work on reducing the variance.

If the problem is bias, collecting more data doesn't help, because the model isn't even learning from the data it already has. That is why you should diagnose before you start gathering data.

## The bias-variance tradeoff

It used to be taken for granted that reducing one would increase the other. Making a model more complex lowered its bias but raised its variance.

In deep learning, people don't talk about this as much as they used to. With proper regularization, a bigger network has lower bias with almost no increase in variance. More data lowers variance without affecting bias. Having a way to reduce each one separately is one of the reasons deep learning has done so well in supervised learning.
