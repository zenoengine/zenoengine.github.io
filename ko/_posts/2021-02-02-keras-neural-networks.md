---
title: "인공 신경망 기초: 퍼셉트론에서 다층 신경망까지"
description: 뉴런 하나로 할 수 있는 일과 없는 일, 층을 쌓는 이유, 역전파와 활성화 함수, 그리고 하이퍼파라미터를 정하는 방법. 핸즈온 머신러닝 10장을 읽고 정리했다.
date: 2021-02-02 01:38:00 +0900
updated: 2026-12-25
tags: [deep-learning, python]
ref: keras-neural-networks
original: https://zenoahn.tistory.com/111
math: true
---

『핸즈온 머신러닝』 2판의 10장 「케라스를 사용한 인공 신경망 소개」를 읽고 정리했다.

새를 보고 비행기를 만들었지만 비행기가 날개를 펄럭이지는 않는다. 인공 신경망도 뇌에서 영감을 받았지만 점점 생물학적 뉴런과는 다른 것이 되어 가고 있다.

## 뉴런으로 논리 계산하기

1943년에 매컬러와 피츠는 뉴런을 아주 단순하게 만든 모델을 내놓았다. 입력과 출력은 0과 1뿐이고, 정해진 개수 이상의 입력이 켜지면 출력이 켜진다.

두 개 이상 켜져야 활성화된다고 하면 이런 계산을 할 수 있다.

| 계산 | 연결 |
| --- | --- |
| A 그대로 | A에서 두 줄을 연결한다 |
| A 그리고 B | A와 B에서 한 줄씩 연결한다 |
| A 또는 B | A와 B에서 두 줄씩 연결한다 |

단순한 뉴런도 연결하면 어떤 논리식이든 계산할 수 있다는 것을 보였다.

## 퍼셉트론

1957년에 로젠블랫이 제안한 퍼셉트론은 TLU(threshold logic unit)라는 뉴런을 쓴다. 입력이 0과 1이 아니라 숫자이고, 연결마다 가중치가 있다.

{% include fig/threshold-unit.svg %}

$$
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b, \qquad \hat{y} = \text{step}(z)
$$

입력에 가중치를 곱해 모두 더하고 편향 $$b$$를 더한 다음, 0보다 크면 1을, 아니면 0을 낸다. TLU 하나로 자료를 두 종류로 나눌 수 있다. 입력이 두 개면 평면에 직선 하나를 긋는 것과 같다.

학습은 틀렸을 때 가중치를 조금씩 고치는 것이다.

$$
w_i \leftarrow w_i + \eta \, (y - \hat{y}) \, x_i
$$

정답 $$y$$와 예측 $$\hat{y}$$가 같으면 바뀌지 않는다. $$\eta$$는 한 번에 얼마나 고칠지 정하는 학습률이다.

scikit-learn으로 붓꽃이 세토사 품종인지 맞혀 보자. 꽃잎의 길이와 너비만 쓴다.

```python
from sklearn.datasets import load_iris
from sklearn.linear_model import Perceptron

iris = load_iris()
X = iris.data[:, (2, 3)]    # 꽃잎 길이, 꽃잎 너비
y = (iris.target == 0).astype(int)

model = Perceptron(max_iter=100, random_state=42)
model.fit(X, y)

print(model.predict([[2, 0.5]]))    # [1]
print(model.score(X, y))            # 1.0
```

여러 개의 TLU를 한 층에 놓으면 여러 종류를 한꺼번에 구분할 수 있다. 앞 층의 모든 뉴런과 연결된 층을 완전 연결 층, 또는 밀집 층(dense layer)이라고 한다.

## 층을 쌓는 이유

퍼셉트론은 직선 하나로 나뉘지 않는 문제를 풀지 못한다. 둘 중 하나만 1일 때 1이 되는 XOR이 대표적이다.

{% include fig/xor-problem.svg %}

층을 쌓으면 해결된다. 첫 층의 뉴런 둘이 직선을 하나씩 긋고, 다음 층이 그 결과를 합치면 두 직선 사이만 골라낼 수 있다.

{% include fig/multilayer-perceptron.svg %}

입력층과 출력층 사이의 층을 은닉층이라 하고, 은닉층을 여러 개 쌓은 것을 심층 신경망(DNN)이라고 한다.

## 역전파

층을 쌓으면 좋다는 것은 알았지만 어떻게 학습시킬지는 오랫동안 풀지 못했다. 1986년에 루멜하트, 힌턴, 윌리엄스가 발표한 역전파(backpropagation)가 돌파구가 됐다.

