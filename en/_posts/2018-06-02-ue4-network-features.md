---
title: "Unreal networking basics: variable replication and RPCs"
description: Two ways Unreal Engine keeps clients in sync with the server, how variable replication and RPCs differ, and when to use which.
date: 2018-06-02 22:26:00 +0900
updated: 2026-12-25
tags: [unreal-engine, network]
ref: ue4-network-features
original: https://zenoahn.tistory.com/90
---

Unreal Engine comes with examples that show its networking features. Download the **Content Examples** project and open the `Network_Features` map to see them. I went through these examples and wrote down the key points.

## Actors and the server

An actor is anything you can place in a level. It's similar to a game object in Unity. The pawn a player controls, a static mesh that never moves and the game mode that manages the rules are all actors. Unreal synchronizes the network **per actor**.

Unreal follows the principle that **the server is right**. The real values for health, score and position are on the server, and clients hold copies. Copying values from the server to the clients is called replication.

To synchronize an actor, first turn on **Replicates**. In C++, set `bReplicates = true;` in the constructor.

## 1. Variable replication

{% include fig/ue-replication.svg %}

### Replicated

If you set a variable's **Replication** to `Replicated`, the value on the clients changes whenever it changes on the server. It doesn't work the other way: a value changed on a client is not sent to the server.

### RepNotify

Sometimes you want to do something when a value changes, like a splash of blood when health goes down. Set it to `RepNotify`, and you get a function (`OnRep_VariableName`) that is called when the value changes.

The examples include a traffic light made this way. The server changes a single variable that holds the color, and `OnRep` is called on each client to change the color of the material.

In C++ it looks like this.

```cpp
// header
UPROPERTY(ReplicatedUsing = OnRep_Health)
float Health = 100.f;

UFUNCTION()
void OnRep_Health();
```

```cpp
// implementation
#include "Net/UnrealNetwork.h"

void AMyCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutProps) const
{
    Super::GetLifetimeReplicatedProps(OutProps);
    DOREPLIFETIME(AMyCharacter, Health);
}

void AMyCharacter::OnRep_Health()
{
    // blood effect, health bar update
}
```

> A RepNotify function in Blueprint is called on the server too, but a C++ `OnRep` function is called **only on clients**. If the server needs it as well, call it yourself where you change the value.
{: .warning}

## 2. RPC

An RPC (Remote Procedure Call) **runs a function on another computer**. There are three kinds, depending on the direction.

{% include fig/ue-rpc.svg %}

| Kind | Who calls it | Where it runs | Example |
| --- | --- | --- | --- |
| **Server** | The client that owns the actor | The server | A request: "I want to open the door" |
| **Client** | The server | The client that owns the actor | A notification only I can see |
| **NetMulticast** | The server | The server and all clients | An explosion effect |

If a client calls a `NetMulticast` function, it runs only on that client's computer. To make it visible to others, the client has to ask the server with a `Server` RPC, and the server has to call the `NetMulticast`.

You can call a `Server` RPC only on an actor you own, usually your own pawn or player controller. If you call it directly on a door placed in the level, it's ignored.

### Reliability

| Option | Behavior | Good for |
| --- | --- | --- |
| Reliable | Always arrives, and in order | Picking up items, using skills |
| Unreliable | May be dropped when the network is busy | Footsteps, small effects |

If you call a `Reliable` RPC every frame, unsent calls pile up and the connection may be closed. Use it only where you really need it.

### Example: a floor button

In this example, a button on the floor changes color and position when you step on it and goes back when you step off. In Blueprint, you build it like this.

1. Right-click an empty area, create an event with **Add Custom Event**, and change **Replicates** to `Multicast`.
2. After the event, connect the actions that change the button's color and position.
3. When the player leaves the trigger, call this event **on the server**. Use the `Switch Has Authority` node to check that you're on the server.

The actions from step 2 then run on the server and on every client.

In C++, declare it like this.

```cpp
UFUNCTION(NetMulticast, Unreliable)
void MulticastButtonReleased();
```

## Which one to use

The floor button example has one problem. A player who joins **after** the button was pressed never received the event, so to them the button looks unpressed.

- For **state**, use variable replication. Players who join late, or who come closer from far away, still get the current value. Whether a door is open and how much health someone has belong here.
- For **one-off events**, use an RPC. An explosion effect that is fine to miss belongs here.

So for the floor button too, it's more accurate to make a `bPressed` variable with `RepNotify`.

The [official documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine) explains in detail how to skip distant actors and how to order actors by priority. For how the data moves around inside, see [Inside Unreal networking](/en/ue-network-internals/).
