---
title: Reading Q-network code
description: Notes on the parts that confused me in a simple Q-network that solves FrozenLake, plus a NumPy rewrite that runs today.
date: 2019-04-28 23:17:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: q-network-code
original: https://zenoahn.tistory.com/101
math: true
---

These are my notes on what I found interesting and what confused me in the Q-network example from [DeepRL-Agents](https://github.com/awjuliani/DeepRL-Agents). The code solves `FrozenLake`, where you cross a frozen lake of 16 tiles to reach the goal.

The original is written in TensorFlow 1 and no longer runs. I quote it as is in the explanations, and there is a NumPy rewrite at the end.

## Loss: the gap between target Q and predicted Q

```python
loss = tf.reduce_sum(tf.square(nextQ - Qout))
```

`Qout` is what the network predicted. `nextQ` is the target value, calculated after actually taking one step.

$$
Q_{\text{target}} = r + \gamma \max_{a'} Q(s', a')
$$

What struck me is that there is no correct answer given. The network moves little by little toward a target made from its own predictions.

## np.identity(16)[s:s+1]

I didn't understand this code at first.

```python
a, allQ = sess.run([predict, Qout], feed_dict={inputs1: np.identity(16)[s:s+1]})
```

`np.identity(16)` is a 16×16 matrix with 1s only on the diagonal, and `[s:s+1]` slices out just row `s`. Here it is with a small matrix.

```python
import numpy as np

print(np.identity(4)[2:3])    # [[0. 0. 1. 0.]]
print(np.identity(4)[2])      # [0. 0. 1. 0.]
```

Indexing with `[2]` gives a 1D array, but slicing with `[2:3]` keeps it 2D, with 1 row and 4 columns. It is written this way so that it can go into a matrix multiplication.

In the end, this code builds a **one-hot vector**, with a 1 for the tile the agent is on and 0 everywhere else. Multiply it by the 16×4 weights `W` and you get row `s` of `W`, which holds the values of moving in each of the four directions from that tile. This network is exactly the same as a Q-table.

## An epsilon that shrinks over time

```python
e = 1. / ((i / 50) + 10)
```

With probability `e`, the agent tries a random action (exploration). The rest of the time it acts on what it has learned so far (exploitation). As the episode number `i` grows, `e` gets smaller. It starts at 0.1 and is 0.05 at episode 500.

I had already thought that lowering the learning rate over time would help. From this I learned that you can do the same with the exploration rate.

## Code that runs today

```python
import gymnasium as gym
import numpy as np

env = gym.make("FrozenLake-v1", is_slippery=True)
rng = np.random.default_rng(0)

W = rng.uniform(0, 0.01, (16, 4))    # 16 states, 4 actions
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

        # gradient of loss = sum((target - q)^2)
        W -= learning_rate * x.T @ (2 * (q - target))
        state = next_state

    wins.append(reward)

print(f"{np.mean(wins[:500]):.2f} {np.mean(wins[-500:]):.2f}")
```

When you run it, it succeeds about 40% of the time in the first 500 episodes and about 60% in the last 500. The ice is slippery and you go in the direction you want only a third of the time, so it can't succeed every time.

After reaching the goal or falling into a hole there is no next state, so `next_q` is 0. The `target` value is treated as if it were the correct answer, and no gradient is calculated through it.

When there are no longer 16 tiles but countless states, as with a game screen, you can't write them in a table. That is when you need a network with stacked layers, and that is DQN. I continue in [Double dueling DQN](/en/double-dueling-dqn/).
