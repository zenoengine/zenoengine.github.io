---
title: 언리얼 엔진 프로젝트의 IntelliSense 속도 올리기
description: Visual Studio에서 언리얼 프로젝트의 자동 완성이 느릴 때 시도해 볼 설정. NMake의 추가 옵션에 /Yu를 넣습니다.
date: 2017-01-18 11:07:00 +0900
updated: 2026-12-25
tags: [unreal-engine, dev-tools]
ref: ue4-intellisense-speed
original: https://zenoahn.tistory.com/43
---

언리얼 엔진 4 프로젝트에서 자동 완성(IntelliSense)이 너무 느려서 빠르게 하는 방법을 찾아봤습니다.

## 추가 옵션에 /Yu 넣기

1. 솔루션 탐색기에서 게임 프로젝트를 오른쪽 클릭하고 **속성**(Properties)을 엽니다.
2. 위쪽의 구성을 **모든 구성**(All Configurations)으로 바꿉니다.
3. **NMake > 추가 옵션**(Additional Options)에 `/Yu`를 입력합니다.

![프로젝트 속성의 NMake 페이지. Additional Options에 /Yu가 입력되어 있다](/images/ue4-intellisense-speed/nmake-properties.webp){: width="900" height="613"}

`/Yu`는 미리 컴파일된 헤더(PCH)를 쓰라는 옵션입니다. 이렇게 하면 Visual Studio가 자동 완성을 위한 PCH를 만들어 두고 다시 써서, 파일을 열 때마다 엔진의 큰 헤더를 처음부터 읽지 않아도 된다고 합니다.

프로젝트 파일을 다시 생성하면 이 설정은 사라지므로 그때마다 넣어야 합니다.

## 함께 확인할 것

- **오류 목록은 빌드 결과로 본다.** 오류 목록의 거르개를 **빌드만**으로 바꾸면, IntelliSense가 언리얼 매크로를 이해하지 못해 내는 가짜 오류에 속지 않습니다.
- **프로젝트 폴더를 SSD에 둔다.** IntelliSense는 `.vs` 폴더에 큰 데이터베이스를 만들고 계속 읽습니다.
- **백신의 실시간 검사에서 제외한다.** 소스와 `Intermediate` 폴더를 빼면 빌드도 함께 빨라집니다.
- **버전을 올린다.** 이 글을 쓴 2017년 이후 Visual Studio에는 언리얼 엔진을 위한 기능이 많이 들어갔습니다. 새 버전에서도 느리다면 JetBrains Rider를 써 보는 것도 방법입니다.
