---
title: "언리얼 네트워크 기초: 변수 리플리케이션과 RPC"
description: 언리얼 엔진이 서버의 상태를 클라이언트와 맞추는 두 가지 방법. 변수 리플리케이션과 RPC의 차이, 그리고 무엇을 언제 쓸지.
date: 2018-06-02 22:26:00 +0900
updated: 2026-12-25
tags: [unreal-engine, network]
ref: ue4-network-features
original: https://zenoahn.tistory.com/90
---

언리얼 엔진은 네트워크 기능을 보여 주는 예제를 제공합니다. **Content Examples** 프로젝트를 받아 `Network_Features` 맵을 열면 볼 수 있습니다. 이 예제를 분석하며 핵심만 정리했습니다.

## 액터와 서버

액터는 레벨에 놓을 수 있는 모든 것입니다. Unity의 게임 오브젝트와 비슷합니다. 플레이어가 조종하는 폰, 움직이지 않는 스태틱 메시, 게임의 규칙을 관리하는 게임 모드도 모두 액터입니다. 언리얼의 네트워크 동기화는 **액터 단위**로 이루어집니다.

언리얼은 **서버가 옳다**는 원칙을 따릅니다. 체력, 점수, 위치의 진짜 값은 서버에 있고, 클라이언트는 그 복사본을 갖고 있습니다. 서버의 값을 클라이언트로 복사하는 것을 리플리케이션(replication)이라고 합니다.

동기화할 액터는 먼저 **리플리케이트**(Replicates)를 켭니다. C++에서는 생성자에서 `bReplicates = true;`로 정합니다.

## 1. 변수 리플리케이션

{% include fig/ue-replication.svg %}

### Replicated

변수의 **Replication**을 `Replicated`로 바꾸면, 서버에서 값이 바뀔 때 클라이언트의 값도 바뀝니다. 반대로 클라이언트에서 바꾼 값은 서버로 가지 않습니다.

### RepNotify

값이 바뀌었을 때 뭔가 하고 싶을 때가 있습니다. 체력이 줄면 피가 튀는 것처럼요. `RepNotify`로 바꾸면 값이 바뀔 때 불리는 함수(`OnRep_변수이름`)가 생깁니다.

예제에는 이 방법으로 만든 신호등이 있습니다. 서버가 색을 나타내는 변수 하나만 바꾸면, 클라이언트마다 `OnRep` 함수가 불려 머티리얼의 색을 바꿉니다.

C++로 쓰면 이렇습니다.

```cpp
// 헤더
UPROPERTY(ReplicatedUsing = OnRep_Health)
float Health = 100.f;

UFUNCTION()
void OnRep_Health();
```

```cpp
// 구현
#include "Net/UnrealNetwork.h"

void AMyCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutProps) const
{
    Super::GetLifetimeReplicatedProps(OutProps);
    DOREPLIFETIME(AMyCharacter, Health);
}

void AMyCharacter::OnRep_Health()
{
    // 피가 튀는 효과, 체력 바 갱신
}
```

> 블루프린트의 RepNotify 함수는 서버에서도 불리지만, C++의 `OnRep` 함수는 **클라이언트에서만** 불립니다. 서버에서도 필요하면 값을 바꾼 곳에서 직접 부릅니다.
{: .warning}

## 2. RPC

RPC(Remote Procedure Call)는 **다른 컴퓨터에서 함수를 실행**하는 것입니다. 방향에 따라 세 가지가 있습니다.

{% include fig/ue-rpc.svg %}

| 종류 | 누가 부르나 | 어디서 실행되나 | 예 |
| --- | --- | --- | --- |
| **Server** | 액터를 소유한 클라이언트 | 서버 | "문을 열고 싶다" 요청 |
| **Client** | 서버 | 액터를 소유한 클라이언트 | 나에게만 보이는 알림 |
| **NetMulticast** | 서버 | 서버와 모든 클라이언트 | 폭발 효과 |

클라이언트가 `NetMulticast`를 부르면 자기 컴퓨터에서만 실행됩니다. 다른 사람에게도 보이게 하려면 `Server`로 서버에 부탁하고, 서버가 `NetMulticast`를 불러야 합니다.

`Server`는 자기가 소유한 액터, 보통 자기 폰이나 플레이어 컨트롤러에서만 부를 수 있습니다. 레벨에 놓인 문에서 바로 부르면 무시됩니다.

### 신뢰성

| 옵션 | 특징 | 어울리는 곳 |
| --- | --- | --- |
| Reliable | 반드시, 순서대로 도착한다 | 아이템 획득, 스킬 사용 |
| Unreliable | 네트워크가 바쁘면 버려질 수 있다 | 발소리, 작은 효과 |

`Reliable`을 매 프레임 부르면 보내지 못한 것이 쌓이다가 연결이 끊길 수 있습니다. 꼭 필요한 것에만 씁니다.

### 예제: 발판

바닥의 버튼 위에 올라서면 색과 위치가 바뀌고, 내려오면 되돌아가는 예제입니다. 블루프린트로는 이렇게 만듭니다.

1. 빈 곳을 오른쪽 클릭하고 **커스텀 이벤트 추가**로 이벤트를 만든 다음, **리플리케이트**를 `멀티캐스트`로 바꿉니다.
2. 이벤트 뒤에 버튼의 색과 위치를 바꾸는 동작을 연결합니다.
3. 트리거에서 플레이어가 나갔을 때 **서버에서** 이 이벤트를 부릅니다. `Switch Has Authority` 노드로 서버인지 확인합니다.

그러면 서버와 모든 클라이언트에서 2번의 동작이 실행됩니다.

C++라면 이렇게 선언합니다.

```cpp
UFUNCTION(NetMulticast, Unreliable)
void MulticastButtonReleased();
```

## 무엇을 쓸까

발판 예제에는 문제가 하나 있습니다. 버튼이 눌린 **다음에** 접속한 플레이어는 이벤트를 받지 못해, 버튼이 눌리지 않은 것으로 보입니다.

- **상태**라면 변수 리플리케이션을 씁니다. 나중에 들어온 사람도, 멀리 있다가 다가온 사람도 지금 값을 받습니다. 문이 열렸는지, 체력이 얼마인지가 여기에 해당합니다.
- **순간의 사건**이라면 RPC를 씁니다. 놓쳐도 괜찮은 폭발 효과가 여기에 해당합니다.

그래서 발판도 `bPressed` 변수를 `RepNotify`로 만드는 편이 더 정확합니다.

거리가 먼 액터를 보내지 않거나 중요도에 따라 순서를 정하는 방법은 [공식 문서](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/networking-and-multiplayer-in-unreal-engine)에 자세히 나와 있습니다. 안에서 데이터가 어떻게 오가는지는 [언리얼 네트워크의 내부 구조](/ue-network-internals/)에 정리했습니다.
