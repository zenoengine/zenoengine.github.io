---
title: VirtualBox 리눅스에 SSH로 접속하기
description: NAT로 연결된 VirtualBox 게스트에 포트 포워딩을 걸어 호스트에서 SSH로 접속하는 방법.
date: 2016-12-01 03:48:00 +0900
updated: 2026-12-25
tags: [virtual-machine, linux, network]
ref: virtualbox-ssh
original: https://zenoahn.tistory.com/24
---

VirtualBox로 리눅스를 설치하면 기본 네트워크는 NAT입니다. 게스트에서 바깥으로는 나갈 수 있지만, 호스트에서 게스트로는 바로 들어갈 수 없습니다. 포트 포워딩을 하나 걸어 주면 됩니다. 호스트는 Windows, 게스트는 CentOS였습니다.

## 1. 게스트에서 SSH 서버와 주소 확인

```bash
sudo systemctl enable --now sshd
ip addr | grep inet
```

VirtualBox의 NAT에서는 보통 `10.0.2.15/24`가 나옵니다. Ubuntu라면 먼저 `sudo apt install openssh-server`로 서버를 설치합니다.

## 2. 포트 포워딩 추가

가상 머신의 **설정 > 네트워크 > 어댑터 1 > 고급 > 포트 포워딩**에서 규칙을 추가합니다.

| 이름 | 프로토콜 | 호스트 IP | 호스트 포트 | 게스트 IP | 게스트 포트 |
| --- | --- | --- | --- | --- | --- |
| SSH | TCP | 127.0.0.1 | 2222 | 10.0.2.15 | 22 |

- 호스트 IP를 `127.0.0.1`로 두면 내 컴퓨터에서만 접속할 수 있습니다. 비워 두면 같은 네트워크의 다른 컴퓨터에서도 접속할 수 있습니다.
- 호스트 포트는 쓰고 있지 않은 번호면 됩니다.
- 게스트 IP에는 뒤의 `/24`를 붙이지 않습니다. 비워 둬도 됩니다.

명령으로도 추가할 수 있습니다. 가상 머신이 켜져 있으면 `controlvm`, 꺼져 있으면 `modifyvm`을 씁니다.

```bash
VBoxManage controlvm "centos7" natpf1 "ssh,tcp,127.0.0.1,2222,,22"
VBoxManage modifyvm "centos7" --natpf1 "ssh,tcp,127.0.0.1,2222,,22"
```

## 3. 접속

```bash
ssh -p 2222 zeno@127.0.0.1
```

Windows 10부터는 `ssh`가 기본으로 들어 있어 PuTTY 없이도 됩니다. 자주 접속한다면 `~/.ssh/config`에 적어 두고 `ssh centos7`로 줄여 쓸 수 있습니다.

```text
Host centos7
    HostName 127.0.0.1
    Port 2222
    User zeno
```

## 접속이 안 될 때

| 증상 | 확인할 것 |
| --- | --- |
| 연결되자마자 끊긴다 | 게스트의 SSH 서버가 꺼져 있는 경우가 많습니다. `systemctl status sshd` |
| `Connection refused` | 포트 포워딩 규칙의 호스트 IP와 포트 |
| 응답이 없다 | 게스트 방화벽. `sudo firewall-cmd --add-service=ssh --permanent` 후 `--reload` |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | 같은 포트로 다른 가상 머신에 접속한 경우입니다. `ssh-keygen -R "[127.0.0.1]:2222"` |
