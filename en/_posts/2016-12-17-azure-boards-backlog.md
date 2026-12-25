---
title: Managing your to-do list with an Azure DevOps backlog
description: The basics of the Azure Boards backlog. Collect your work items, set priorities, and plan them into a sprint.
date: 2016-12-17 16:32:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: azure-boards-backlog
original: https://zenoahn.tistory.com/31
---

> When I wrote this in 2016, the service was called Visual Studio Team Services. It was renamed **Azure DevOps** in 2018, and the backlog now lives in **Azure Boards**. I have updated the menu names to match.
{: .note}

Azure DevOps bundles code hosting, work tracking, builds and other tools into one service. These are the main advantages as I see them.

- Free for up to 5 users
- Unlimited private Git repositories
- Integrates with Visual Studio and Azure
- Agile tools (backlogs, sprints, boards) are included in the free plan

It's a good choice for a startup or student team with five or fewer developers. If you have never used it, you can start at [Azure DevOps](https://azure.microsoft.com/en-us/products/devops/).

## What is a backlog?

A product backlog is a prioritized list of what the team is going to build. Keeping scattered to-dos in one place has a few benefits.

- You can see at a glance what to work on first.
- Every item keeps its discussion and change history.
- You can link items to code and commits, then look up later why something was changed.

## How to use it

### 1. Add items

In **Boards > Backlogs**, click **New Work Item** and fill the list quickly with titles only. The details can wait. If you already have a list in Excel, save it as CSV and import it all at once.

### 2. Set priorities

Drag items up and down. The higher an item is, the sooner it gets done. Revisiting the list and reordering it often helps the team agree on what matters most right now.

### 3. Fill in the details

A list of titles only shows the direction. To start working, you need more than that, so open each item and fill it in. Be as detailed as you can, because the team relies on this to understand the work, estimate how long it will take, and decide how to test it.

| Field | What to write |
| --- | --- |
| Description | What you are building and why. Focus on what the user wants rather than how to implement it |
| Acceptance Criteria | The conditions that must be met for the item to count as "done" |
| Effort | An estimate of the work needed to finish. Often a size relative to other items rather than hours |
| Business Value | How much the item is worth to the business. A higher number means more value, and it is used to compare items |

### 4. Add items to a sprint

Pick the items to do this time and drag them onto a sprint in the list on the right. You can also hold `Ctrl` or `Shift` to select several items and move them together.

## What is a sprint?

A team repeats a cycle of planning, building and looking back over a fixed period. One round of that cycle is a sprint. It runs from the planning meeting to the review, where everyone looks at the result together. The Scrum Guide sets the length at one month or less, and in practice many teams use two weeks.

Reference: [Azure Boards documentation, Create your backlog](https://learn.microsoft.com/en-us/azure/devops/boards/backlogs/create-your-backlog)
