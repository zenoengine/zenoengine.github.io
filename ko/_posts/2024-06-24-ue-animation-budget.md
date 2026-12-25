---
title: 언리얼 엔진의 애니메이션 예산(Animation Budget)
description: 캐릭터가 아무리 많아져도 애니메이션이 쓰는 시간을 정해진 만큼으로 묶어 두는 방법. 에픽게임즈의 발표를 보고 정리했습니다.
date: 2024-06-24 00:38:00 +0900
updated: 2026-12-25
tags: [unreal-engine, performance]
ref: ue-animation-budget
original: https://zenoahn.tistory.com/129
---

캐릭터가 화면에 갑자기 몰려들면 애니메이션 때문에 프레임이 떨어집니다. 에픽게임즈가 이 문제를 해결한 방법을 소개한 [발표](https://www.youtube.com/watch?v=Zwc9uuOYfFg&t=2297s)를 보고 정리했습니다.

## 먼저 있던 방법: 업데이트 빈도 최적화(URO)

URO(Update Rate Optimization)는 멀리 있는 캐릭터의 애니메이션을 띄엄띄엄 갱신합니다. 매 프레임이 아니라 4프레임이나 10프레임마다 계산하고, 사이는 보간해서 채웁니다. 보간까지 끄면 게임 스레드의 비용이 더 줄어듭니다.

하지만 플레이어 가까이에 많은 캐릭터가 모이면 효과가 떨어집니다. 가까운 캐릭터는 빈도를 낮출 수 없고, 한 명 늘 때마다 비용도 그만큼 늘기 때문입니다.

렌더링에는 이런 상황을 위한 동적 해상도(dynamic resolution)가 있습니다. 시간이 모자라면 해상도를 낮춰 프레임을 지킵니다. 애니메이션에도 같은 생각을 적용한 것이 애니메이션 예산입니다.

## 시간이 아니라 품질을 바꾼다

URO는 품질을 정해 두고 시간이 얼마나 걸리든 받아들입니다. 애니메이션 예산은 반대로 **쓸 시간을 정해 두고 거기에 맞춰 품질을 조절**합니다.

{% include fig/animation-budget.svg %}

가로는 CPU 시간, 세로는 갱신율입니다. 한 칸이 캐릭터 한 명을 갱신하는 시간이라고 하면, 두 명이 한 칸을 번갈아 쓰면 각자 2프레임에 한 번 갱신됩니다. 그림에서는 8칸으로 14명을 처리합니다.

### 한 명에 얼마나 걸리는지 알아내기

예산에 몇 명이 들어가는지 계산하려면 한 명을 갱신하는 시간을 알아야 합니다. 프레임마다 애니메이션에 쓴 전체 시간을 갱신한 메시의 수로 나누고, 여러 프레임에 걸친 이동 평균을 냅니다. 한 프레임의 값만 쓰면 결과가 들쭉날쭉하기 때문입니다.

### 고정과 중요도

플레이어의 캐릭터나 옆에 있는 동료처럼 품질이 떨어지면 바로 눈에 띄는 것은 항상 갱신하도록 고정합니다. 나머지는 중요도(significance) 순서로 줄을 세워, 뒤로 갈수록 갱신율을 낮춥니다.

### 품질의 하한

4프레임에 한 번(25%)은 봐 줄 만하지만 10프레임에 한 번은 눈에 거슬립니다. 그래서 갱신율이 더 내려가지 않게 하한을 정합니다. 하한에 닿으면 예산을 넘길 수 있으므로 아래의 방법을 함께 씁니다.

## 그래도 모자랄 때

- **보간을 끈다.** 덜 중요한 캐릭터부터 사이를 채우는 계산을 생략합니다.
- **기본 스켈레톤만 움직인다.** 옷이나 장비처럼 따로 붙은 부품은 몸의 포즈를 그대로 따르게 하고, 절차적 애니메이션과 부품만의 움직임을 생략합니다. 품질이 많이 떨어지므로 마지막 수단입니다. 발표에서는 `MasterPose`라고 부르는데, 언리얼 엔진 5.1부터 이름이 `LeaderPose`로 바뀌었습니다.
- **화면 밖은 정해진 수만 갱신한다.** 예전에는 화면 밖이라도 일정한 거리 안에 있으면 모두 갱신했습니다. 많은 사람이 모이는 게임에서는 낭비가 크므로, 중요도가 높은 몇 명만 갱신합니다.

{% include fig/animation-offscreen.svg %}

## 써 보기

엔진에 플러그인으로 들어 있습니다.

1. **편집 > 플러그인**에서 **Animation Budget Allocator**를 켜고 에디터를 다시 시작합니다.
2. 캐릭터의 메시 컴포넌트를 `SkeletalMeshComponentBudgeted`로 바꿉니다. C++ 캐릭터라면 생성자에서 정합니다.
3. 게임을 시작할 때 블루프린트의 **Enable Animation Budget** 노드를 부릅니다.

```cpp
AMyCharacter::AMyCharacter(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer.SetDefaultSubobjectClass<USkeletalMeshComponentBudgeted>(
          ACharacter::MeshComponentName))
{
}
```

이 클래스를 쓰려면 `Build.cs`의 의존 모듈에 `AnimationBudgetAllocator`를 추가합니다.

| 콘솔 변수 | 뜻 |
| --- | --- |
| `a.Budget.Enabled` | 예산 시스템을 켜고 끈다 |
| `a.Budget.BudgetMs` | 애니메이션에 쓸 시간(밀리초) |
| `a.Budget.Debug.Enabled` | 지금 상태를 화면에 보여 준다 |

품질의 하한이나 화면 밖에서 갱신할 수도 콘솔 변수로 정할 수 있고, 플랫폼마다 다르게 둘 수 있습니다. 전체 목록은 [공식 문서](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/animation-budget-allocator-in-unreal-engine)에 있습니다.
