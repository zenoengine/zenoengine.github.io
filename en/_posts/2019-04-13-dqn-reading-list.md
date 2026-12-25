---
title: What I read to learn DQN
description: "Articles and courses that helped me when I first learned reinforcement learning and DQN, in the order I'd read them."
date: 2019-04-13 23:26:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning]
ref: dqn-reading-list
original: https://zenoahn.tistory.com/99
---

DQN (Deep Q-Network) replaces the Q-table, which holds the value of each state and action, with a neural network. It became famous in 2015 as an AI that plays Atari games just by looking at the screen. Here is what I read while studying it, arranged in a good reading order.

## 1. A taste of reinforcement learning

- [An introduction to Reinforcement Learning](https://www.freecodecamp.org/news/an-introduction-to-reinforcement-learning-4339519de419/): explains the basic terms, such as agent, reward and discount rate, with pictures.
- [Train Your Reinforcement Learning Agents at the OpenAI Gym](https://developer.nvidia.com/blog/train-reinforcement-learning-agents-openai-gym/): trains an agent in a Gym environment.

## 2. From Q-learning to DQN

- [Welcome to Deep Reinforcement Learning Part 1: DQN](https://towardsdatascience.com/welcome-to-deep-reinforcement-learning-part-1-dqn-c3cab4d41b6b): explains why training becomes unstable when you replace the table with a neural network, and how experience replay and a target network fix that.
- [An introduction to Deep Q-Learning: let's play Doom](https://www.freecodecamp.org/news/an-introduction-to-deep-q-learning-lets-play-doom-54d02d8017d8/): builds a DQN that takes the screen of the game Doom as input.

## 3. Courses and papers

- [Deep Reinforcement Learning Course](https://github.com/simoninithomas/Deep_reinforcement_learning_Course): a course by the author of the two "An introduction to" articles above. It has since become the [Hugging Face course](https://huggingface.co/learn/deep-rl-course), which uses PyTorch, so I recommend that one if you're starting now.
- [Playing Atari with Deep Reinforcement Learning](https://arxiv.org/abs/1312.5602): the first DQN paper. It is short, and quite readable after the articles above.

> The articles in sections 1 and 2 are from 2016 to 2019. The concepts still hold, but the code uses TensorFlow 1 and the old Gym, so it doesn't run on current versions. I cover what changed in [Getting started with Gym](/en/openai-gym/).
{: .note}

I also wrote up my notes from reading code. Read them in this order: [Q-network code](/en/q-network-code/), [policy gradient code](/en/policy-gradient-code/), [double dueling DQN](/en/double-dueling-dqn/).
