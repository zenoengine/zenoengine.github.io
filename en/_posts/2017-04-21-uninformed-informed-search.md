---
title: Uninformed and informed search
description: "BFS, DFS, Dijkstra, greedy best-first search and A*, compared by completeness and optimality."
date: 2017-04-21 03:17:00 +0900
updated: 2026-12-25
tags: [algorithm, ai]
ref: uninformed-informed-search
original: https://zenoahn.tistory.com/58
---

Search algorithms fall into two broad groups. What separates them is whether they use a heuristic, that is, information about which way the goal lies.

- **Uninformed search**: BFS, DFS, Dijkstra, brute force
- **Informed search**: greedy best-first search, A*, hill climbing

## Completeness and optimality

- **Complete**: if a solution exists, the algorithm always finds it.
- **Optimal**: the solution it finds is the best one.

| Algorithm | Complete | Optimal |
| --- | --- | --- |
| BFS | Yes | Yes, if all edges cost the same |
| DFS | No, if the depth is infinite | No |
| Dijkstra | Yes | Yes, if there are no negative costs |
| Greedy best-first | No, if visited nodes aren't recorded | No |
| A* | Yes | Yes, if the heuristic never exceeds the real cost |

This assumes that each state leads to a finite number of others, and for Dijkstra and A*, that every cost is above some fixed positive amount.

## BFS and DFS

{% include fig/bfs-dfs.svg %}

### BFS (breadth-first search)

BFS checks everything on the nearest level before moving on to the next. So the first solution it finds is the shallowest one. It is implemented with a queue. It uses a lot of memory because it has to remember a whole level.

### DFS (depth-first search)

DFS goes all the way down in one direction and then comes back. It is implemented with a stack or recursion. It only has to remember the current path, so it uses little memory, and it can be fast if there are many solutions deep down.

Here is why it isn't complete. Say the solution is just to the right of the root, but the search goes down the left side first. If the left branch never ends, DFS never comes back. You can avoid this by limiting the depth and raising the limit little by little (iterative deepening).

## Brute force

Brute force checks every possible case. For example, to find a string of length m inside a string of length n, comparing at every position takes `O(nm)`.

## Dijkstra

Dijkstra's algorithm finds the shortest paths from one point to every other point (SSSP, single-source shortest path). Edge costs must not be negative.

```text
set the cost of the start to 0 and all others to infinity
put the start in a priority queue

until the queue is empty:
    take out the node with the lowest cost
    if it is already final, skip it; otherwise mark it final
    if this lowers the cost to a neighbor, update it and add it to the queue
```

With negative costs, a cheaper path to a node that is already final can turn up later, so the answer comes out wrong.

## Heuristics

A heuristic is an estimate based on experience or knowledge. In pathfinding, the typical one is the straight-line distance from the current position to the goal. The actual road will be longer, but the estimate tells you which way is closer to the goal.

An evaluation function `f(n)` decides which node to look at first.

| Algorithm | f(n) |
| --- | --- |
| Dijkstra | `g(n)`: the actual cost so far |
| Greedy best-first | `h(n)`: the estimated cost left to the goal |
| A* | `g(n) + h(n)` |

### Greedy best-first search

It looks only at the heuristic and goes wherever seems closest to the goal. It is fast, but it ignores the distance covered so far, so the path it finds isn't guaranteed to be the shortest. If you don't record visited nodes, it can also get stuck going back and forth between the same places.

### A*

A* adds the cost so far and the estimated cost left. If `h(n)` is never larger than the actual remaining cost (admissible), it always finds the shortest path. A straight line can't be longer than the actual distance, so it meets this condition.

If `h(n)` is always 0, A* is identical to Dijkstra. The closer `h(n)` gets to the actual cost, the fewer nodes it checks and the faster it runs. That is why A* is so common for pathfinding in games.
