---
title: "마인크래프트로 AI 만들기: Malmo"
description: 마인크래프트 안에서 움직이는 AI를 만들 수 있는 마이크로소프트의 연구 플랫폼 Malmo. Q-러닝으로 용암을 피해 길을 찾는 에이전트를 만들어 봤습니다.
date: 2017-07-15 01:20:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, ai]
ref: malmo-introduction
original: https://zenoahn.tistory.com/63
math: true
---

AI를 공부하다 보면 움직이는 모습을 눈으로 보고 싶어집니다. 하지만 환경을 직접 그리려면 그래픽 프로그래밍에 시간이 꽤 듭니다.

마이크로소프트가 만든 [Malmo](https://github.com/microsoft/malmo)는 마인크래프트를 실험장으로 쓰게 해 주는 AI 연구 플랫폼입니다. 마인크래프트에 모드로 설치되고, 에이전트를 조종하는 코드만 작성하면 됩니다. 설치가 어렵지 않고 튜토리얼도 단계별로 친절합니다.

Python, C#, C++, Java, Lua를 지원합니다. 예제는 Python이 가장 많습니다.

## Q-러닝으로 길 찾기

C#으로 Q-러닝(Q-learning) 에이전트를 만들어 봤습니다. 좁은 길을 따라 파란 블록까지 가면 보상을 받고, 용암에 빠지면 벌점을 받습니다.

학습을 시작한 지 얼마 되지 않았을 때는 계속 용암에 빠집니다.

<video controls muted playsinline preload="metadata" width="480" height="404" src="/images/malmo-introduction/before.mp4" aria-label="학습 초반. 에이전트가 용암에 빠진다"></video>

470번쯤 시도한 뒤에는 목표에 도착하기도 합니다. 계속 새로운 길을 시험해 보도록 10%의 확률로 아무 방향으로나 움직이게 했기 때문에 가끔은 여전히 빠집니다.

<video controls muted playsinline preload="metadata" width="480" height="404" src="/images/malmo-introduction/after.mp4" aria-label="학습 후반. 에이전트가 길을 따라 파란 블록으로 간다"></video>

에이전트는 위치마다 네 방향의 점수를 적은 표를 갖고 있습니다. 한 걸음 움직일 때마다 받은 보상으로 표를 조금씩 고칩니다.

$$
Q(s, a) \leftarrow Q(s, a) + \alpha \left( r + \gamma \max_{a'} Q(s', a') - Q(s, a) \right)
$$

위치를 $$s$$, 움직인 방향을 $$a$$, 받은 보상을 $$r$$, 도착한 곳을 $$s'$$이라고 씁니다. 학습률 $$\alpha$$는 0.1, 미래의 보상을 얼마나 볼지 정하는 $$\gamma$$는 1로 두었습니다.

전체 코드는 [QLearning-Minecraft-Malmo](https://github.com/zenoengine/QLearning-Minecraft-Malmo)에 있습니다.

> Malmo는 개발이 멈춘 프로젝트입니다. 마인크래프트를 강화학습 환경으로 쓰는 아이디어는 [MineRL](https://github.com/minerllabs/minerl) 같은 프로젝트로 이어졌습니다. 강화학습을 처음 배운다면 설치가 간단한 [Gymnasium](/openai-gym/)으로 시작하는 것이 좋습니다.
{: .note}

직접 해 보려면 [Malmo 설치하기](/malmo-setup/)와 [Malmo 튜토리얼](/malmo-tutorial/)로 이어집니다.
