---
title: Connecting to a Linux guest in VirtualBox over SSH
description: How to set up port forwarding for a VirtualBox guest on NAT so you can connect to it from the host over SSH.
date: 2016-12-01 03:48:00 +0900
updated: 2026-12-25
tags: [virtual-machine, linux, network]
ref: virtualbox-ssh
original: https://zenoahn.tistory.com/24
---

When you install Linux in VirtualBox, the network defaults to NAT. The guest can reach the outside, but the host can't reach the guest directly. One port forwarding rule solves this. My host was Windows and the guest was CentOS.

## 1. Check the SSH server and address on the guest

```bash
sudo systemctl enable --now sshd
ip addr | grep inet
```

With VirtualBox NAT you usually get `10.0.2.15/24`. On Ubuntu, install the server first with `sudo apt install openssh-server`.

## 2. Add a port forwarding rule

Add a rule under the virtual machine's **Settings > Network > Adapter 1 > Advanced > Port Forwarding**.

| Name | Protocol | Host IP | Host Port | Guest IP | Guest Port |
| --- | --- | --- | --- | --- | --- |
| SSH | TCP | 127.0.0.1 | 2222 | 10.0.2.15 | 22 |

- With the host IP set to `127.0.0.1`, only your own computer can connect. If you leave it blank, other computers on the same network can connect too.
- The host port can be any number that isn't in use.
- Leave off the `/24` in the guest IP. You can also leave the field blank.

You can add the rule from the command line as well. Use `controlvm` if the virtual machine is running and `modifyvm` if it is off.

```bash
VBoxManage controlvm "centos7" natpf1 "ssh,tcp,127.0.0.1,2222,,22"
VBoxManage modifyvm "centos7" --natpf1 "ssh,tcp,127.0.0.1,2222,,22"
```

## 3. Connect

```bash
ssh -p 2222 zeno@127.0.0.1
```

Windows 10 and later include `ssh`, so you don't need PuTTY. If you connect often, add the following to `~/.ssh/config` and shorten the command to `ssh centos7`.

```text
Host centos7
    HostName 127.0.0.1
    Port 2222
    User zeno
```

## If you can't connect

| Symptom | What to check |
| --- | --- |
| Disconnects right after connecting | The SSH server on the guest is often not running. `systemctl status sshd` |
| `Connection refused` | The host IP and port in the port forwarding rule |
| No response | The guest firewall. Run `sudo firewall-cmd --add-service=ssh --permanent`, then `--reload` |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | You connected to a different virtual machine through the same port. `ssh-keygen -R "[127.0.0.1]:2222"` |