1. 데이터를 작은 묶음(미니배치)으로 나누어 하나씩 처리한다. 전체를 한 번 도는 것을 에포크라고 한다.
2. **정방향 계산**: 입력층에서 출력층까지 계산하고 중간 결과를 저장한다.
3. 출력과 정답의 차이(손실)를 구한다.
4. **역방향 계산**: 출력층에서 거꾸로 가면서, 각 가중치가 손실에 얼마나 영향을 주었는지(기울기)를 미분의 연쇄 법칙으로 구한다.
5. 손실이 줄어드는 방향으로 가중치를 조금씩 고친다.

뒤에서부터 계산하면 앞에서 구한 값을 다시 쓸 수 있다. 가중치가 수백만 개여도 정방향과 역방향, 두 번만 훑으면 모든 기울기가 나온다.

## 활성화 함수

계단 함수는 평평해서 기울기가 어디서나 0이다. 어느 쪽으로 고쳐야 할지 알 수 없으므로 역전파를 쓸 수 없다. 그래서 기울기가 있는 함수로 바꾸었다.

{% include fig/activation-functions.svg %}

```python
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def relu(z):
    return np.maximum(0, z)
```

활성화 함수가 없으면 층을 쌓는 의미도 없다. 직선에 직선을 이어도 직선이기 때문이다. $$f(x) = 2x + 3$$과 $$g(x) = 5x - 1$$을 이으면

$$
f(g(x)) = 2(5x - 1) + 3 = 10x + 1
$$

층이 두 개여도 하나인 것과 같다. 사이에 휘어진 함수가 있어야 복잡한 모양을 만들 수 있다. 층이 충분히 크면 어떤 연속 함수든 원하는 만큼 비슷하게 만들 수 있다고 알려져 있다.

## 출력층 정하기

| 문제 | 출력 뉴런 | 활성화 함수 | 손실 |
| --- | --- | --- | --- |
| 값 하나 예측 (회귀) | 1개 | 없음 | 평균 제곱 오차 |
| 값 여러 개 예측 (물체의 위치 등) | 값마다 1개 | 없음 | 평균 제곱 오차 |
| 둘 중 하나 고르기 | 1개 | 시그모이드 | 이진 크로스 엔트로피 |
| 여러 개 중 하나 고르기 | 종류마다 1개 | 소프트맥스 | 크로스 엔트로피 |

소프트맥스는 모든 출력을 0과 1 사이로 만들고 합이 1이 되게 해서 확률처럼 읽을 수 있게 한다.

## 케라스로 만들기

숫자 이미지를 구분하는 신경망이다.

```python
import keras
from keras import layers

(X_train, y_train), (X_test, y_test) = keras.datasets.mnist.load_data()

model = keras.Sequential([
    keras.Input((28, 28)),
    layers.Rescaling(1 / 255),
    layers.Flatten(),
    layers.Dense(128, activation="relu"),
    layers.Dense(64, activation="relu"),
    layers.Dense(10, activation="softmax"),
])

model.compile(
    loss="sparse_categorical_crossentropy",
    optimizer="adam",
    metrics=["accuracy"],
)

model.fit(
    X_train, y_train,
    epochs=30,
    validation_split=0.1,
    callbacks=[keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True)],
)
model.evaluate(X_test, y_test)
```

## 하이퍼파라미터 정하기

**층의 수**: 뉴런이 충분하면 은닉층 하나로도 복잡한 함수를 만들 수 있지만, 깊은 신경망이 훨씬 적은 파라미터로 같은 일을 한다. 아래층은 선과 점 같은 단순한 특징을, 위층은 그것을 묶은 얼굴 같은 복잡한 특징을 배운다. 아래층은 다른 문제에 가져다 쓸 수도 있다(전이 학습).

**뉴런의 수**: 예전에는 위로 갈수록 줄여 깔때기 모양으로 만들었지만, 모두 같은 크기로 해도 결과가 비슷하거나 더 낫다. 필요한 것보다 크게 만들고 과대적합되기 전에 멈추는 편이 간단하다. 딱 맞는 바지를 찾는 대신 큰 고무줄 바지를 사는 것과 같다.

**학습률**: 가장 중요하다. 아주 작은 값에서 시작해 조금씩 키우며 몇백 번 학습해 보고, 손실이 다시 커지기 시작하는 값보다 조금 낮게 정한다.

**배치 크기**: 크면 GPU를 잘 활용해 빠르지만 학습 초반에 불안정해질 수 있다. 작은 배치가 더 좋은 모델을 만든다는 의견과, 학습률을 잘 조절하면 큰 배치도 괜찮다는 의견이 모두 있다. 크게 시작해 보고 결과가 좋지 않으면 줄인다.

**활성화 함수**: 은닉층은 ReLU로 시작한다. 출력층은 위의 표처럼 문제에 맞춘다.

**반복 횟수**: 넉넉하게 정하고 조기 종료에 맡긴다.

손실 함수나 층을 직접 만드는 방법은 [텐서플로로 모델과 훈련 직접 만들기](/tensorflow-custom-training/)로 이어진다.
