---
title: "Malmo 튜토리얼: 에이전트 움직이기"
description: Malmo의 Python 예제로 미션을 실행하고 에이전트를 걷고 뛰게 합니다. 이동 명령 목록과 미션 XML의 구조도 정리했습니다.
date: 2017-07-15 01:30:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: malmo-tutorial
original: https://zenoahn.tistory.com/65
---

Malmo에 들어 있는 튜토리얼의 앞부분을 정리했습니다. 설치는 [Malmo 설치하기](/malmo-setup/)를 참고하세요.

> 2017년의 Malmo 0.21.0을 기준으로 합니다. 이 버전의 Python 예제는 Python 2.7로 실행합니다.
{: .note}

## 1. 준비하기

Malmo 폴더에서 마인크래프트를 실행합니다.

```bash
cd Minecraft
./launchClient.sh      # Windows에서는 launchClient.bat
```

메인 메뉴가 나왔다면 명령 창에 `Building 95%`라고 남아 있어도 괜찮습니다. 새 명령 창을 열어 `Python_Examples` 폴더로 이동합니다.

## 2. 서 있기

`tutorial_1.py`는 뼈대만 있는 미션입니다. 에이전트는 들판에 서 있기만 합니다.

```text
> python tutorial_1.py
DEBUG: Sending MissionInit to 127.0.0.1 : 10000
DEBUG: Looking for client, received reply from 127.0.0.1: MalmoOK
Waiting for the mission to start .....
Mission running ..............................................................
Mission ended
```

마인크래프트 창의 왼쪽에 남은 시간이 나옵니다. 기본값은 10초입니다. 끝나기를 기다리지 않으려면 `Ctrl+C`로 멈춥니다.

## 3. 움직이기

미션이 실행되는 동안 명령을 보내 에이전트를 움직입니다. 미션이 끝나기를 기다리는 반복문 바로 앞에 추가합니다.

```python
agent_host.sendCommand("turn -0.5")
agent_host.sendCommand("move 1")
agent_host.sendCommand("jump 1")
```

다시 실행하면 에이전트가 왼쪽으로 돌면서 뛰어다닙니다.

기본 설정에서 쓰는 명령은 이렇습니다. 한 번 보내면 다른 값을 보낼 때까지 계속됩니다.

| 명령 | 값 | 하는 일 |
| --- | --- | --- |
| `move` | -1 ~ 1 | 1은 최대 속도로 앞으로, -0.5는 절반 속도로 뒤로 |
| `strafe` | -1 ~ 1 | -1은 왼쪽, 1은 오른쪽으로 옆걸음 |
| `turn` | -1 ~ 1 | -1은 왼쪽, 1은 오른쪽으로 돌기 |
| `pitch` | -1 ~ 1 | -1은 위, 1은 아래로 고개 돌리기 |
| `jump` | 1, 0 | 점프 시작, 멈춤 |
| `crouch` | 1, 0 | 웅크리기 시작, 멈춤 |
| `attack` | 1, 0 | 공격 시작, 멈춤 |
| `use` | 1, 0 | 아이템 사용 시작, 멈춤 |

이동 명령을 이렇게 바꾸면 어떻게 될까요?

```python
agent_host.sendCommand("pitch 1")
time.sleep(1)
agent_host.sendCommand("attack 1")
```

1초 동안 고개를 숙인 다음, 발밑의 땅을 파고 내려갑니다.

### 알아 두면 편한 것

- `F5`를 누르면 시점이 바뀌어 에이전트의 모습을 볼 수 있습니다.
- `F3`을 누르면 위치와 방향이 숫자로 나옵니다.
- 마인크래프트의 하루는 20분이고 절반 가까이가 밤입니다. 어두워지면 마인크래프트 창에서 `/time set 1000`을 입력해 아침으로 돌립니다.

## 4. 미션 XML

미션의 내용은 XML로 정합니다. `tutorial_1.py`는 기본 미션을 만들어 씁니다.

```python
my_mission = MalmoPython.MissionSpec()
print(my_mission.getAsXML(True))
```

출력된 XML은 두 부분으로 되어 있습니다.

```xml
<Mission xmlns="http://ProjectMalmo.microsoft.com">
  <ServerSection>
    <ServerHandlers>
      <FlatWorldGenerator generatorString="3;7,220*1,5*3,2;3;,biome_1"/>
      <ServerQuitFromTimeUp timeLimitMs="10000"/>
      <ServerQuitWhenAnyAgentFinishes/>
    </ServerHandlers>
  </ServerSection>

  <AgentSection mode="Survival">
    <Name>Cristina</Name>
    <AgentStart/>
    <AgentHandlers>
      <ObservationFromFullStats/>
      <ContinuousMovementCommands turnSpeedDegs="180"/>
    </AgentHandlers>
  </AgentSection>
</Mission>
```

- **ServerSection**은 월드를 정합니다. 여기서는 평평한 땅을 만들고 10초 뒤에 끝냅니다.
- **AgentSection**은 에이전트를 정합니다. 무엇을 관찰하고(`ObservationFromFullStats`), 어떤 명령으로 움직일지(`ContinuousMovementCommands`) 고릅니다.

`MissionSpec`의 함수로도 바꿀 수 있지만 XML을 직접 쓰면 더 많은 것을 정할 수 있습니다. `tutorial_2.py`가 그렇게 하는 예제입니다. 시간 제한은 30초로 늘어나 있습니다. 이 XML에 블록과 보상을 추가하면 강화학습 환경이 됩니다.
