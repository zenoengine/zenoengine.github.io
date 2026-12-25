---
title: 언리얼에서 블루프린트를 등록해 생성하기
description: Unity에서 프리팹을 인스펙터에 등록해 Instantiate하던 것을 언리얼에서는 TSubclassOf와 SpawnActor로 합니다.
date: 2017-01-02 20:50:00 +0900
updated: 2026-12-25
tags: [unreal-engine, cpp]
ref: ue4-spawn-objects
original: https://zenoahn.tistory.com/38
---

Unity에서는 인스펙터에 프리팹을 등록해 두고 `Instantiate`로 만듭니다. 언리얼 엔진에서도 디테일 패널에 블루프린트를 등록해 두고 생성할 수 있습니다.

| Unity | Unreal |
| --- | --- |
| 프리팹 | 블루프린트 클래스 |
| `public GameObject prefab;` | `UPROPERTY(EditAnywhere) TSubclassOf<AActor> ElementClass;` |
| `Instantiate(prefab, position, rotation)` | `GetWorld()->SpawnActor<AActor>(ElementClass, Location, Rotation)` |

파티클을 직접 만들어 보고 싶어서, 등록한 블루프린트를 100개 흩뿌리는 액터로 예제를 만들었습니다.

## 헤더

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
    // 생성할 블루프린트. 디테일 패널에서 고른다
    UPROPERTY(EditAnywhere, Category = "Particle")
    TSubclassOf<AActor> ElementClass;

    UPROPERTY(EditAnywhere, Category = "Particle", meta = (ClampMin = "0"))
    int32 ElementCount = 100;

    // 흩뿌릴 범위 (cm)
    UPROPERTY(EditAnywhere, Category = "Particle")
    FVector Extent = FVector(100.0, 100.0, 100.0);

protected:
    virtual void BeginPlay() override;
};
```

처음에는 `UClass*`로 썼는데 `TSubclassOf<AActor>`가 낫습니다. 디테일 패널의 목록에 액터만 나오고, 액터가 아닌 클래스를 넣으면 막아 줍니다.

## 구현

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

예전 코드는 원점에 만든 다음 `SetActorLocation`으로 옮겼습니다. 이러면 생성되는 순간 모두 같은 자리에서 겹쳐 필요 없는 충돌과 오버랩이 일어나므로, 처음부터 위치를 정해 만들도록 고쳤습니다.

다른 물체와 겹칠 때 어떻게 할지는 블루프린트의 **Spawn Collision Handling Method**를 따릅니다. 이 설정과 상관없이 무조건 만들려면 이렇게 합니다.

```cpp
FActorSpawnParameters Params;
Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
```

## 더 알아 두면 좋은 것

- 생성하기 전에 값을 정해 주고 싶다면 `SpawnActorDeferred`로 만들고 값을 넣은 뒤 `FinishSpawning`을 부릅니다. 블루프린트에서는 변수에 **스폰 시 노출**(Expose on Spawn)을 켭니다.
- 총알처럼 계속 만들고 없애는 것은 미리 만들어 두고 껐다 켜는 편이 가볍습니다. 끄는 방법은 [언리얼에서 Unity의 SetActive처럼 액터 끄기](/ue4-set-active/)에 있습니다.
- 진짜 파티클을 많이 뿌리려면 액터가 아니라 나이아가라(Niagara)를 씁니다. 액터는 하나하나가 무거워 수천 개를 만들기 어렵습니다.
