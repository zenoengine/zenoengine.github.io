---
title: XPS 15 9550에서 가상화(VT)가 켜지지 않을 때
description: BIOS에서 켰는데도 가상화 기술이 꺼진 것으로 나올 때 시도한 순서와, Windows에서 함께 확인할 것.
date: 2017-01-23 11:50:00 +0900
updated: 2026-12-25
tags: [virtual-machine, windows]
ref: xps-15-virtualization
original: https://zenoahn.tistory.com/44
---

Dell XPS 15 9550에서 BIOS의 가상화 옵션을 켰는데도 VT(Virtualization Technology)가 꺼진 것으로 나왔습니다. 한 번 모두 끈 상태로 완전히 종료했다가 다시 켜니 해결됐습니다.

## 해결한 순서

1. 부팅할 때 `F2`를 눌러 BIOS로 들어갑니다.
2. BIOS 설정을 초기화합니다. 저장 장치(SATA) 설정은 원래 값 그대로 둡니다. 바뀌면 Windows가 부팅되지 않을 수 있습니다.
3. **Virtualization** 항목의 옵션을 모두 끕니다.
4. 저장하고 재시작한 다음, 컴퓨터를 **완전히 종료**합니다.
5. 다시 켜서 BIOS로 들어가 가상화 옵션을 켭니다.

Intel Processor Identification Utility로 보면 켜진 것을 확인할 수 있습니다.

![Intel Processor Identification Utility의 CPU Technologies 탭. Intel Virtualization Technology가 Yes로 표시되어 있다](/images/xps-15-virtualization/intel-utility.webp){: width="900" height="652"}

따로 설치하지 않고 **작업 관리자 > 성능 > CPU**에서도 볼 수 있습니다. 오른쪽 아래의 **가상화**가 **사용**이면 됩니다.

## BIOS에서는 켜졌는데 프로그램이 못 쓴다면

Hyper-V가 가상화 기능을 먼저 차지하고 있으면 VirtualBox 같은 프로그램에서는 꺼진 것처럼 보입니다. Hyper-V를 직접 켜지 않았더라도 WSL 2, Windows 샌드박스, 코어 격리의 메모리 무결성이 같은 기능을 씁니다.

관리자 권한 명령 창에서 끄고 재시작해 확인합니다.

```bat
bcdedit /set hypervisorlaunchtype off
```

이 상태에서는 WSL 2와 Docker Desktop이 동작하지 않습니다. 되돌리려면 `auto`로 바꾸고 재시작합니다.

```bat
bcdedit /set hypervisorlaunchtype auto
```
