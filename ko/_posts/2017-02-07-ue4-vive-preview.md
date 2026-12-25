---
title: Vive로 VR 미리 보기를 할 때 양쪽 눈 화면 보기
description: 언리얼 엔진 4에서 HTC Vive로 VR Preview를 실행할 때 모니터에 한쪽 눈이 아니라 양쪽 눈 화면이 나오게 하는 설정.
date: 2017-02-07 19:04:00 +0900
updated: 2026-12-25
tags: [unreal-engine, vr]
ref: ue4-vive-preview
original: https://zenoahn.tistory.com/47
---

언리얼 엔진 4.14.3에서 HTC Vive로 VR Preview를 실행하면 모니터에는 한쪽 눈의 화면만 나옵니다. 양쪽 눈의 화면(stereo)을 보려면 미러 모드(mirror mode)를 바꿔야 합니다.

## 설정 파일 고치기

프로젝트 폴더의 `Saved/Config/Windows/Engine.ini`를 열어 추가하고 에디터를 다시 시작합니다.

```ini
[SteamVR.Settings]
WindowMirrorMode=2
```

콘솔 명령으로 바꾸면 검은 화면만 나와서 이 방법을 썼습니다.

`Saved` 폴더의 설정은 내 컴퓨터에만 적용됩니다. 팀 전체에 적용하려면 같은 내용을 `Config/DefaultEngine.ini`에 넣습니다.

> 언리얼 엔진 4 시절의 SteamVR 플러그인에만 해당하는 방법입니다. 언리얼 엔진 5는 OpenXR을 쓰기 때문에 이 설정이 적용되지 않습니다.
{: .note}
