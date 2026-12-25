---
title: VMware Player에서 가상 네트워크 편집기 열기
description: VMware Player 5에는 메뉴가 없는 가상 네트워크 편집기를 명령 한 줄로 여는 방법.
date: 2015-11-03 21:23:00 +0900
updated: 2026-12-25
tags: [virtual-machine, network]
ref: vmware-player-network
original: https://zenoahn.tistory.com/9
---

VMware Player 5에는 가상 네트워크 편집기(Virtual Network Editor) 메뉴가 없습니다. 하지만 편집기 자체는 함께 설치되어 있어서 명령으로 열 수 있습니다.

`cmd`를 **관리자 권한으로** 실행한 다음, Player가 설치된 폴더에서 아래 명령을 입력합니다.

```bat
cd "C:\Program Files (x86)\VMware\VMware Player"
rundll32.exe vmnetui.dll VMNetUI_ShowStandalone
```

`VMNetUI_ShowStandalone`은 대소문자를 구분하니 그대로 적어야 합니다. VMware 커뮤니티에서 찾은 방법입니다.

## 편집기에서 할 수 있는 일

| 네트워크 | 바꿀 수 있는 것 |
| --- | --- |
| VMnet0 (브리지) | 어느 랜카드에 연결할지 고른다. 유선과 무선이 함께 있을 때 엉뚱한 쪽에 붙으면 게스트에서 인터넷이 안 된다 |
| VMnet1 (호스트 전용) | 호스트와 게스트끼리만 통신하는 네트워크의 주소 대역 |
| VMnet8 (NAT) | NAT 네트워크의 주소 대역과 포트 포워딩 |

> VMware Player는 2024년에 단종되었고, 대신 상위 제품인 Workstation Pro가 무료가 되었습니다. Pro에는 **Edit > Virtual Network Editor** 메뉴가 있으니 지금 새로 설치한다면 Pro를 받는 편이 낫습니다.
{: .note}
