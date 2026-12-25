---
title: Building AI in Minecraft with Malmo
description: "Malmo is Microsoft's research platform for AI that acts inside Minecraft. I used Q-learning to build an agent that finds its way around lava."
date: 2017-07-15 01:20:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, ai]
ref: malmo-introduction
original: https://zenoahn.tistory.com/63
math: true
---

When you study AI, sooner or later you want to see it move. But drawing the environment yourself means spending a fair amount of time on graphics programming.

[Malmo](https://github.com/microsoft/malmo) is an AI research platform from Microsoft that turns Minecraft into a test bed. It installs as a Minecraft mod, and all you write is the code that controls the agent. It isn't hard to install, and the tutorial takes you through it step by step.

It supports Python, C#, C++, Java and Lua. Most of the examples are in Python.

## Pathfinding with Q-learning

I built a Q-learning agent in C#. It gets a reward for following a narrow path to the blue block, and a penalty for falling into lava.

Early in training, it keeps falling into the lava.

<video controls muted playsinline preload="metadata" width="480" height="404" src="/images/malmo-introduction/before.mp4" aria-label="Early in training. The agent falls into the lava"></video>

After about 470 attempts, it sometimes reaches the goal. It still falls in now and then, because I made it move in a random direction 10% of the time so that it keeps trying new paths.

<video controls muted playsinline preload="metadata" width="480" height="404" src="/images/malmo-introduction/after.mp4" aria-label="Late in training. The agent follows the path to the blue block"></video>

The agent keeps a table with a score for each of the four directions at every position. After each step, it adjusts the table a little based on the reward it got.

$$
Q(s, a) \leftarrow Q(s, a) + \alpha \left( r + \gamma \max_{a'} Q(s', a') - Q(s, a) \right)
$$

Here $$s$$ is the position, $$a$$ is the direction it moved, $$r$$ is the reward it received, and $$s'$$ is where it ended up. I set the learning rate $$\alpha$$ to 0.1, and $$\gamma$$, which decides how much future rewards count, to 1.

The full code is in [QLearning-Minecraft-Malmo](https://github.com/zenoengine/QLearning-Minecraft-Malmo).

> Malmo is no longer being developed. The idea of using Minecraft as a reinforcement learning environment lives on in projects such as [MineRL](https://github.com/minerllabs/minerl). If you're new to reinforcement learning, I'd start with [Gymnasium](/en/openai-gym/), which is simple to install.
{: .note}

To try it yourself, continue with [Installing Malmo](/en/malmo-setup/) and the [Malmo tutorial](/en/malmo-tutorial/).
