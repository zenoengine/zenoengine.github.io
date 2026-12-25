---
title: "Gear VR apps don't start in VR with Unity 5.5.0"
description: An app built for Gear VR runs like an ordinary app and never asks you to insert the phone. Upgrading to Unity 5.5.1 fixes it.
date: 2017-02-09 10:40:00 +0900
updated: 2026-12-25
tags: [unity, vr]
ref: unity-gear-vr
original: https://zenoahn.tistory.com/48
---

If you build a Gear VR app with Unity **5.5.0**, it just runs, without asking you to insert the phone into the headset. The screen isn't split for the two eyes either. It's a problem with that version of Unity, and **upgrading to 5.5.1 or later fixes it**.

## If upgrading doesn't help

Check these too when an app doesn't start in VR.

- In **Player Settings > Other Settings**, make sure **Virtual Reality Supported** is on and **Oculus** is in the list.
- Make sure the signature file (osig) for your test phone is in the project's `Assets/Plugins/Android/assets/`. An app that isn't in the store runs in VR only on devices whose signature file is included.

> These are notes from 2017. Gear VR has been discontinued, and support ended in 2020. If you're starting mobile VR now, go with a device that doesn't need a phone, such as Meta Quest, and use OpenXR.
{: .note}
