---
title: Connecting to the network after a minimal CentOS install
description: Three ways to bring up the network when a fresh minimal install has no internet, using nmcli, nmtui or the config file.
date: 2016-12-01 04:06:00 +0900
updated: 2026-12-25
tags: [virtual-machine, linux, network]
ref: centos-minimal-network
original: https://zenoahn.tistory.com/28
---

A minimal CentOS install starts with the network turned off. You can't even download packages in that state, so the network comes first. The interface name differs from machine to machine. In VirtualBox it is `enp0s3`.

```bash
nmcli device status
```

You only need one of the three methods below.

## Method 1. nmcli

This is the simplest. Set the connection to come up automatically at boot, then connect right away.

```bash
nmcli connection modify enp0s3 connection.autoconnect yes
nmcli connection up enp0s3
```

## Method 2. nmtui

If you prefer to pick from menus on screen, run `nmtui`.

1. In **Edit a connection**, choose `enp0s3`.
2. Move the cursor to **Automatically connect** and press `Space` to turn it on.
3. Leave with **OK**, then connect from **Activate a connection**.

## Method 3. Config file

Up to CentOS 7, you can also edit the config file directly.

```bash
vi /etc/sysconfig/network-scripts/ifcfg-enp0s3
```

Change the value of `ONBOOT` to `yes`. Don't put spaces around the equals sign.

```ini
ONBOOT=yes
```

```bash
systemctl restart network
```

From CentOS 8 the `network` service is not there by default, and from 9 the settings are stored in a different file format (under `/etc/NetworkManager/system-connections/`). On newer versions, method 1 or 2 is the safer choice.

## Check the connection

```bash
ip -4 addr show enp0s3
ping -c 3 8.8.8.8
ping -c 3 google.com
```

If `8.8.8.8` works but `google.com` doesn't, the connection is fine and the problem is your DNS settings.

> If you turn on the Ethernet switch under **Network & Host Name** in the installer, you can skip all of this.
{: .note}
