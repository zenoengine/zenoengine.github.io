---
title: "Malmo tutorial: moving the agent"
description: "Run a mission with Malmo's Python examples and make the agent walk and jump. Also covers the movement commands and the structure of the mission XML."
date: 2017-07-15 01:30:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: malmo-tutorial
original: https://zenoahn.tistory.com/65
---

These are my notes on the first part of the tutorial that comes with Malmo. For installation, see [Installing Malmo](/en/malmo-setup/).

> This is based on Malmo 0.21.0 from 2017. The Python examples in this version run on Python 2.7.
{: .note}

## 1. Getting ready

Launch Minecraft from the Malmo folder.

```bash
cd Minecraft
./launchClient.sh      # launchClient.bat on Windows
```

Once the main menu appears, it's fine if the command window still says `Building 95%`. Open a new command window and go to the `Python_Examples` folder.

## 2. Standing still

`tutorial_1.py` is a bare skeleton of a mission. The agent just stands in a field.

```text
> python tutorial_1.py
DEBUG: Sending MissionInit to 127.0.0.1 : 10000
DEBUG: Looking for client, received reply from 127.0.0.1: MalmoOK
Waiting for the mission to start .....
Mission running ..............................................................
Mission ended
```

The time left is shown on the left side of the Minecraft window. The default is 10 seconds. If you don't want to wait for it to end, stop it with `Ctrl+C`.

## 3. Moving

You move the agent by sending commands while the mission is running. Add these just before the loop that waits for the mission to end.

```python
agent_host.sendCommand("turn -0.5")
agent_host.sendCommand("move 1")
agent_host.sendCommand("jump 1")
```

Run it again, and the agent runs around jumping while it turns left.

These are the commands available with the default settings. Once sent, a command stays in effect until you send a different value.

| Command | Value | What it does |
| --- | --- | --- |
| `move` | -1 to 1 | 1 is forward at full speed, -0.5 is backward at half speed |
| `strafe` | -1 to 1 | Sidestep: -1 is left, 1 is right |
| `turn` | -1 to 1 | Turn: -1 is left, 1 is right |
| `pitch` | -1 to 1 | Tilt the head: -1 is up, 1 is down |
| `jump` | 1, 0 | Start or stop jumping |
| `crouch` | 1, 0 | Start or stop crouching |
| `attack` | 1, 0 | Start or stop attacking |
| `use` | 1, 0 | Start or stop using an item |

What happens if you change the movement commands to this?

```python
agent_host.sendCommand("pitch 1")
time.sleep(1)
agent_host.sendCommand("attack 1")
```

The agent looks down for one second, then digs down into the ground under its feet.

### Handy things to know

- `F5` changes the camera so you can see the agent.
- `F3` shows the position and direction as numbers.
- A day in Minecraft lasts 20 minutes, and nearly half of it is night. When it gets dark, enter `/time set 1000` in the Minecraft window to go back to morning.

## 4. Mission XML

A mission is defined in XML. `tutorial_1.py` creates a default mission and uses that.

```python
my_mission = MalmoPython.MissionSpec()
print(my_mission.getAsXML(True))
```

The XML it prints has two parts.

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

- **ServerSection** defines the world. Here it creates flat ground and ends the mission after 10 seconds.
- **AgentSection** defines the agent. You choose what it observes (`ObservationFromFullStats`) and which commands move it (`ContinuousMovementCommands`).

You can also change these with the functions of `MissionSpec`, but writing the XML yourself lets you control more. `tutorial_2.py` is an example of that. Its time limit is longer, at 30 seconds. Add blocks and rewards to this XML, and you have a reinforcement learning environment.
