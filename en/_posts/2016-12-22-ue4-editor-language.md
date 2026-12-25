---
title: Changing the Unreal Editor language
description: How to switch the Unreal Editor to English or another language, and how to keep translated menus but show node names in English.
date: 2016-12-22 13:57:00 +0900
updated: 2026-12-25
tags: [unreal-engine]
ref: ue4-editor-language
original: https://zenoahn.tistory.com/34
---

## Change it from the menu

1. Open **Edit > Editor Preferences**.
2. On the left, under **General**, select **Region & Language**.
3. Change **Editor Language**. In most cases it takes effect right away.

If your editor is stuck in a language you can't read, open it once in English with the `-culture` option below. Then the menus match the names above and you can change the setting.

## Show only node names in English

You may prefer the menus in your own language, but Blueprint nodes are easier to search for, and tutorials easier to follow, when the nodes are in English. The same page has options that separate the two.

- **Use Localized Graph Editor Nodes and Pins**: turn it off to show Blueprint nodes and pins in English.
- **Use Localized Property Names**: turn it off to show property names in the Details panel in English.

## Open it in another language just once

Add `-culture` when you launch the editor to open it in that language without changing the setting. I use it to check how the screen changes with each translation.

```bat
UnrealEditor.exe MyProject.uproject -culture=en
```

In Unreal Engine 4, the executable is named `UE4Editor.exe`.
