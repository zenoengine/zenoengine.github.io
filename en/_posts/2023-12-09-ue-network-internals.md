---
title: "Inside Unreal networking: NetDriver, Connection, Channel"
description: How a change to an actor becomes a packet and reaches the other side in Unreal Engine, and what NetDriver, NetConnection, Channel and Bunch do.
date: 2023-12-09 13:41:00 +0900
updated: 2026-12-25
tags: [unreal-engine, network]
ref: ue-network-internals
original: https://zenoahn.tistory.com/126
---

These are my notes on how network synchronization works inside Unreal Engine. For how to use replication and RPCs, see [Unreal networking basics](/en/ue4-network-features/).

## The big picture

{% include fig/ue-net-driver.svg %}

| Unit | What it represents | How many |
| --- | --- | --- |
| `UNetDriver` | The whole network | One per world |
| `UNetConnection` | A connection to one remote peer | One per client on the server, just one on a client |
| `UChannel` | A path for one topic | Several per connection |

Communication runs over UDP. It's fast but doesn't guarantee delivery, so the engine handles acknowledgment and retransmission itself.

## NetDriver

This is the center of network processing. You normally use the subclass `UIpNetDriver`.

- It receives packets from the socket and hands them to the right `NetConnection`.
- It creates and manages new connections.
- On the server, it decides which actors to send to whom.

The server's `NetDriver` has one entry in `ClientConnections` for each connected client. A client's `NetDriver` has just one `ServerConnection`.

## NetConnection and PlayerController

When I first worked through this, the relationship between these two confused me. A player controller points to a `UPlayer` through its `Player` member, and `UPlayer` has two subclasses.

- `ULocalPlayer`: a player sitting at this computer
- `UNetConnection`: a player on the other side of the network

So if you follow a player controller on the server, you reach that player's connection. "Send to the client that owns this actor" means going up the chain of owners from the actor to a player controller, and sending through that controller's connection.

## Channel

Channels divide one connection by topic. Each channel sends and receives only the data it's responsible for.

| Channel | Responsibility | How many |
| --- | --- | --- |
| `UControlChannel` | Control messages such as connecting, logging in, changing maps and closing | One per connection |
| `UActorChannel` | Spawning, properties, components and RPCs of one actor | One per synchronized actor |
| `UVoiceChannel` | Voice | One per connection |

Actor channels are created **separately for each connection**. With two clients and one actor, the server has two actor channels. If only one of the clients can see the actor, the channel exists only on that side.

## Packets and bunches

A **packet** is the unit sent and received through the socket at one time. A **bunch** is the unit that channels exchange.

- A packet can contain several bunches, or none at all.
- If a bunch is too big to fit in a packet, it's split into pieces. The pieces are marked as first (partial initial), middle or last (partial final), and the receiver joins them once they have all arrived.
- A bunch also carries information such as which channel it belongs to and whether it must arrive (reliable).

An outgoing bunch is an `FOutBunch` and an incoming one is an `FInBunch`. An actor channel creates an `FOutBunch` in `ReplicateActor`. On the receiving side, `UNetConnection::ReceivedPacket` unpacks the packet and creates an `FInBunch`.

### Ack

Packets are numbered, and the receiver reports which numbers it has received (ack). When a packet is judged lost, what happens depends on what was in it.

- For a reliable bunch, **the same content** is sent again.
- For properties, the old value isn't sent again. The **current value** is sent next time. If health was 80 and is now 70, there is no reason to send 80 again.

## Comparing and sending properties

| Class | Responsibility |
| --- | --- |
| `FObjectReplicator` | Sends and receives the properties and RPCs of one object. An actor channel has one for the actor and one for each component |
| `FRepLayout` | A table of which properties of a class to send and in what order. One is shared per class |
| `FRepState` | Records, for each connection, what has been sent and what has been acknowledged |
| `FReplicationChangelistMgr` | Compares with the old values and builds a list of changed properties. All connections share one per object |
| `UPackageMap` | Pairs objects with numbers (`FNetworkGUID`) and sends object references as numbers. One per connection |

What stands out is that connections share the result of the comparison. Even with 100 clients, checking whether a value has changed takes only one comparison.

Still, with many actors and properties, the cost of comparing adds up. Two things were made to reduce it: the push model, where you mark a value yourself when you change it so the comparison can be skipped, and Iris, the new replication system added in Unreal Engine 5.

## PacketHandler

Packets go through this stage just before they leave through the socket and just after they come in. Processing such as encryption is plugged in as components. `StatelessConnectHandlerComponent`, which handles the handshake at the start of a connection, is also here. It keeps the server from using memory until it has confirmed that the other side's address is real, which blocks attacks that try to bring down the server with fake connections.

## Order in the game loop

By default, data is sent and received on the game thread. The two halves sit at the beginning and end of the world tick.

| Order | Function | What it does |
| --- | --- | --- |
| 1 | `UNetDriver::TickDispatch` | Receives and processes the packets that have arrived |
| 2 | Actor and component ticks | Game logic changes values |
| 3 | `UNetDriver::TickFlush` | Collects the changes and sends them |

The engine applies what it received, runs the game, then sends the results.

### Receiving

1. `TickDispatch` reads packets from the socket.
2. It looks up the `NetConnection` by the sender's address.
3. If it knows the address, it passes the packet to `UNetConnection::ReceivedRawPacket`. If the address is new, it starts the connection handshake.
4. The connection splits the packet into bunches and hands them to their channels.
5. The actor channel updates properties or runs RPCs.

### Sending

1. The server's `TickFlush` picks the actors to send for each connection. It considers distance, priority and update frequency.
2. `UActorChannel::ReplicateActor` puts the changed properties into a bunch.
3. The bunches are packed into packets and sent through the socket.

Clients don't send properties. Anything about the game goes to the server through `Server` RPCs.

## How a client connects

1. When the engine starts, `GEngine` and the `GameInstance` are created, and `UEngine::Browse` opens the map given in the settings.
2. The server creates a `NetDriver`, opens a port and waits.
3. When a client calls `Browse` with the server's address, it starts connecting, and the two sides go through `Hello`, `Login` and `Join` in order over the control channel.
4. Once `Join` is done, the server creates a player controller, and from then on actors are replicated to the client.

To see for yourself what is being sent and how much, type `stat net` in the console or use [Networking Insights](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-insights-in-unreal-engine).
