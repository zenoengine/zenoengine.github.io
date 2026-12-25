---
title: Opening the Virtual Network Editor in VMware Player
description: VMware Player 5 has no menu for the Virtual Network Editor, but you can open it with a single command.
date: 2015-11-03 21:23:00 +0900
updated: 2026-12-25
tags: [virtual-machine, network]
ref: vmware-player-network
original: https://zenoahn.tistory.com/9
---

VMware Player 5 has no menu item for the Virtual Network Editor. The editor itself is installed, though, so you can open it with a command.

Run `cmd` **as administrator**, then enter the following from the folder where Player is installed.

```bat
cd "C:\Program Files (x86)\VMware\VMware Player"
rundll32.exe vmnetui.dll VMNetUI_ShowStandalone
```

`VMNetUI_ShowStandalone` is case-sensitive, so type it exactly as shown. I found this method in the VMware community.

## What you can do in the editor

| Network | What you can change |
| --- | --- |
| VMnet0 (bridged) | Which network adapter it connects to. If you have both wired and wireless and it picks the wrong one, the guest has no internet |
| VMnet1 (host-only) | The address range of the network used only between the host and guests |
| VMnet8 (NAT) | The address range and port forwarding of the NAT network |

> VMware Player was discontinued in 2024, and the higher-end Workstation Pro became free instead. Pro has an **Edit > Virtual Network Editor** menu, so if you're installing today, Pro is the better choice.
{: .note}
