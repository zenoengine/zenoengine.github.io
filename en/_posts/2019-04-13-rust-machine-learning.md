---
title: Can you do machine learning in Rust?
description: Are we learning yet? is a site that tracks the Rust machine learning ecosystem. Here it is, along with some libraries worth a look.
date: 2019-04-13 20:25:00 +0900
updated: 2026-12-25
tags: [ai]
ref: rust-machine-learning
original: https://zenoahn.tistory.com/98
---

If you're wondering whether you can do machine learning in Rust, take a look at [Are we learning yet?](https://www.arewelearningyet.com/). The site lists Rust's machine learning libraries by area.

## Libraries worth a look

| Task | Library |
| --- | --- |
| Multidimensional arrays (NumPy) | [ndarray](https://github.com/rust-ndarray/ndarray) |
| Tabular data (pandas) | [Polars](https://github.com/pola-rs/polars) |
| Classical machine learning (scikit-learn) | [linfa](https://github.com/rust-ml/linfa) |
| Deep learning training and inference | [Burn](https://github.com/tracel-ai/burn) |
| Lightweight inference, running language models | [Candle](https://github.com/huggingface/candle) |
| Calling PyTorch from Rust | [tch-rs](https://github.com/LaurentMazare/tch-rs) |
| Running ONNX models | [ort](https://github.com/pykeio/ort) |

The names in parentheses are Python libraries that do a similar job.

## When Rust is a good fit

For researching and training models, Python is still more convenient. It has far more documentation and examples.

Rust fits when you want to put a trained model into a product. You can ship a single executable without Python, and memory use is easier to predict. Training a model in Python, saving it as ONNX and running it in Rust is also a good approach.

> When I first wrote about this site in 2019, most of the libraries were experimental. I put together the table above in 2026.
{: .note}
