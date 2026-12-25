---
title: Unity 5.5.0에서 Gear VR 앱이 VR로 실행되지 않을 때
description: Gear VR용으로 빌드한 앱이 기기에 끼우라는 안내 없이 평범한 앱처럼 실행되는 문제. Unity 5.5.1로 올리면 해결됩니다.
date: 2017-02-09 10:40:00 +0900
updated: 2026-12-25
tags: [unity, vr]
ref: unity-gear-vr
original: https://zenoahn.tistory.com/48
---

Unity **5.5.0**에서 Gear VR 앱을 빌드하면, 휴대폰을 기기에 끼우라는 안내가 나오지 않고 그냥 실행됩니다. 화면도 양쪽 눈으로 나뉘지 않습니다. Unity 버전의 문제이고, **5.5.1 이상으로 올리면 해결됩니다**.

## 버전을 올려도 그대로라면

앱이 VR로 실행되지 않을 때 함께 확인할 것입니다.

- **Player Settings > Other Settings**에서 **Virtual Reality Supported**가 켜져 있고, 목록에 **Oculus**가 있는지 확인합니다.
- 테스트할 휴대폰의 서명 파일(osig)을 프로젝트의 `Assets/Plugins/Android/assets/`에 넣었는지 확인합니다. 스토어에 올리지 않은 앱은 이 파일이 있는 기기에서만 VR로 실행됩니다.

> 2017년의 기록입니다. Gear VR은 단종됐고 2020년에 지원이 끝났습니다. 지금 모바일 VR을 시작한다면 Meta Quest처럼 휴대폰을 끼우지 않는 기기와 OpenXR을 쓰는 것이 맞습니다.
{: .note}
