---
title: Reading policy gradient code
description: Notes on a vanilla policy gradient for CartPole. Summing rewards backward, sampling actions, and picking out the probabilities of the chosen actions.
date: 2019-04-29 00:07:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: policy-gradient-code
original: https://zenoahn.tistory.com/102
math: true
---

These are my notes from reading the vanilla policy gradient example in [DeepRL-Agents](https://github.com/awjuliani/DeepRL-Agents). While a [Q-network](/en/q-network-code/) learns the value of actions, a policy gradient directly learns **the probability of taking each action**.

The original code is written in TensorFlow 1 and Python 2. The concepts are the same, so I explain them with NumPy code that runs today.

## Summing rewards backward

When an episode ends, the code walks through the history from the end and calculates the discounted sum of rewards.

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

The value of a moment is the sum of all the rewards that come after it. If you calculate from the front, you have to add up everything to the end each time. If you go from the back, you just multiply the result of the following step by `gamma` and add the current reward. I liked that a single pass is enough.

## ep_history[:, 2]

```python
ep_history.append([s, a, r, s1])
ep_history = np.array(ep_history)
ep_history[:, 2] = discount_rewards(ep_history[:, 2])
```

I wasn't used to Python, so this puzzled me. Each row is `[state, action, reward, next state]`, so `[:, 2]` is **column 2 of every row**, an array of just the rewards. The code replaces that column with the discounted values.

With current NumPy, this code raises an error. The states are arrays and the rewards are numbers, so the shapes don't match. Keeping separate lists is also easier to read.

```python
states, actions, rewards = [], [], []
```

## Choosing an action by probability

```python
a = np.random.choice(a_dist[0], p=a_dist[0])
a = np.argmax(a_dist == a)
```

The network's output `a_dist` is the probabilities of the actions. The first line draws one of the probabilities themselves, according to those probabilities. The second line finds the position of that value. `a_dist == a` becomes an array like `[True, False]`, and `argmax` returns the first position that is `True`. I liked this way of searching without a loop.

But if two actions have exactly the same probability, it always picks the first one. Drawing the index directly is shorter and safer.

```python
action = np.random.choice(len(a_dist[0]), p=a_dist[0])
```

## Picking out the probabilities of the chosen actions

This was the hardest code to understand.

```python
self.indexes = tf.range(0, tf.shape(self.output)[0]) * tf.shape(self.output)[1] + self.action_holder
self.responsible_outputs = tf.gather(tf.reshape(self.output, [-1]), self.indexes)
```

Training feeds in all the states from an episode at once, so the output is a table of size `(number of steps, number of actions)`. From this we need **only the probability of the action actually chosen at each step**.

With two steps and two actions, it looks like this.

| | Action 0 | Action 1 | Chosen action |
| --- | --- | --- | --- |
| Step 0 | 0.1 | **0.9** | 1 |
| Step 1 | **0.3** | 0.7 | 0 |

Flatten the table into one row and you get `[0.1, 0.9, 0.3, 0.7]`. The position of the value we want is `step × number of actions + chosen action`. That gives 0 × 2 + 1 = 1 and 1 × 2 + 0 = 2.

```python
output = np.array([[0.1, 0.9], [0.3, 0.7]])
actions = np.array([1, 0])

indexes = np.arange(2) * 2 + actions      # [1 2]
print(output.reshape(-1)[indexes])        # [0.9 0.3]
print(output[np.arange(2), actions])      # same result
```

The calculation relies on the fact that a 2D array is laid out in memory as a single row.

## Finally, the loss

$$
L = -\frac{1}{N} \sum_{t} \log \pi(a_t \mid s_t) \, G_t
$$

Take the log of the probability $$\pi(a_t \mid s_t)$$ we picked out above and multiply it by the discounted sum of rewards $$G_t$$. In effect, actions that turned out well have their probability raised a lot, and the others only a little. In practice, you subtract the mean from $$G_t$$. Then the probability of worse-than-average actions goes down, and training is much more stable.

The code I wrote to understand `indexes` is in [openai-playground](https://github.com/zenoengine/openai-playground/blob/master/classic-control/Understanding-Vanilla-Policy.py).
