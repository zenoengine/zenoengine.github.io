---
title: "언리얼 네트워크의 내부 구조: NetDriver, Connection, Channel"
description: 언리얼 엔진에서 액터의 변화가 패킷이 되어 상대에게 전달되기까지. NetDriver, NetConnection, Channel, Bunch의 역할을 정리했습니다.
date: 2023-12-09 13:41:00 +0900
updated: 2026-12-25
tags: [unreal-engine, network]
ref: ue-network-internals
original: https://zenoahn.tistory.com/126
---

언리얼 엔진의 네트워크 동기화가 안에서 어떻게 이루어지는지 정리했습니다. 리플리케이션과 RPC를 어떻게 쓰는지는 [언리얼 네트워크 기초](/ue4-network-features/)에 있습니다.

## 전체 그림

{% include fig/ue-net-driver.svg %}

| 단위 | 나타내는 것 | 개수 |
| --- | --- | --- |
| `UNetDriver` | 네트워크 전체 | 월드마다 하나 |
| `UNetConnection` | 상대방 하나와의 연결 | 서버는 클라이언트마다, 클라이언트는 하나 |
| `UChannel` | 한 가지 주제의 통로 | 연결마다 여러 개 |

통신은 UDP로 합니다. 빠르지만 도착을 보장하지 않으므로, 도착 확인과 재전송은 엔진이 직접 처리합니다.

## NetDriver

네트워크 처리의 중심입니다. 보통 하위 클래스인 `UIpNetDriver`를 씁니다.

- 소켓에서 패킷을 받아 알맞은 `NetConnection`에 넘깁니다.
- 새 연결을 만들고 관리합니다.
- 서버에서는 어떤 액터를 누구에게 보낼지 정합니다.

서버의 `NetDriver`는 접속한 클라이언트 수만큼 `ClientConnections`를 갖고, 클라이언트의 `NetDriver`는 `ServerConnection` 하나만 갖습니다.

## NetConnection과 PlayerController

처음 정리할 때 둘의 관계가 헷갈렸던 부분입니다. 플레이어 컨트롤러는 `Player`라는 멤버로 `UPlayer`를 가리키는데, `UPlayer`의 하위 클래스가 두 가지입니다.

- `ULocalPlayer`: 이 컴퓨터 앞에 앉아 있는 플레이어
- `UNetConnection`: 네트워크 너머에 있는 플레이어

그래서 서버에 있는 플레이어 컨트롤러를 따라가면 그 플레이어의 연결이 나옵니다. "이 액터를 소유한 클라이언트에게 보낸다"는 말은 액터의 주인을 거슬러 올라가 플레이어 컨트롤러를 찾고, 그 컨트롤러의 연결로 보낸다는 뜻입니다.

## Channel

연결 하나를 주제별로 나눈 것입니다. 각 채널은 자기가 맡은 데이터만 주고받습니다.

| 채널 | 맡은 일 | 개수 |
| --- | --- | --- |
| `UControlChannel` | 접속, 로그인, 맵 이동, 종료 같은 제어 메시지 | 연결마다 하나 |
| `UActorChannel` | 액터 하나의 생성, 프로퍼티, 컴포넌트, RPC | 동기화하는 액터마다 하나 |
| `UVoiceChannel` | 음성 | 연결마다 하나 |

액터 채널은 **연결마다 따로** 만들어집니다. 클라이언트가 둘이고 액터가 하나면 서버에는 액터 채널이 두 개 있습니다. 한쪽에게만 보이는 액터라면 그쪽에만 있습니다.

## 패킷과 번치

**패킷(packet)**은 소켓으로 한 번에 보내고 받는 단위이고, **번치(bunch)**는 채널이 주고받는 단위입니다.

- 패킷 하나에 번치가 여러 개 들어갈 수도, 하나도 없을 수도 있습니다.
- 번치가 너무 커서 패킷에 들어가지 않으면 여러 조각으로 나눕니다. 조각에는 처음(partial initial), 중간, 끝(partial final) 표시가 붙고, 받는 쪽에서 모두 모이면 하나로 합칩니다.
- 번치에는 어느 채널의 것인지, 반드시 도착해야 하는지(reliable) 등의 정보가 함께 들어 있습니다.

보내는 번치는 `FOutBunch`, 받는 번치는 `FInBunch`입니다. 액터 채널은 `ReplicateActor`에서 `FOutBunch`를 만들고, 받는 쪽은 `UNetConnection::ReceivedPacket`에서 패킷을 풀며 `FInBunch`를 만듭니다.

### Ack

패킷에는 번호가 있고, 받은 쪽은 어떤 번호까지 받았는지(ack) 알려 줍니다. 도착하지 않았다고 판단되면 종류에 따라 다르게 처리합니다.

