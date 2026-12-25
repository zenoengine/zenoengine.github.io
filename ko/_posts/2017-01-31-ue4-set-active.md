---
title: 언리얼에서 Unity의 SetActive처럼 액터 끄기
description: 액터를 숨기고, 충돌을 끄고, 틱을 멈추는 세 함수를 함께 부릅니다. 그래도 꺼지지 않는 것들도 정리했습니다.
date: 2017-01-31 16:00:00 +0900
updated: 2026-12-25
tags: [unreal-engine]
ref: ue4-set-active
original: https://zenoahn.tistory.com/46
---

Unity의 `SetActive(false)`에 해당하는 함수 하나는 언리얼에 없습니다. 아래 세 함수를 함께 부릅니다.

```cpp
MyActor->SetActorHiddenInGame(true);        // 보이지 않게
MyActor->SetActorEnableCollision(false);    // 충돌하지 않게
MyActor->SetActorTickEnabled(false);        // Tick이 불리지 않게
```

자주 쓴다면 함수로 묶어 둡니다. 숨기는 함수만 참과 거짓이 반대라는 점을 주의합니다.

```cpp
void SetActorActive(AActor* Actor, bool bActive)
{
    if (!IsValid(Actor)) return;

    Actor->SetActorHiddenInGame(!bActive);
    Actor->SetActorEnableCollision(bActive);
    Actor->SetActorTickEnabled(bActive);
}
```

## 그래도 꺼지지 않는 것

Unity의 `SetActive(false)`는 붙어 있는 컴포넌트까지 모두 멈추지만, 위의 세 함수는 그렇지 않습니다. 필요하면 따로 멈춥니다.

| 남아 있는 것 | 멈추는 방법 |
| --- | --- |
| 컴포넌트의 틱 | `Component->SetComponentTickEnabled(false)` |
| 이동 컴포넌트, 파티클, 소리 | `Component->Deactivate()` |
| 타이머 | `GetWorldTimerManager().ClearAllTimersForObject(this)` |
| 물리 시뮬레이션 | `Mesh->SetSimulatePhysics(false)` |
| 붙어 있는 다른 액터 | `GetAttachedActors`로 찾아 같은 함수를 부른다 |

다시 켤 때는 반대로 되돌려야 합니다. 총알처럼 자주 껐다 켜는 액터라면 끄고 켜는 함수를 한 쌍으로 만들어, 체력이나 속도 같은 값도 함께 처음으로 돌려놓는 것이 좋습니다.
