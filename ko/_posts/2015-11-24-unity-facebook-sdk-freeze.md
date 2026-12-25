---
title: Unity에서 Facebook SDK 설정을 열면 에디터가 멈출 때
description: "Facebook > Edit Settings에서 Unity 에디터가 멈추는 문제의 원인은 컴퓨터에 설치된 OpenSSL의 버전이었습니다."
date: 2015-11-24 22:32:00 +0900
updated: 2026-12-25
tags: [unity]
ref: unity-facebook-sdk-freeze
original: https://zenoahn.tistory.com/17
---

Unity에 Facebook SDK를 가져온 뒤 **Facebook > Edit Settings**를 누르면 에디터가 멈추는 문제가 있었습니다. 원인은 컴퓨터에 설치된 **OpenSSL의 버전**이었고, OpenSSL을 지우니 잘됐습니다.

## 왜 OpenSSL일까

Facebook에 안드로이드 앱을 등록하려면 앱 서명 키의 해시가 필요합니다. SDK의 설정 창은 이 값을 보여 주려고 `keytool`과 `openssl`을 실행합니다. 이때 버전이 맞지 않는 `openssl`이 끝나지 않으면, 결과를 기다리던 에디터도 함께 멈추는 것으로 보입니다.

## 해결

1. OpenSSL을 쓰지 않는다면 지우고 Unity를 다시 시작합니다.
2. 지울 수 없다면 `PATH` 환경 변수에서 OpenSSL 폴더를 잠시 빼고 Unity를 실행합니다. SDK는 `PATH`에서 `openssl`을 찾기 때문에, 보이지 않으면 실행하지 않습니다.

지금 어떤 `openssl`이 실행되는지는 명령 창에서 확인할 수 있습니다.

```bat
where openssl
```

> 2015년에 겪은 일이고, 당시에는 오래된 0.9.8 버전을 쓰라는 답변이 많았습니다. 0.9.8은 보안 지원이 끝난 버전이니 다른 용도로는 쓰지 마세요. 요즘 SDK에서 같은 문제가 생긴다면 먼저 [최신 버전](https://github.com/facebook/facebook-sdk-for-unity/releases)으로 올려 보는 것이 좋습니다.
{: .note}

참고: [Facebook Unity SDK setting crash in editor](https://stackoverflow.com/questions/30994605/facebook-unity-sdk-setting-crash-in-editor)
