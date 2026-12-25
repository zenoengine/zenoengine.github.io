---
title: CentOS 최소 설치 후 네트워크 연결하기
description: 최소 설치 직후 인터넷이 안 될 때 nmcli, nmtui, 설정 파일로 네트워크를 켜는 세 가지 방법.
date: 2016-12-01 04:06:00 +0900
updated: 2026-12-25
tags: [virtual-machine, linux, network]
ref: centos-minimal-network
original: https://zenoahn.tistory.com/28
---

CentOS를 최소 설치(minimal)하면 네트워크가 꺼진 채로 시작합니다. 이 상태에서는 패키지도 받을 수 없으니 네트워크부터 켜야 합니다. 인터페이스 이름은 컴퓨터마다 다르고, VirtualBox에서는 `enp0s3`입니다.

```bash
nmcli device status
```

아래 세 가지 중 하나만 하면 됩니다.

## 방법 1. nmcli

가장 간단합니다. 부팅할 때 자동으로 연결되도록 바꾸고, 바로 연결합니다.

```bash
nmcli connection modify enp0s3 connection.autoconnect yes
nmcli connection up enp0s3
```

## 방법 2. nmtui

화면을 보며 고르고 싶다면 `nmtui`를 실행합니다.

1. **Edit a connection**에서 `enp0s3`을 고릅니다.
2. **Automatically connect**에 커서를 두고 `Space`를 눌러 켭니다.
3. **OK**로 나와 **Activate a connection**에서 연결합니다.

## 방법 3. 설정 파일

CentOS 7까지는 설정 파일을 직접 고칠 수도 있습니다.

```bash
vi /etc/sysconfig/network-scripts/ifcfg-enp0s3
```

`ONBOOT` 값을 `yes`로 바꿉니다. 등호 앞뒤에 빈칸을 넣으면 안 됩니다.

```ini
ONBOOT=yes
```

```bash
systemctl restart network
```

CentOS 8부터는 `network` 서비스가 기본으로 없고, 9부터는 설정을 다른 형식의 파일(`/etc/NetworkManager/system-connections/`)에 저장합니다. 새 버전에서는 방법 1이나 2를 쓰는 편이 안전합니다.

## 확인

```bash
ip -4 addr show enp0s3
ping -c 3 8.8.8.8
ping -c 3 google.com
```

`8.8.8.8`은 되는데 `google.com`이 안 되면 연결이 아니라 DNS 설정 문제입니다.

> 설치 화면의 **네트워크 및 호스트 이름**에서 이더넷 스위치를 켜 두면 이 과정이 필요 없습니다.
{: .note}
