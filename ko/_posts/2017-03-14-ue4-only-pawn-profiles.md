---
title: IgnoreOnlyPawn인데 왜 바닥을 뚫고 떨어질까?
description: 언리얼의 충돌 프리셋 IgnoreOnlyPawn과 OverlapOnlyPawn을 쓴 액터가 바닥을 뚫고 떨어지는 이유. 엔진에 풀 리퀘스트를 보내고 답을 들었습니다.
date: 2017-03-14 23:01:00 +0900
updated: 2026-12-25
tags: [unreal-engine]
ref: ue4-only-pawn-profiles
original: https://zenoahn.tistory.com/50
---

언리얼 엔진의 충돌 프리셋(collision preset) 중에 `IgnoreOnlyPawn`과 `OverlapOnlyPawn`이 있습니다. 이름만 보면 "폰만 무시하고 나머지와는 부딪친다"는 뜻 같은데, 물리를 켠 액터에 적용하면 바닥을 뚫고 떨어집니다.

이상하다고 생각해서 프리셋을 고친 풀 리퀘스트를 엔진에 보냈습니다.

## 질문과 답

저는 두 가지로 짐작했습니다.

1. 물리로 움직이지 않는(kinematic) 물체를 위한 프리셋이다.
2. 모두 막고 폰만 제외하려던 것인데 잘못 만들어졌다.

두 번째가 맞다고 생각했는데, 에픽게임즈의 답은 이랬습니다.

> We are very wary of making changes to default profiles, since it could easily break someone else's project. In general, those profiles are designed for things like **triggers, not stuff that will simulate**. You probably need a custom profile for that.

기본 프리셋을 바꾸면 다른 사람의 프로젝트가 망가질 수 있어 조심스럽고, 이 프리셋들은 물리로 움직일 물체가 아니라 **트리거를 위한 것**이니 직접 프리셋을 만들어 쓰라는 내용입니다. 풀 리퀘스트는 받아들여지지 않았지만 의도를 알게 됐습니다.

## 떨어지는 이유

두 프리셋은 **콜리전 켜짐**(Collision Enabled)이 `Query Only`로 되어 있습니다.

| 값 | 레이캐스트, 오버랩 | 물리 충돌 |
| --- | --- | --- |
| No Collision | X | X |
| Query Only | O | X |
| Physics Only | X | O |
| Collision Enabled | O | O |

`Query Only`는 질의에만 응답하고 물리 시뮬레이션에는 참여하지 않습니다. 아래쪽 채널별 응답이 바닥을 **Block**으로 두고 있더라도, 물리로는 부딪치지 않으니 떨어집니다.

## 폰만 무시하는 물리 물체 만들기

**프로젝트 세팅 > 엔진 > 콜리전 > Preset**에서 새 프리셋을 만듭니다.

1. **Collision Enabled**를 `Collision Enabled (Query and Physics)`로 정합니다.
2. **Object Type**은 `PhysicsBody`로 합니다.
3. 채널별 응답은 모두 **Block**으로 하고 **Pawn**만 **Ignore**로 바꿉니다.

한 액터에만 필요하다면 디테일 패널에서 프리셋을 **Custom**으로 바꾸고 똑같이 설정하면 됩니다.

> 이름이 뜻을 다 알려 주지는 않습니다. 프리셋이 예상과 다르게 동작하면 채널별 응답보다 **Collision Enabled**를 먼저 확인하세요.
{: .note}
