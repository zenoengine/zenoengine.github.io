---
title: Q-네트워크 코드 분석
description: FrozenLake를 푸는 간단한 Q-네트워크 코드에서 헷갈렸던 부분을 정리하고, 지금 실행되는 NumPy 코드로 다시 썼습니다.
date: 2019-04-28 23:17:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: q-network-code
original: https://zenoahn.tistory.com/101
math: true
---

[DeepRL-Agents](https://github.com/awjuliani/DeepRL-Agents)의 Q-네트워크 예제를 읽으며 재미있었던 부분과 헷갈렸던 부분을 정리했습니다. 얼음판의 칸 16개를 지나 목표까지 가는 `FrozenLake`를 푸는 코드입니다.

원래 코드는 TensorFlow 1로 쓰여 있어 지금은 실행되지 않습니다. 설명에는 그대로 인용하고, 글 끝에 NumPy로 다시 쓴 코드를 붙였습니다.

## 손실: 목표 Q와 예측 Q의 차이

```python
loss = tf.reduce_sum(tf.square(nextQ - Qout))
```

`Qout`은 네트워크가 예측한 값이고, `nextQ`는 실제로 한 걸음 움직여 본 다음 계산한 목표 값입니다.

$$
Q_{\text{target}} = r + \gamma \max_{a'} Q(s', a')
$$

정답이 따로 없는데 자기 예측으로 만든 목표에 조금씩 다가가는 것이 인상적이었습니다.

## np.identity(16)[s:s+1]

처음에 이해하지 못했던 코드입니다.

```python
a, allQ = sess.run([predict, Qout], feed_dict={inputs1: np.identity(16)[s:s+1]})
```

`np.identity(16)`은 대각선만 1인 16×16 행렬이고, `[s:s+1]`은 그중 `s`번째 행만 잘라 냅니다. 작은 행렬로 해 보면 이렇습니다.

```python
import numpy as np

print(np.identity(4)[2:3])    # [[0. 0. 1. 0.]]
print(np.identity(4)[2])      # [0. 0. 1. 0.]
```

`[2]`로 고르면 1차원이 되지만 `[2:3]`으로 자르면 1행 4열의 2차원으로 남습니다. 행렬 곱에 넣으려고 이렇게 쓴 것입니다.

결국 에이전트가 있는 칸만 1이고 나머지는 0인 **원-핫 벡터**를 만드는 코드입니다. 이 벡터에 16×4 가중치 `W`를 곱하면 `W`의 `s`번째 행, 즉 그 칸에서 네 방향으로 움직이는 가치가 나옵니다. 이 네트워크는 Q-테이블과 똑같습니다.

## 점점 줄어드는 epsilon

```python
e = 1. / ((i / 50) + 10)
```

`e`의 확률로 아무 행동이나 해 보고(탐험), 나머지는 지금까지 배운 대로 움직입니다(활용). 에피소드 번호 `i`가 커질수록 `e`가 작아집니다. 처음에는 0.1이고 500번째에는 0.05입니다.

학습률을 점점 줄이면 도움이 된다는 생각은 했는데, 탐험하는 비율도 그렇게 할 수 있다는 것을 알게 됐습니다.

## 지금 실행되는 코드

```python
import gymnasium as gym
import numpy as np

env = gym.make("FrozenLake-v1", is_slippery=True)
rng = np.random.default_rng(0)

W = rng.uniform(0, 0.01, (16, 4))    # 상태 16개, 행동 4개
learning_rate = 0.1
gamma = 0.99
wins = []

for episode in range(4000):
    state, _ = env.reset(seed=episode)
    epsilon = 1 / (episode / 50 + 10)
    done = False

    while not done:
        x = np.identity(16)[state:state + 1]
        q = x @ W
        action = int(np.argmax(q))
        if rng.random() < epsilon:
            action = int(rng.integers(4))

        next_state, reward, terminated, truncated, _ = env.step(action)
        done = terminated or truncated

        next_q = 0.0 if terminated else np.max(W[next_state])
        target = q.copy()
        target[0, action] = reward + gamma * next_q

        # loss = sum((target - q)^2)의 기울기
        W -= learning_rate * x.T @ (2 * (q - target))
        state = next_state

    wins.append(reward)

print(f"{np.mean(wins[:500]):.2f} {np.mean(wins[-500:]):.2f}")
```

실행하면 처음 500번은 40%, 마지막 500번은 60%쯤 성공합니다. 얼음판이 미끄러워 원하는 방향으로 가는 확률이 3분의 1뿐이라 항상 성공할 수는 없습니다.

목표에 도착하거나 구멍에 빠진 다음에는 다음 상태가 없으므로 `next_q`를 0으로 둡니다. 목표 값 `target`은 정답처럼 다루고, 여기로는 기울기를 계산하지 않습니다.

칸이 16개가 아니라 게임 화면처럼 셀 수 없이 많아지면 표로는 적을 수 없습니다. 그때부터 층을 쌓은 네트워크가 필요해지고, 그것이 DQN입니다. [더블 듀얼링 DQN 분석](/double-dueling-dqn/)으로 이어집니다.
