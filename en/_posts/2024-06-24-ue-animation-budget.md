---
title: The animation budget in Unreal Engine
description: How to hold animation to a fixed amount of time no matter how many characters there are. My notes on a talk by Epic Games.
date: 2024-06-24 00:38:00 +0900
updated: 2026-12-25
tags: [unreal-engine, performance]
ref: ue-animation-budget
original: https://zenoahn.tistory.com/129
---

When characters suddenly crowd onto the screen, animation makes the frame rate drop. These are my notes on a [talk](https://www.youtube.com/watch?v=Zwc9uuOYfFg&t=2297s) in which Epic Games explained how they solved this problem.

## The earlier method: update rate optimization (URO)

URO (Update Rate Optimization) updates the animation of distant characters less often. Instead of every frame, it evaluates the animation every 4 or 10 frames and fills the gaps with interpolation. Turning off interpolation as well cuts the game thread cost further.

But it helps less when many characters gather close to the player. You can't lower the rate for nearby characters, and each one you add raises the cost by the same amount.

Rendering has dynamic resolution for this kind of situation. When time runs short, it lowers the resolution to protect the frame rate. The animation budget applies the same idea to animation.

## Change the quality, not the time

URO fixes the quality and accepts however long it takes. The animation budget does the opposite: it **fixes the time to spend and adjusts the quality to fit**.

{% include fig/animation-budget.svg %}

The horizontal axis is CPU time and the vertical axis is the update rate. Say one slot is the time it takes to update one character. If two characters take turns using a slot, each is updated once every 2 frames. In the figure, 8 slots handle 14 characters.

### Finding out how long one character takes

To work out how many characters fit in the budget, you need to know how long it takes to update one. Each frame, the total time spent on animation is divided by the number of meshes updated, and a moving average is taken over several frames. The value from a single frame jumps around too much to use on its own.

### Fixed characters and significance

Characters where a drop in quality is noticeable right away, such as the player's own character or a teammate next to them, are fixed so that they always update. The rest are lined up in order of significance, and the update rate gets lower toward the back of the line.

### A floor for quality

One update every 4 frames (25%) is acceptable, but one every 10 frames is distracting. So you set a floor that the update rate can't go below. Once characters hit the floor, the budget can be exceeded, so the methods below are used as well.

## When that isn't enough

- **Turn off interpolation.** Skip the work of filling the gaps, starting with the least significant characters.
- **Move only the base skeleton.** Parts attached separately, such as clothes and gear, just follow the body's pose, and procedural animation and the parts' own movement are skipped. The quality drops a lot, so this is a last resort. The talk calls it `MasterPose`, but it was renamed `LeaderPose` in Unreal Engine 5.1.
- **Update only a fixed number of characters off screen.** Previously, every character within a certain distance was updated even when it was off screen. That's a big waste in a game where many people gather, so only the few most significant ones are updated.

{% include fig/animation-offscreen.svg %}

## Trying it out

It ships with the engine as a plugin.

1. Turn on **Animation Budget Allocator** in **Edit > Plugins** and restart the editor.
2. Change the character's mesh component to `SkeletalMeshComponentBudgeted`. For a C++ character, set it in the constructor.
3. When the game starts, call the **Enable Animation Budget** node in Blueprint.

```cpp
AMyCharacter::AMyCharacter(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer.SetDefaultSubobjectClass<USkeletalMeshComponentBudgeted>(
          ACharacter::MeshComponentName))
{
}
```

To use this class, add `AnimationBudgetAllocator` to the module dependencies in `Build.cs`.

| Console variable | Meaning |
| --- | --- |
| `a.Budget.Enabled` | Turns the budget system on or off |
| `a.Budget.BudgetMs` | Time to spend on animation, in milliseconds |
| `a.Budget.Debug.Enabled` | Shows the current state on screen |

The quality floor and the number of characters to update off screen can also be set with console variables, and you can use different values per platform. The full list is in the [official documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-budget-allocator-in-unreal-engine).
