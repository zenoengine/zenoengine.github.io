---
title: Gym(Gymnasium) 시작하기
description: 강화학습 환경 모음 Gym의 기본 사용법. 환경을 만들고, 행동을 보내고, 관찰과 보상을 받는 과정을 CartPole로 익힙니다.
date: 2019-04-13 23:32:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: openai-gym
original: https://zenoahn.tistory.com/100
---

Gym은 강화학습 알고리즘을 개발하고 비교하기 위한 도구입니다. 막대 세우기부터 아타리 게임까지 여러 환경을 같은 방식으로 쓸 수 있습니다. TensorFlow, PyTorch 등 어떤 라이브러리와도 함께 쓸 수 있습니다.

> OpenAI가 만든 Gym은 개발이 끝났고, 지금은 Farama 재단의 **Gymnasium**으로 이어지고 있습니다. 이 글도 Gymnasium 1.4에 맞춰 고쳤습니다. 예전 코드와 다른 점은 글 끝에 정리했습니다.
{: .note}

## 설치

```bash
pip install "gymnasium[classic-control]"
```

## 환경 실행하기

`CartPole`은 수레를 좌우로 밀어 위에 세운 막대가 넘어지지 않게 하는 문제입니다. 1,000번 동안 아무렇게나 밀어 봅니다.

```python
import gymnasium as gym

env = gym.make("CartPole-v1", render_mode="human")
observation, info = env.reset()

for _ in range(1000):
    action = env.action_space.sample()    # 아무 행동이나 고른다
    observation, reward, terminated, truncated, info = env.step(action)

    if terminated or truncated:
        observation, info = env.reset()

env.close()
```

창이 열리고 막대가 금방 넘어지기를 되풀이합니다. 화면 없이 빠르게 학습시킬 때는 `render_mode`를 뺍니다.

`CartPole-v1`을 `MountainCar-v0`로 바꾸면 다른 환경이 됩니다. 아타리 게임이나 MuJoCo 로봇 환경은 추가로 설치할 것이 있는데, 무엇이 없는지 오류 메시지가 알려 줍니다.

## 에이전트와 환경

아무렇게나 밀지 않고 배우려면, 내 행동이 환경을 어떻게 바꾸었는지 알아야 합니다.

{% include fig/agent-environment.svg %}

에이전트가 행동을 하면 환경이 관찰과 보상을 돌려줍니다. 이 과정을 되풀이하는 것이 강화학습의 전부입니다. `step`이 돌려주는 값 다섯 개가 여기에 해당합니다.

| 이름 | 자료형 | 뜻 |
| --- | --- | --- |
| `observation` | 환경마다 다름 | 환경의 상태. 화면의 픽셀, 로봇 관절의 각도, 보드 게임의 판 등 |
| `reward` | float | 방금 한 행동으로 받은 보상. 합계를 크게 만드는 것이 목표 |
| `terminated` | bool | 막대가 넘어지거나 목표에 도착해 **끝났다** |
| `truncated` | bool | 시간 제한 때문에 **중간에 멈췄다** |
| `info` | dict | 디버깅용 정보. 학습에 쓰면 공정한 비교가 되지 않는다 |

`terminated`와 `truncated` 중 하나라도 참이면 `reset`으로 새로 시작합니다. 시작부터 끝까지를 에피소드라고 부릅니다.

어떤 값을 주고받는지는 환경에 물어볼 수 있습니다.

```python
print(env.action_space)         # Discrete(2): 왼쪽, 오른쪽
print(env.observation_space)    # Box(..., (4,), float32): 위치, 속도, 각도, 각속도
```

## 간단한 규칙 만들기

학습을 시작하기 전에 규칙 하나만 넣어 봐도 관찰을 쓰는 것이 얼마나 다른지 알 수 있습니다. 막대가 기울어지는 쪽으로 수레를 밉니다.

```python
import gymnasium as gym


def random_policy(env, observation):
    return env.action_space.sample()


def balance_policy(env, observation):
    position, velocity, angle, angular_velocity = observation
    return int(angle + angular_velocity > 0)


def evaluate(policy, episodes=200):
    env = gym.make("CartPole-v1")
    total = 0
    for episode in range(episodes):
        observation, info = env.reset(seed=episode)
        done = False
        while not done:
            action = policy(env, observation)
            observation, reward, terminated, truncated, info = env.step(action)
            total += reward
            done = terminated or truncated
    env.close()
    return total / episodes


print(evaluate(random_policy))     # 약 23
print(evaluate(balance_policy))    # 약 488 (최대 500)
```

아무렇게나 밀면 23번쯤에서 넘어지지만, 이 규칙은 500번 제한을 거의 채웁니다. 강화학습은 이런 규칙을 사람이 정하지 않고 보상만 보고 찾아내는 것입니다.

## 예전 Gym 코드 옮기기

2021년 이전에 쓰인 글과 책의 코드는 이렇게 고칩니다.

| 예전 | 지금 |
| --- | --- |
| `import gym` | `import gymnasium as gym` |
| `env.reset()`이 관찰만 반환 | `observation, info = env.reset()` |
| `obs, reward, done, info = env.step(a)` | `obs, reward, terminated, truncated, info = env.step(a)` |
| 반복문에서 `env.render()` | `gym.make(..., render_mode="human")` |
| `env.seed(0)` | `env.reset(seed=0)` |
| `CartPole-v0` | `CartPole-v1` |
