---
title: Speeding up IntelliSense in Unreal Engine projects
description: Settings to try when IntelliSense is slow for an Unreal project in Visual Studio. Add /Yu to the NMake additional options.
date: 2017-01-18 11:07:00 +0900
updated: 2026-12-25
tags: [unreal-engine, dev-tools]
ref: ue4-intellisense-speed
original: https://zenoahn.tistory.com/43
---

IntelliSense was so slow in my Unreal Engine 4 project that I looked for ways to speed it up.

## Add /Yu to the additional options

1. In Solution Explorer, right-click the game project and open **Properties**.
2. At the top, change the configuration to **All Configurations**.
3. Enter `/Yu` in **NMake > Additional Options**.

![The NMake page of the project properties, with /Yu entered in Additional Options](/images/ue4-intellisense-speed/nmake-properties.webp){: width="900" height="613"}

`/Yu` is the option for using a precompiled header (PCH). From what I read, it makes Visual Studio build a PCH for IntelliSense and reuse it, so it doesn't have to read the engine's large headers from scratch every time you open a file.

The setting is lost when you regenerate the project files, so you have to enter it again each time.

## Other things to check

- **Rely on build results in the Error List.** Set the Error List filter to **Build Only**, and you won't be fooled by the false errors IntelliSense reports because it doesn't understand Unreal's macros.
- **Keep the project folder on an SSD.** IntelliSense creates a large database in the `.vs` folder and reads it constantly.
- **Exclude it from real-time antivirus scanning.** Excluding the source and `Intermediate` folders speeds up builds too.
- **Upgrade Visual Studio.** Since I wrote this in 2017, Visual Studio has gained many features for Unreal Engine. If a new version is still slow, JetBrains Rider is another option to try.
