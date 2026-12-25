---
title: Installing Malmo and running your first mission
description: How to download Malmo 0.21.0 on Windows, install what it needs, launch Minecraft and run an example mission.
date: 2017-07-15 01:30:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: malmo-setup
original: https://zenoahn.tistory.com/64
---

Malmo is a platform for experimenting with AI inside Minecraft. I wrote about what it is in [Building AI in Minecraft](/en/malmo-introduction/). These are the steps to install it on Windows.

> I wrote this in 2017 with version 0.21.0. Malmo is no longer being developed, and some of the programs the install script downloads are gone, so it may not install as described.
{: .note}

## 1. Download

Get the file for your operating system from the [releases page](https://github.com/microsoft/malmo/releases). I downloaded `Malmo-0.21.0-Windows-64bit.zip` and extracted it into my user folder.

## 2. Install the dependencies

Malmo needs Java, Python and a few other programs to run. A script that comes with it installs them. Open PowerShell and enter:

```powershell
Set-ExecutionPolicy -Scope CurrentUser Unrestricted
cd $HOME\Malmo-0.21.0-Windows-64bit\scripts
.\malmo_install.ps1
```

The first line allows downloaded scripts to run. It is safer to tighten it again once the installation is done.

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## 3. Launch Minecraft

Launch it from the `Minecraft` folder inside the Malmo folder. Your computer has to be able to run Minecraft.

```powershell
cd $HOME\Malmo-0.21.0-Windows-64bit\Minecraft
.\launchClient.bat
```

The first launch takes a long time because it builds the mod. When the main menu appears, it is ready.

- **Don't create a game. Just wait at the main menu.** Malmo creates the world when a mission starts.
- The examples connect on port 10000. Make sure no other program is using it.

## 4. Run an agent

There is an example folder for each language, with files you can run right away.

| Folder | Language |
| --- | --- |
| `Python_Examples` | Python |
| `Cpp_Examples` | C++ |
| `CSharp_Examples` | C# |
| `Java_Examples` | Java |

Leave Minecraft open and run `run_mission.exe` from `Cpp_Examples` in a new window. The game starts, and you can see the player spinning in place.

To move the agent yourself, continue with the [Malmo tutorial](/en/malmo-tutorial/).
