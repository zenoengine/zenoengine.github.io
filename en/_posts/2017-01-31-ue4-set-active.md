---
title: Turning off an actor in Unreal, like SetActive in Unity
description: Call three functions to hide the actor, disable its collision and stop its tick. Also covers what keeps running after that.
date: 2017-01-31 16:00:00 +0900
updated: 2026-12-25
tags: [unreal-engine]
ref: ue4-set-active
original: https://zenoahn.tistory.com/46
---

Unreal has no single function that matches Unity's `SetActive(false)`. Call these three functions together.

```cpp
MyActor->SetActorHiddenInGame(true);        // make it invisible
MyActor->SetActorEnableCollision(false);    // stop it from colliding
MyActor->SetActorTickEnabled(false);        // stop Tick from being called
```

If you do this often, wrap them in a function. Note that only the hide function has true and false the other way around.

```cpp
void SetActorActive(AActor* Actor, bool bActive)
{
    if (!IsValid(Actor)) return;

    Actor->SetActorHiddenInGame(!bActive);
    Actor->SetActorEnableCollision(bActive);
    Actor->SetActorTickEnabled(bActive);
}
```

## What still keeps running

Unity's `SetActive(false)` stops all the attached components as well, but these three functions don't. Stop those separately if you need to.

| Still running | How to stop it |
| --- | --- |
| Component ticks | `Component->SetComponentTickEnabled(false)` |
| Movement components, particles, sounds | `Component->Deactivate()` |
| Timers | `GetWorldTimerManager().ClearAllTimersForObject(this)` |
| Physics simulation | `Mesh->SetSimulatePhysics(false)` |
| Other attached actors | Find them with `GetAttachedActors` and call the same function |

When you turn the actor back on, you have to undo all of this. For actors you turn on and off often, like bullets, it's a good idea to write the off and on functions as a pair and reset values such as health and speed there too.