- 신뢰성 있는 번치는 **같은 내용을 다시** 보냅니다.
- 프로퍼티는 예전 값을 다시 보내지 않고, 다음 번에 **지금 값**을 보냅니다. 체력이 80이었다가 70이 됐다면 80을 다시 보낼 이유가 없기 때문입니다.

## 프로퍼티를 비교하고 보내는 부분

| 클래스 | 맡은 일 |
| --- | --- |
| `FObjectReplicator` | 오브젝트 하나의 프로퍼티와 RPC를 주고받는다. 액터 채널이 액터와 컴포넌트마다 하나씩 갖는다 |
| `FRepLayout` | 클래스의 어떤 프로퍼티를 어떤 순서로 보낼지 적은 표. 클래스마다 하나를 함께 쓴다 |
| `FRepState` | 연결마다 무엇을 보냈고 무엇을 확인받았는지 기록한다 |
| `FReplicationChangelistMgr` | 예전 값과 비교해 바뀐 프로퍼티의 목록을 만든다. 오브젝트마다 하나를 모든 연결이 함께 쓴다 |
| `UPackageMap` | 오브젝트와 번호(`FNetworkGUID`)를 짝지어, 오브젝트 참조를 번호로 바꿔 보낸다. 연결마다 하나 |

비교 결과를 여러 연결이 함께 쓰는 것이 눈에 띕니다. 클라이언트가 100명이어도 값이 바뀌었는지는 한 번만 비교하면 됩니다.

그래도 액터와 프로퍼티가 많으면 비교하는 비용이 커집니다. 값을 바꿀 때 직접 표시해 비교를 건너뛰는 푸시 모델(push model)이나, 언리얼 엔진 5에 새로 추가된 복제 시스템 Iris는 이 비용을 줄이려고 만든 것입니다.

## PacketHandler

패킷이 소켓으로 나가기 직전과 들어온 직후에 거치는 단계입니다. 암호화 같은 처리를 컴포넌트로 끼워 넣습니다. 처음 접속할 때의 확인(handshake)을 맡는 `StatelessConnectHandlerComponent`도 여기에 있습니다. 상대의 주소가 진짜인지 확인하기 전에는 서버가 메모리를 쓰지 않게 해서, 가짜 접속으로 서버를 마비시키는 공격을 막습니다.

## 게임 루프에서의 순서

데이터 송수신은 기본적으로 게임 스레드에서 이루어집니다. 월드의 틱 안에서 앞뒤로 나뉘어 있습니다.

| 순서 | 함수 | 하는 일 |
| --- | --- | --- |
| 1 | `UNetDriver::TickDispatch` | 도착한 패킷을 받아 처리한다 |
| 2 | 액터와 컴포넌트의 틱 | 게임 로직이 값을 바꾼다 |
| 3 | `UNetDriver::TickFlush` | 바뀐 것을 모아 보낸다 |

받은 것을 먼저 반영하고, 게임을 진행한 다음, 결과를 보내는 순서입니다.

### 받을 때

1. `TickDispatch`가 소켓에서 패킷을 읽습니다.
2. 보낸 주소로 `NetConnection`을 찾습니다.
3. 아는 주소라면 `UNetConnection::ReceivedRawPacket`으로 넘깁니다. 처음 보는 주소라면 접속 확인 절차를 시작합니다.
4. 연결이 패킷을 번치로 나누어 각 채널에 넘깁니다.
5. 액터 채널이 프로퍼티를 고치거나 RPC를 실행합니다.

### 보낼 때

1. 서버의 `TickFlush`가 연결마다 보낼 액터를 고릅니다. 거리와 우선순위, 갱신 주기를 따집니다.
2. `UActorChannel::ReplicateActor`가 바뀐 프로퍼티를 번치에 담습니다.
3. 번치를 패킷에 채워 소켓으로 보냅니다.

클라이언트는 프로퍼티를 보내지 않습니다. 게임에 관한 것은 `Server` RPC로만 보냅니다.

## 접속하기까지

1. 엔진이 시작되면 `GEngine`과 `GameInstance`가 만들어지고, 설정에 적힌 맵을 `UEngine::Browse`로 엽니다.
2. 서버는 `NetDriver`를 만들고 포트를 열어 기다립니다.
3. 클라이언트가 서버 주소로 `Browse`를 부르면 연결을 시작하고, 제어 채널로 `Hello`, `Login`, `Join`을 차례로 주고받습니다.
4. `Join`까지 끝나면 서버가 플레이어 컨트롤러를 만들고, 그때부터 액터들이 클라이언트로 복제됩니다.

무엇이 얼마나 오가는지 직접 보고 싶다면 콘솔에 `stat net`을 입력하거나 [Networking Insights](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/networking-insights-in-unreal-engine)를 씁니다.
