---
title: Why does an IgnoreOnlyPawn actor fall through the floor?
description: "Why actors with Unreal's IgnoreOnlyPawn and OverlapOnlyPawn collision presets fall through the floor, and what Epic said about my pull request."
date: 2017-03-14 23:01:00 +0900
updated: 2026-12-25
tags: [unreal-engine]
ref: ue4-only-pawn-profiles
original: https://zenoahn.tistory.com/50
---

Unreal Engine's collision presets include `IgnoreOnlyPawn` and `OverlapOnlyPawn`. Going by the names, they should ignore only pawns and collide with everything else. But if you apply one to an actor that simulates physics, the actor falls through the floor.

That seemed wrong to me, so I sent Epic a pull request that changed the presets.

## Question and answer

I had two guesses.

1. The presets are for kinematic objects, which aren't moved by physics.
2. They were meant to block everything except pawns, but were set up wrong.

I thought the second one was right. This was the answer from Epic Games.

> We are very wary of making changes to default profiles, since it could easily break someone else's project. In general, those profiles are designed for things like **triggers, not stuff that will simulate**. You probably need a custom profile for that.

In short, the default presets stay as they are so that nobody's project breaks, these two are **meant for triggers**, and an object that simulates physics needs its own preset. The pull request wasn't accepted, but I learned what the presets were intended for.

## Why it falls

Both presets have **Collision Enabled** set to `Query Only`.

| Value | Raycasts, overlaps | Physics collision |
| --- | --- | --- |
| No Collision | No | No |
| Query Only | Yes | No |
| Physics Only | No | Yes |
| Collision Enabled | Yes | Yes |

`Query Only` responds to queries but takes no part in the physics simulation. Even if the channel responses below it are set to **Block** the floor, there is no physical collision, so the actor falls.

## Making a physics object that ignores only pawns

Create a new preset in **Project Settings > Engine > Collision > Preset**.

1. Set **Collision Enabled** to `Collision Enabled (Query and Physics)`.
2. Set **Object Type** to `PhysicsBody`.
3. Set all the channel responses to **Block**, then change only **Pawn** to **Ignore**.

If only one actor needs this, change its preset to **Custom** in the Details panel and use the same settings.

> A name doesn't tell you everything. If a preset doesn't behave the way you expect, check **Collision Enabled** before the channel responses.
{: .note}
