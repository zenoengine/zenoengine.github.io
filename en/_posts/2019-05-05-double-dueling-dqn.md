---
title: Understanding double dueling DQN
description: The three ideas behind DQN, plus double DQN and the dueling architecture. Also notes on reshape and the // operator, which confused me in the code.
date: 2019-05-05 19:58:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, deep-learning]
ref: double-dueling-dqn
original: https://zenoahn.tistory.com/104
math: true
---

To use a [Q-network](/en/q-network-code/) on complex input such as a game screen, you need a few more things. These are my notes from reading the double dueling DQN code in [DeepRL-Agents](https://github.com/awjuliani/DeepRL-Agents).

## The three ideas behind DQN

**1. Convolutional neural network**: it takes the pixels of the screen as input, much as a person plays by looking at the screen.

**2. Experience replay**: it stores what it has experienced and draws from that at random to learn. Consecutive events are similar to each other, so learning them in order would bias the network toward what it has just seen.

**3. Target network**: a separate network calculates the target values. With only one network, the target moves every time you correct a prediction, and training becomes unstable. The target network isn't trained. Instead, it regularly moves a little toward the weights of the main network.

## Double DQN

DQN's target value uses the largest Q-value in the next state. But predictions have errors, and when you take the largest of several values, you tend to get **one that was predicted too high by chance**. So Q-values end up higher than they really are.

Double DQN separates choosing from evaluating.

$$
Q_{\text{target}} = r + \gamma \, Q_{\text{target net}}\!\left(s', \arg\max_{a'} Q_{\text{main}}(s', a')\right)
$$

The main network chooses the action it thinks is best, and the target network evaluates it. The two networks rarely overestimate the same action together, so the values are more stable.

## Dueling

Dueling changes the structure of the network. It splits the Q-value into two parts.

- **Value** $$V(s)$$: how good the state itself is, no matter what you do
- **Advantage** $$A(s, a)$$: how much better this action is than the others in that state

{% include fig/dueling-network.svg %}

If you're driving on an empty road, the result is about the same however you nudge the steering wheel. In cases like this, learning the value of the state is enough, without learning every single action, so training is faster.

The two are then combined back into the Q-value. In this step, the mean of the advantages is subtracted.

$$
Q(s, a) = V(s) + \left( A(s, a) - \frac{1}{|\mathcal{A}|} \sum_{a'} A(s, a') \right)
$$

Without the subtraction, you could add 10 to $$V$$ and take 10 from $$A$$ and Q would stay the same, so the two values wouldn't be uniquely determined.

In Keras, it looks like this.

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

The original code cut the output of the last convolution in half along the channels (`tf.split(self.conv4, 2, 3)`) and used the halves as the two streams. The version above, with separate layers for each stream, is closer to the paper.

## What confused me in the code

### -1 in reshape

If you give -1 as a size, it is worked out from the other sizes. For a `(3, 2, 3)` tensor with 18 elements:

| Code | Resulting shape |
| --- | --- |
| `reshape(t, [-1])` | `(18,)`, flattened into one row |
| `reshape(t, [2, -1])` | `(2, 9)` |
| `reshape(t, [-1, 9])` | `(2, 9)` |
| `reshape(t, [2, -1, 3])` | `(2, 3, 3)` |

You can use -1 only once. With two or more, there is no way to decide how to divide the elements.

### The // operator

It divides and drops the fractional part. Use it where you need an integer, such as the size of a network.

```python
print(3 / 4)      # 0.75
print(3 // 4)     # 0
print(10 // 3)    # 3
print(-7 // 2)    # -4
```

It is similar to integer division in C++ but differs for negative numbers. C++ truncates toward 0 and gives -3, while Python always rounds down and gives -4.
