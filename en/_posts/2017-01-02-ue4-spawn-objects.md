---
title: Assigning a Blueprint and spawning it in Unreal
description: In Unity you assign a prefab in the Inspector and call Instantiate. In Unreal you do the same with TSubclassOf and SpawnActor.
date: 2017-01-02 20:50:00 +0900
updated: 2026-12-25
tags: [unreal-engine, cpp]
ref: ue4-spawn-objects
original: https://zenoahn.tistory.com/38
---

In Unity, you assign a prefab in the Inspector and create copies of it with `Instantiate`. In Unreal Engine, you can likewise assign a Blueprint in the Details panel and spawn it.

| Unity | Unreal |
| --- | --- |
| Prefab | Blueprint class |
| `public GameObject prefab;` | `UPROPERTY(EditAnywhere) TSubclassOf<AActor> ElementClass;` |
| `Instantiate(prefab, position, rotation)` | `GetWorld()->SpawnActor<AActor>(ElementClass, Location, Rotation)` |

I wanted to try making particles myself, so my example is an actor that scatters 100 copies of the assigned Blueprint.

## Header

```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "ParticleSeed.generated.h"

UCLASS()
class AParticleSeed : public AActor
{
    GENERATED_BODY()

public:
    // the Blueprint to spawn, chosen in the Details panel
    UPROPERTY(EditAnywhere, Category = "Particle")
    TSubclassOf<AActor> ElementClass;

    UPROPERTY(EditAnywhere, Category = "Particle", meta = (ClampMin = "0"))
    int32 ElementCount = 100;

    // area to scatter them in (cm)
    UPROPERTY(EditAnywhere, Category = "Particle")
    FVector Extent = FVector(100.0, 100.0, 100.0);

protected:
    virtual void BeginPlay() override;
};
```

I used `UClass*` at first, but `TSubclassOf<AActor>` is better. The list in the Details panel shows only actors, and it stops you from assigning a class that isn't an actor.

## Implementation

```cpp
#include "ParticleSeed.h"
#include "Engine/World.h"

void AParticleSeed::BeginPlay()
{
    Super::BeginPlay();

    if (!ElementClass)
    {
        UE_LOG(LogTemp, Error, TEXT("%s: ElementClass is not set"), *GetName());
        return;
    }

    const FBox Box = FBox::BuildAABB(GetActorLocation(), Extent);

    for (int32 i = 0; i < ElementCount; ++i)
    {
        const FVector Location = FMath::RandPointInBox(Box);
        GetWorld()->SpawnActor<AActor>(ElementClass, Location, FRotator::ZeroRotator);
    }
}
```

My old code spawned each actor at the origin and then moved it with `SetActorLocation`. That way they all overlap in the same spot at the moment they spawn, which causes needless collisions and overlap events. So I changed it to choose the location up front.

What happens when an actor would overlap something is decided by the Blueprint's **Spawn Collision Handling Method**. To spawn it no matter what that setting says, do this.

```cpp
FActorSpawnParameters Params;
Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
```

## Good to know

- To set values before the actor finishes spawning, create it with `SpawnActorDeferred`, set the values, then call `FinishSpawning`. In Blueprint, turn on **Expose on Spawn** for the variable.
- For things you constantly create and destroy, like bullets, it's cheaper to create them ahead of time and turn them on and off. How to turn them off is in [Turning off an actor in Unreal, like SetActive in Unity](/en/ue4-set-active/).
- To emit real particles in large numbers, use Niagara instead of actors. Each actor is heavy, so it's hard to create thousands of them.
