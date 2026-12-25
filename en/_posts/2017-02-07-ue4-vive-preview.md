---
title: Showing both eyes on the monitor in VR Preview with a Vive
description: A setting for Unreal Engine 4 that shows both eyes on the monitor instead of one when you run VR Preview with an HTC Vive.
date: 2017-02-07 19:04:00 +0900
updated: 2026-12-25
tags: [unreal-engine, vr]
ref: ue4-vive-preview
original: https://zenoahn.tistory.com/47
---

When you run VR Preview with an HTC Vive in Unreal Engine 4.14.3, the monitor shows the view of only one eye. To see both eyes (stereo), you have to change the mirror mode.

## Edit the config file

Open `Saved/Config/Windows/Engine.ini` in the project folder, add this, and restart the editor.

```ini
[SteamVR.Settings]
WindowMirrorMode=2
```

I did it this way because changing it with a console command only gave me a black screen.

Settings in the `Saved` folder apply only to your computer. To apply them to the whole team, put the same lines in `Config/DefaultEngine.ini`.

> This only works with the SteamVR plugin from the Unreal Engine 4 days. Unreal Engine 5 uses OpenXR, so this setting has no effect.
{: .note}
