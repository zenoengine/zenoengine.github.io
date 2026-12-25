---
title: Getting started with Gym (Gymnasium)
description: The basics of Gym, a set of reinforcement learning environments. Use CartPole to create an environment, send actions and get observations and rewards.
date: 2019-04-13 23:32:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: openai-gym
original: https://zenoahn.tistory.com/100
---

Gym is a toolkit for developing and comparing reinforcement learning algorithms. It gives you many environments, from pole balancing to Atari games, all used in the same way. It works with TensorFlow, PyTorch or any other library.

> OpenAI's Gym is no longer developed. The Farama Foundation carries it on as **Gymnasium**, and I've updated this post for Gymnasium 1.4. The differences from older code are at the end of the post.
{: .note}

## Installation

```bash
pip install "gymnasium[classic-control]"
```

## Running an environment

In `CartPole`, you push a cart left and right to keep the pole on top of it from falling over. Let's push it at random 1,000 times.

```python
import gymnasium as gym

env = gym.make("CartPole-v1", render_mode="human")
observation, info = env.reset()

for _ in range(1000):
    action = env.action_space.sample()    # pick any action
    observation, reward, terminated, truncated, info = env.step(action)

    if terminated or truncated:
        observation, info = env.reset()

env.close()
```

A window opens, and the pole quickly falls over, again and again. For fast training without a display, leave out `render_mode`.

Change `CartPole-v1` to `MountainCar-v0` and you get a different environment. Atari games and the MuJoCo robot environments need extra packages. The error message tells you what is missing.

## Agent and environment

To learn instead of pushing at random, the agent has to know how its actions changed the environment.

{% include fig/agent-environment.svg %}

The agent takes an action, and the environment returns an observation and a reward. Repeating this is all there is to reinforcement learning. The five values that `step` returns are the environment's side of this loop.

| Name | Type | Meaning |
| --- | --- | --- |
| `observation` | Depends on the environment | The state of the environment, such as screen pixels, a robot's joint angles or the board in a board game |
| `reward` | float | The reward for the action just taken. The goal is to make the total large |
| `terminated` | bool | It **ended**, because the pole fell over or the goal was reached |
| `truncated` | bool | It was **cut off** by a time limit |
| `info` | dict | Debugging information. If you train on it, comparisons are no longer fair |

If either `terminated` or `truncated` is true, start over with `reset`. One run from start to finish is called an episode.

You can ask the environment what values go in and out.

```python
print(env.action_space)         # Discrete(2): left, right
print(env.observation_space)    # Box(..., (4,), float32): x, velocity, angle, angular velocity
```

## Writing a simple rule

Even before any training, a single rule shows how much difference it makes to use the observation. This one pushes the cart toward the side the pole is leaning to.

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


print(evaluate(random_policy))     # about 23
print(evaluate(balance_policy))    # about 488 (max 500)
```

With random pushes the pole falls after about 23 steps, but this rule nearly reaches the limit of 500. In reinforcement learning, a person doesn't write the rule. The agent finds one from the rewards alone.

## Porting old Gym code

Code in articles and books from before 2023 needs these changes.

| Old | Now |
| --- | --- |
| `import gym` | `import gymnasium as gym` |
| `env.reset()` returns only the observation | `observation, info = env.reset()` |
| `obs, reward, done, info = env.step(a)` | `obs, reward, terminated, truncated, info = env.step(a)` |
| `env.render()` in the loop | `gym.make(..., render_mode="human")` |
| `env.seed(0)` | `env.reset(seed=0)` |
| `CartPole-v0` | `CartPole-v1` |
