---
title: No network adapter after reinstalling Windows on an XPS 15 9550
description: How to copy over and install the wireless driver when Wi-Fi stops working after a clean Windows install on an XPS 15 9550.
date: 2018-06-03 01:14:00 +0900
updated: 2026-12-25
tags: [windows]
ref: xps-9550-wifi-driver
original: https://zenoahn.tistory.com/91
---

After I formatted my XPS 15 9550 and reinstalled Windows, the network adapter wasn't detected. This laptop has no Ethernet port, so without the wireless driver there's no way to download it either. I fixed it by downloading the driver on another computer and copying it over on a USB drive.

## Copy the driver over and install it

1. On another computer, go to the [Dell support site](https://www.dell.com/support/home/en-us) and search with the service tag printed on the bottom of the laptop.
2. Under **Drivers & Downloads**, download the network (wireless) driver. I installed [driver ID 6XDK6](https://www.dell.com/support/home/us/en/19/Drivers/DriversDetails?driverId=6XDK6). There may be a newer version now.
3. Copy it to a USB drive, run it on the laptop, and restart.

If the adapter still isn't detected, install the chipset driver first and try again.

## If you don't have another computer

Connect a smartphone over USB and turn on **USB tethering** to use the phone's internet connection. Most Android phones are recognized right away without a driver. While connected, running **Settings > Windows Update** sometimes finds the wireless driver for you.

> If you put just the network driver on a USB drive before formatting, you can skip all of this.
{: .note}
