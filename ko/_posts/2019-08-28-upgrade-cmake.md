---
title: Ubuntu에서 CMake를 최신 버전으로 올리기
description: 우분투 18.04의 CMake 3.10보다 새 버전이 필요할 때. pip, Kitware 저장소, 소스 빌드 세 가지 방법과 주의할 점.
date: 2019-08-28 21:21:00 +0900
updated: 2026-12-25
tags: [linux, dev-tools]
ref: upgrade-cmake
original: https://zenoahn.tistory.com/108
---

Ubuntu 18.04의 기본 CMake는 3.10입니다. 이보다 높은 버전을 요구하는 프로젝트를 빌드하려면 직접 올려야 합니다. 저는 소스를 받아 빌드했는데, 특별한 이유가 없다면 앞의 두 방법이 더 쉽습니다.

## 방법 1. pip

프로젝트 하나에서만 필요하다면 가장 간단합니다. 가상 환경 안에만 설치되어 시스템을 건드리지 않습니다.

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install cmake
cmake --version
```

## 방법 2. Kitware 저장소

CMake를 만드는 Kitware가 우분투용 apt 저장소를 운영합니다. [apt.kitware.com](https://apt.kitware.com/)의 안내대로 저장소를 추가하면 `sudo apt install cmake`로 최신 버전이 설치되고, 업데이트도 apt가 해 줍니다. 저장소는 지원 기간이 남은 우분투 버전에만 제공됩니다.

## 방법 3. 소스 빌드

[cmake.org](https://cmake.org/download/)에서 원하는 버전의 소스(`cmake-x.y.z.tar.gz`)를 받습니다.

```bash
sudo apt install build-essential libssl-dev
tar xf cmake-x.y.z.tar.gz
cd cmake-x.y.z
./bootstrap --parallel=$(nproc)
make -j$(nproc)
sudo make install
```

`libssl-dev`가 없으면 bootstrap 단계에서 OpenSSL을 찾지 못해 멈춥니다. 설치 위치는 `/usr/local/bin/cmake`이고, apt로 설치한 `/usr/bin/cmake`보다 먼저 실행됩니다.

```bash
hash -r
cmake --version
```

셸은 명령의 위치를 기억해 둡니다. 설치했는데도 예전 버전이 나오거나 `No such file or directory`가 나오면 `hash -r`로 기억을 지우거나 터미널을 새로 엽니다.

> 저는 기존 CMake를 `sudo apt remove --purge --auto-remove cmake`로 먼저 지웠는데, 꼭 지울 필요는 없습니다. ROS처럼 cmake 패키지에 의존하는 프로그램이 있으면 함께 지워질 수 있으니, 지운다면 apt가 보여 주는 삭제 목록을 확인하세요.
{: .warning}
