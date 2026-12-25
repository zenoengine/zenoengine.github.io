---
title: When virtualization (VT) stays disabled on an XPS 15 9550
description: What I tried when VT showed as disabled even though it was on in the BIOS, and what else to check in Windows.
date: 2017-01-23 11:50:00 +0900
updated: 2026-12-25
tags: [virtual-machine, windows]
ref: xps-15-virtualization
original: https://zenoahn.tistory.com/44
---

On my Dell XPS 15 9550, VT (Virtualization Technology) showed as disabled even though I had turned on the virtualization options in the BIOS. Turning everything off, shutting down completely, and then turning it back on fixed it.

## Steps that fixed it

1. Press `F2` during boot to enter the BIOS.
2. Reset the BIOS settings. Keep the storage (SATA) setting at its original value. If it changes, Windows may not boot.
3. Turn off all the options under **Virtualization**.
4. Save and restart, then **shut down the computer completely**.
5. Turn it back on, enter the BIOS, and turn the virtualization options on.

You can confirm that it's enabled with the Intel Processor Identification Utility.

![CPU Technologies tab in Intel Processor Identification Utility, with Intel Virtualization Technology shown as Yes](/images/xps-15-virtualization/intel-utility.webp){: width="900" height="652"}

You can also check without installing anything, under **Task Manager > Performance > CPU**. **Virtualization** at the bottom right should say **Enabled**.

## If it's on in the BIOS but programs can't use it

If Hyper-V has already claimed the virtualization feature, it looks disabled to programs like VirtualBox. Even if you never turned on Hyper-V yourself, WSL 2, Windows Sandbox, and Memory integrity under Core isolation use the same feature.

To check, turn it off from an administrator command prompt and restart.

```bat
bcdedit /set hypervisorlaunchtype off
```

WSL 2 and Docker Desktop don't work in this state. To undo it, set the value to `auto` and restart.

```bat
bcdedit /set hypervisorlaunchtype auto
```
