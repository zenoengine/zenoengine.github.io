---
title: Upgrading CMake to the latest version on Ubuntu
description: For when you need something newer than CMake 3.10 on Ubuntu 18.04. Three ways (pip, the Kitware repository, a source build) and what to watch for.
date: 2019-08-28 21:21:00 +0900
updated: 2026-12-25
tags: [linux, dev-tools]
ref: upgrade-cmake
original: https://zenoahn.tistory.com/108
---

Ubuntu 18.04 ships with CMake 3.10. To build a project that requires a newer version, you have to upgrade it yourself. I built it from source, but unless you have a reason to do that, the first two methods are easier.

## Method 1. pip

This is the simplest option if only one project needs it. CMake is installed only inside the virtual environment, so your system stays untouched.

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install cmake
cmake --version
```

## Method 2. The Kitware repository

Kitware, the company behind CMake, runs an apt repository for Ubuntu. Add it by following the instructions at [apt.kitware.com](https://apt.kitware.com/), and `sudo apt install cmake` will install the latest version. apt handles updates from then on. The repository only covers Ubuntu releases that are still supported.

## Method 3. Build from source

Download the source for the version you want (`cmake-x.y.z.tar.gz`) from [cmake.org](https://cmake.org/download/).

```bash
sudo apt install build-essential libssl-dev
tar xf cmake-x.y.z.tar.gz
cd cmake-x.y.z
./bootstrap --parallel=$(nproc)
make -j$(nproc)
sudo make install
```

Without `libssl-dev`, the bootstrap step stops because it can't find OpenSSL. CMake is installed to `/usr/local/bin/cmake`, which takes precedence over the `/usr/bin/cmake` installed by apt.

```bash
hash -r
cmake --version
```

The shell remembers where commands are located. If you still get the old version after installing, or see `No such file or directory`, clear that cache with `hash -r` or open a new terminal.

> I removed the existing CMake first with `sudo apt remove --purge --auto-remove cmake`, but you don't have to. Software that depends on the cmake package, such as ROS, can be removed along with it. If you do remove it, check the list of packages apt is about to delete.
{: .warning}
