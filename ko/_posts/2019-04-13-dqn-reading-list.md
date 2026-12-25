---
title: DQN을 공부할 때 읽은 글
description: 강화학습과 DQN을 처음 배울 때 도움이 된 글과 강의. 읽는 순서와 함께 정리했습니다.
date: 2019-04-13 23:26:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning]
ref: dqn-reading-list
original: https://zenoahn.tistory.com/99
---

DQN(Deep Q-Network)은 상태와 행동의 가치를 적은 Q-테이블을 신경망으로 바꾼 것입니다. 2015년에 화면만 보고 아타리 게임을 하는 AI로 유명해졌습니다. 공부하면서 읽은 글을 읽기 좋은 순서로 정리했습니다.

## 1. 강화학습 맛보기

- [An introduction to Reinforcement Learning](https://www.freecodecamp.org/news/an-introduction-to-reinforcement-learning-4339519de419/): 에이전트, 보상, 할인율처럼 기본이 되는 말을 그림으로 설명합니다.
- [Train Your Reinforcement Learning Agents at the OpenAI Gym](https://developer.nvidia.com/blog/train-reinforcement-learning-agents-openai-gym/): Gym 환경에서 에이전트를 학습시켜 봅니다.

## 2. Q-러닝에서 DQN으로

- [Welcome to Deep Reinforcement Learning Part 1: DQN](https://towardsdatascience.com/welcome-to-deep-reinforcement-learning-part-1-dqn-c3cab4d41b6b): 테이블을 신경망으로 바꾸면 왜 학습이 불안정해지는지, 경험 재생과 타깃 네트워크가 이것을 어떻게 해결하는지 설명합니다.
- [An introduction to Deep Q-Learning: let's play Doom](https://www.freecodecamp.org/news/an-introduction-to-deep-q-learning-lets-play-doom-54d02d8017d8/): 게임 Doom의 화면을 입력으로 받는 DQN을 직접 만듭니다.

## 3. 강의와 논문

- [Deep Reinforcement Learning Course](https://github.com/simoninithomas/Deep_reinforcement_learning_Course): 위에서 "An introduction to"로 시작하는 두 글을 쓴 사람의 강의입니다. 지금은 PyTorch를 쓰는 [Hugging Face의 강의](https://huggingface.co/learn/deep-rl-course)로 이어지고 있으니 새로 시작한다면 이쪽을 추천합니다.
- [Playing Atari with Deep Reinforcement Learning](https://arxiv.org/abs/1312.5602): DQN의 첫 논문입니다. 짧아서 위의 글을 읽은 다음이라면 읽을 만합니다.

> 1번과 2번은 2016~2019년의 글입니다. 개념은 그대로지만 코드는 TensorFlow 1과 예전 Gym을 쓰므로 요즘 버전에서는 실행되지 않습니다. 달라진 점은 [Gym 시작하기](/openai-gym/)에 정리했습니다.
{: .note}

코드를 읽으며 정리한 글도 있습니다. [Q-네트워크 코드 분석](/q-network-code/), [정책 경사 코드 분석](/policy-gradient-code/), [더블 듀얼링 DQN 분석](/double-dueling-dqn/) 순서로 읽으면 됩니다.
