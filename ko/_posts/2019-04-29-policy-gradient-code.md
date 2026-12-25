---
title: 정책 경사(Policy Gradient) 코드 분석
description: CartPole을 푸는 바닐라 정책 경사 코드에서 보상을 거꾸로 더하는 방법, 확률로 행동을 고르는 방법, 고른 행동의 확률만 뽑아내는 방법을 정리했습니다.
date: 2019-04-29 00:07:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: policy-gradient-code
original: https://zenoahn.tistory.com/102
math: true
---

[DeepRL-Agents](https://github.com/awjuliani/DeepRL-Agents)의 바닐라 정책 경사 예제를 읽으며 정리한 글입니다. [Q-네트워크](/q-network-code/)가 행동의 가치를 배운다면, 정책 경사는 **어떤 행동을 할지의 확률**을 바로 배웁니다.

원래 코드는 TensorFlow 1과 Python 2로 쓰여 있습니다. 개념은 그대로이므로 지금 실행되는 NumPy 코드로 바꿔 설명합니다.

## 보상을 거꾸로 더하기

에피소드가 끝나면 기록을 뒤에서부터 훑으며 할인된 보상의 합을 구합니다.

```python
import numpy as np

gamma = 0.99


def discount_rewards(rewards):
    discounted = np.zeros_like(rewards, dtype=np.float64)
    running = 0.0
    for t in reversed(range(len(rewards))):
        running = running * gamma + rewards[t]
        discounted[t] = running
    return discounted


print(discount_rewards(np.array([1, 1, 1])))    # [2.9701 1.99   1.    ]
```

어떤 순간의 가치는 그 뒤에 받을 보상을 모두 더한 것입니다. 앞에서부터 계산하면 매번 끝까지 더해야 하지만, 뒤에서부터 하면 바로 뒤의 결과에 `gamma`를 곱하고 지금 보상을 더하면 됩니다. 한 번만 훑으면 끝나는 점이 재미있었습니다.

## ep_history[:, 2]

```python
ep_history.append([s, a, r, s1])
ep_history = np.array(ep_history)
ep_history[:, 2] = discount_rewards(ep_history[:, 2])
```

Python에 익숙하지 않아 갸우뚱했던 부분입니다. 한 행이 `[상태, 행동, 보상, 다음 상태]`이므로 `[:, 2]`는 **모든 행의 2번 열**, 곧 보상만 모은 배열입니다. 그 열을 할인된 값으로 바꿔 넣습니다.

지금의 NumPy에서는 이 코드가 오류를 냅니다. 상태는 배열이고 보상은 숫자라 크기가 맞지 않기 때문입니다. 목록을 따로 만드는 편이 읽기도 쉽습니다.

```python
states, actions, rewards = [], [], []
```

## 확률에 따라 행동 고르기

```python
a = np.random.choice(a_dist[0], p=a_dist[0])
a = np.argmax(a_dist == a)
```

네트워크의 출력 `a_dist`가 곧 행동의 확률입니다. 첫 줄은 확률 자체를 확률에 따라 뽑고, 둘째 줄은 그 값이 몇 번째였는지 찾습니다. `a_dist == a`가 `[True, False]` 같은 배열이 되고, `argmax`가 처음으로 `True`인 자리를 돌려줍니다. 반복문 없이 찾는 방법이 재미있었습니다.

하지만 두 행동의 확률이 정확히 같으면 항상 앞의 것이 골라집니다. 번호를 바로 뽑는 편이 짧고 안전합니다.

```python
action = np.random.choice(len(a_dist[0]), p=a_dist[0])
```

## 고른 행동의 확률만 뽑기

가장 이해하기 어려웠던 코드입니다.

```python
self.indexes = tf.range(0, tf.shape(self.output)[0]) * tf.shape(self.output)[1] + self.action_holder
self.responsible_outputs = tf.gather(tf.reshape(self.output, [-1]), self.indexes)
```

학습할 때는 에피소드에서 지나온 상태를 한꺼번에 넣으므로, 출력은 `(걸음 수, 행동 수)` 크기의 표가 됩니다. 이 중 **걸음마다 실제로 고른 행동의 확률만** 필요합니다.

두 걸음이고 행동이 두 가지라면 이렇습니다.

| | 행동 0 | 행동 1 | 고른 행동 |
| --- | --- | --- | --- |
| 걸음 0 | 0.1 | **0.9** | 1 |
| 걸음 1 | **0.3** | 0.7 | 0 |

표를 한 줄로 펴면 `[0.1, 0.9, 0.3, 0.7]`이고, 원하는 값의 자리는 `걸음 × 행동 수 + 고른 행동`입니다. 0 × 2 + 1 = 1과 1 × 2 + 0 = 2입니다.

```python
output = np.array([[0.1, 0.9], [0.3, 0.7]])
actions = np.array([1, 0])

indexes = np.arange(2) * 2 + actions      # [1 2]
print(output.reshape(-1)[indexes])        # [0.9 0.3]
print(output[np.arange(2), actions])      # 같은 결과
```

2차원 배열이 메모리에 한 줄로 놓이는 것을 이용한 계산입니다.

## 마지막으로 손실

$$
L = -\frac{1}{N} \sum_{t} \log \pi(a_t \mid s_t) \, G_t
$$

위에서 뽑은 확률 $$\pi(a_t \mid s_t)$$에 로그를 씌우고, 할인된 보상의 합 $$G_t$$를 곱합니다. 결과가 좋았던 행동의 확률은 많이 올리고, 그렇지 않은 행동은 조금만 올리는 셈입니다. 실제로 쓸 때는 $$G_t$$에서 평균을 빼 주면, 평균보다 나빴던 행동의 확률이 내려가 학습이 훨씬 안정됩니다.

`indexes`를 이해하려고 만들어 본 코드는 [openai-playground](https://github.com/zenoengine/openai-playground/blob/master/classic-control/Understanding-Vanilla-Policy.py)에 있습니다.
