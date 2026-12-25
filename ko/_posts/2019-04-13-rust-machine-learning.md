---
title: Rust로 머신 러닝을 할 수 있을까
description: Rust의 머신 러닝 생태계를 정리한 사이트 Are we learning yet?와 살펴볼 만한 라이브러리들.
date: 2019-04-13 20:25:00 +0900
updated: 2026-12-25
tags: [ai]
ref: rust-machine-learning
original: https://zenoahn.tistory.com/98
---

Rust로 머신 러닝을 할 수 있는지 궁금하다면 [Are we learning yet?](https://www.arewelearningyet.com/)을 보면 됩니다. Rust의 머신 러닝 라이브러리를 분야별로 정리해 둔 사이트입니다.

## 살펴볼 만한 라이브러리

| 하려는 일 | 라이브러리 |
| --- | --- |
| 다차원 배열 (NumPy) | [ndarray](https://github.com/rust-ndarray/ndarray) |
| 표 데이터 처리 (pandas) | [Polars](https://github.com/pola-rs/polars) |
| 고전적인 머신 러닝 (scikit-learn) | [linfa](https://github.com/rust-ml/linfa) |
| 딥러닝 학습과 추론 | [Burn](https://github.com/tracel-ai/burn) |
| 가벼운 추론, 언어 모델 실행 | [Candle](https://github.com/huggingface/candle) |
| PyTorch를 Rust에서 부르기 | [tch-rs](https://github.com/LaurentMazare/tch-rs) |
| ONNX 모델 실행 | [ort](https://github.com/pykeio/ort) |

괄호 안은 Python에서 비슷한 일을 하는 라이브러리입니다.

## 언제 어울릴까

모델을 연구하고 학습하는 일은 여전히 Python이 편합니다. 자료와 예제가 압도적으로 많습니다.

Rust는 학습이 끝난 모델을 제품에 넣을 때 어울립니다. Python 없이 실행 파일 하나로 배포할 수 있고, 메모리를 예측하기 쉽습니다. Python에서 학습한 모델을 ONNX로 저장해 Rust에서 실행하는 것도 좋은 방법입니다.

> 2019년에 이 사이트를 처음 소개했을 때는 실험적인 라이브러리가 대부분이었습니다. 위의 표는 2026년에 새로 정리한 것입니다.
{: .note}
