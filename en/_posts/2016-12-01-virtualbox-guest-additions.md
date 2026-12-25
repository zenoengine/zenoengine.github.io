---
title: Installing VirtualBox Guest Additions on CentOS 7
description: Steps to install Guest Additions for copy and paste between host and guest, and what to check if the kernel module build fails.
date: 2016-12-01 04:04:00 +0900
updated: 2026-12-25
tags: [virtual-machine, linux]
ref: virtualbox-guest-additions
original: https://zenoahn.tistory.com/27
---

A freshly installed guest OS in VirtualBox has a few annoyances. You can't copy and paste between the host and the guest, and the screen resolution doesn't follow when you resize the window. Installing Guest Additions fixes both. These steps are for CentOS 7.

> Clipboard sharing only works in a GUI environment. If you only use the command line, [connecting over SSH](/en/virtualbox-ssh/) is more convenient.
{: .note}

## 1. Install the build tools

Guest Additions builds a kernel module during installation, so it needs a compiler and the kernel headers. Update the kernel and reboot first so that the headers match the running kernel.

```bash
sudo yum update -y
sudo reboot
```

```bash
sudo yum groupinstall -y "Development Tools"
sudo yum install -y "kernel-devel-$(uname -r)" elfutils-libelf-devel
```

## 2. Install Guest Additions

In the VirtualBox window menu, click **Devices > Insert Guest Additions CD image**. In a GUI environment the CD opens automatically. Otherwise you have to mount it to a folder. The `-r` option mounts it read-only.

```bash
sudo mount -r /dev/cdrom /media
sudo sh /media/VBoxLinuxAdditions.run
sudo reboot
```

After rebooting, check that the modules are loaded. You should see `vboxguest`.

```bash
lsmod | grep vbox
```

## 3. Turn on clipboard sharing

For the virtual machine, change **Settings > General > Advanced > Shared Clipboard** to **Bidirectional**, and copy and paste will work.

If you also use shared folders, you have to add your user to the `vboxsf` group before you can open `/media/sf_foldername`. The group change takes effect the next time you log in.

```bash
sudo usermod -aG vboxsf $USER
```

## If the build fails

- `kernel headers not found`: the running kernel (`uname -r`) and the installed `kernel-devel` (`rpm -q kernel-devel`) are different versions. Check that you rebooted after updating.
- The details are logged in `/var/log/vboxadd-setup.log`.
- If the features stopped working after a kernel update, rebuild just the modules with `sudo /sbin/rcvboxadd setup`.

> CentOS 7 reached end of life in June 2024, so `yum` can't find its repositories. I explained how to change the repository addresses in [Installing Vim plugins on CentOS](/en/vim-plugins-on-centos/). On Rocky Linux or AlmaLinux, use `dnf` instead of `yum`. The steps are the same.
{: .note}
