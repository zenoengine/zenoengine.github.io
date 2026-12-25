---
title: CentOS 7에 VirtualBox 게스트 확장 설치하기
description: 호스트와 게스트 사이의 복사·붙여넣기를 위해 게스트 확장을 설치하는 순서와, 커널 모듈 빌드가 실패할 때 볼 것.
date: 2016-12-01 04:04:00 +0900
updated: 2026-12-25
tags: [virtual-machine, linux]
ref: virtualbox-guest-additions
original: https://zenoahn.tistory.com/27
---

VirtualBox에 게스트 운영체제를 갓 설치하면 불편한 점이 몇 가지 있습니다. 호스트와 게스트 사이에 복사·붙여넣기가 안 되고, 창 크기를 바꿔도 화면 해상도가 따라오지 않습니다. 게스트 확장(Guest Additions)을 설치하면 해결됩니다. CentOS 7을 기준으로 적었습니다.

> 클립보드 공유는 GUI 환경에서만 됩니다. 명령줄만 쓴다면 [SSH로 접속](/virtualbox-ssh/)하는 편이 더 편합니다.
{: .note}

## 1. 빌드 도구 설치

게스트 확장은 설치하면서 커널 모듈을 빌드하기 때문에 컴파일러와 커널 헤더가 필요합니다. 커널을 먼저 최신으로 올리고 재부팅해야 실행 중인 커널과 헤더의 버전이 맞습니다.

```bash
sudo yum update -y
sudo reboot
```

```bash
sudo yum groupinstall -y "Development Tools"
sudo yum install -y "kernel-devel-$(uname -r)" elfutils-libelf-devel
```

## 2. 게스트 확장 설치

VirtualBox 창의 메뉴에서 **장치 > 게스트 확장 CD 이미지 삽입**을 누릅니다. GUI 환경에서는 CD가 자동으로 열리지만, 그렇지 않다면 CD를 폴더에 연결(마운트)해야 합니다. `-r`은 읽기 전용으로 연결한다는 뜻입니다.

```bash
sudo mount -r /dev/cdrom /media
sudo sh /media/VBoxLinuxAdditions.run
sudo reboot
```

재부팅한 뒤 모듈이 올라왔는지 확인합니다. `vboxguest`가 보이면 됩니다.

```bash
lsmod | grep vbox
```

## 3. 클립보드 공유 켜기

가상 머신의 **설정 > 일반 > 고급 > 클립보드 공유**를 **양방향**으로 바꾸면 복사·붙여넣기가 됩니다.

공유 폴더도 쓴다면, 사용자를 `vboxsf` 그룹에 넣어야 `/media/sf_폴더이름`을 열 수 있습니다. 그룹은 다시 로그인하면 적용됩니다.

```bash
sudo usermod -aG vboxsf $USER
```

## 빌드가 실패한다면

- `kernel headers not found`: 실행 중인 커널(`uname -r`)과 설치된 `kernel-devel`(`rpm -q kernel-devel`)의 버전이 다릅니다. 업데이트한 뒤 재부팅했는지 확인합니다.
- 자세한 내용은 `/var/log/vboxadd-setup.log`에 남습니다.
- 커널을 업데이트한 뒤 기능이 사라졌다면 `sudo /sbin/rcvboxadd setup`으로 모듈만 다시 빌드합니다.

> CentOS 7은 2024년 6월에 지원이 끝나 `yum`이 저장소를 찾지 못합니다. 저장소 주소를 바꾸는 방법은 [CentOS에 Vim 플러그인 설치하기](/vim-plugins-on-centos/)에 적어 두었습니다. Rocky Linux나 AlmaLinux에서는 `yum` 대신 `dnf`를 쓰면 되고 순서는 같습니다.
{: .note}
