---
title: 더블 듀얼링 DQN 분석
description: DQN을 이루는 세 가지 아이디어와, 여기에 더해진 더블 DQN과 듀얼링 구조. 코드에서 헷갈렸던 reshape와 // 연산자도 정리했다.
date: 2019-05-05 19:58:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, deep-learning]
ref: double-dueling-dqn
original: https://zenoahn.tistory.com/104
math: true
---

[Q-네트워크](/q-network-code/)를 게임 화면처럼 복잡한 입력에 쓰려면 몇 가지가 더 필요하다. [DeepRL-Agents](https://github.com/awjuliani/DeepRL-Agents)의 더블 듀얼링 DQN 코드를 읽으며 정리했다.

## DQN의 세 가지 아이디어

**1. 합성곱 신경망**: 사람이 화면을 보고 게임을 하듯이, 화면의 픽셀을 입력으로 받는다.

**2. 경험 재생(experience replay)**: 겪은 일을 저장해 두고 무작위로 꺼내 학습한다. 연달아 일어난 일은 서로 비슷해서, 순서대로 학습하면 방금 본 것에 치우치기 때문이다.

**3. 타깃 네트워크**: 목표 값을 계산하는 네트워크를 따로 둔다. 하나로 하면 예측을 고칠 때마다 목표도 함께 움직여 학습이 흔들린다. 타깃 네트워크는 학습하지 않고, 메인 네트워크의 가중치를 주기적으로 조금씩 따라가게 한다.

## 더블 DQN

DQN의 목표 값은 다음 상태에서 가장 큰 Q값을 쓴다. 그런데 예측에는 오차가 있고, 여러 값 중 가장 큰 것을 고르면 **우연히 크게 예측된 것**이 뽑히기 쉽다. 그래서 Q값이 실제보다 부풀려진다.

더블 DQN은 고르는 일과 평가하는 일을 나눈다.

$$
Q_{\text{target}} = r + \gamma \, Q_{\text{target net}}\!\left(s', \arg\max_{a'} Q_{\text{main}}(s', a')\right)
$$

메인 네트워크가 가장 좋다고 고른 행동을 타깃 네트워크가 평가한다. 두 네트워크가 같은 행동을 함께 부풀려 보는 일은 드물기 때문에 값이 안정된다.

## 듀얼링

듀얼링은 네트워크의 구조를 바꾼 것이다. Q값을 둘로 나누어 생각한다.

- **가치** $$V(s)$$: 무엇을 하든 상관없이 그 상태 자체가 얼마나 좋은가
- **이득** $$A(s, a)$$: 그 상태에서 이 행동이 다른 행동보다 얼마나 더 좋은가

{% include fig/dueling-network.svg %}

앞에 아무것도 없는 도로를 달리고 있다면 핸들을 조금 어떻게 돌리든 결과가 비슷하다. 이럴 때는 행동 하나하나보다 상태의 가치만 배워도 충분해서 학습이 빨라진다.

둘을 다시 합쳐 Q값을 만든다. 이때 이득의 평균을 뺀다.

$$
Q(s, a) = V(s) + \left( A(s, a) - \frac{1}{|\mathcal{A}|} \sum_{a'} A(s, a') \right)
$$

빼지 않으면 $$V$$에 10을 더하고 $$A$$에서 10을 빼도 Q가 같아서, 둘의 값이 하나로 정해지지 않는다.

Keras로는 이렇게 쓴다.

```python
import keras
from keras import layers, ops


def dueling_dqn(input_shape, n_actions):
    inputs = keras.Input(input_shape)
    x = inputs
    for filters, kernel, stride in [(32, 8, 4), (64, 4, 2), (64, 3, 1)]:
        x = layers.Conv2D(filters, kernel, strides=stride, activation="relu")(x)
    x = layers.Flatten()(x)

    value = layers.Dense(256, activation="relu")(x)
    value = layers.Dense(1)(value)

    advantage = layers.Dense(256, activation="relu")(x)
    advantage = layers.Dense(n_actions)(advantage)

    q = value + advantage - ops.mean(advantage, axis=1, keepdims=True)
    return keras.Model(inputs, q)


model = dueling_dqn((84, 84, 3), n_actions=4)
```

원래 코드는 마지막 합성곱의 출력을 채널 방향으로 반씩 잘라(`tf.split(self.conv4, 2, 3)`) 두 갈래로 썼다. 갈래마다 층을 따로 두는 위의 모양이 논문에 더 가깝다.

## 코드에서 헷갈린 것

### reshape의 -1

크기에 -1을 쓰면 나머지 크기에 맞춰 알아서 정해진다. 원소가 18개인 `(3, 2, 3)` 텐서라면 이렇다.

| 코드 | 결과 크기 |
| --- | --- |
| `reshape(t, [-1])` | `(18,)`, 한 줄로 편다 |
| `reshape(t, [2, -1])` | `(2, 9)` |
| `reshape(t, [-1, 9])` | `(2, 9)` |
| `reshape(t, [2, -1, 3])` | `(2, 3, 3)` |

-1은 한 번만 쓸 수 있다. 둘 이상이면 어떻게 나눌지 정할 수 없기 때문이다.

### // 연산자

나눈 다음 소수점 아래를 버린다. 네트워크의 크기처럼 정수가 필요한 곳에 쓴다.

```python
print(3 / 4)      # 0.75
print(3 // 4)     # 0
print(10 // 3)    # 3
print(-7 // 2)    # -4
```

C++의 정수 나눗셈과 비슷하지만 음수에서 다르다. C++은 0 쪽으로 잘라 -3이 되고, Python은 항상 작은 쪽으로 내려 -4가 된다.
