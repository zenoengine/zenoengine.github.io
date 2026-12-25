---
title: UPROPERTY 아래 줄이 자동으로 들여쓰기될 때
description: Visual Studio가 UPROPERTY, GENERATED_BODY 다음 줄을 한 칸 더 들여쓰는 문제를 해결하는 네 가지 방법.
date: 2016-12-31 01:14:00 +0900
updated: 2026-12-25
tags: [unreal-engine, dev-tools]
ref: ue4-macro-indentation
original: https://zenoahn.tistory.com/37
---

언리얼 엔진 4를 공부하면서 `UPROPERTY`나 `GENERATED_BODY` 같은 매크로를 쓸 때마다 다음 줄이 한 번 더 들여쓰기되는 것이 거슬렸습니다.

```cpp
UPROPERTY(EditAnywhere)
    int32 Count = 0;        // 이렇게 밀린다
```

Visual Studio가 세미콜론이 없는 매크로를 끝나지 않은 문장으로 보기 때문입니다. 찾아본 해결책은 이렇습니다.

## 1. ClangFormat 쓰기

지금이라면 이 방법을 추천합니다. 프로젝트 폴더에 `.clang-format` 파일을 두면 저장소를 받은 사람 모두 같은 모양으로 정리됩니다.

```yaml
BasedOnStyle: LLVM
IndentWidth: 4
AccessModifierOffset: -4
BreakBeforeBraces: Allman
ColumnLimit: 120
SortIncludes: false
StatementMacros: [GENERATED_BODY, UCLASS, USTRUCT, UENUM, UPROPERTY, UFUNCTION]
```

Visual Studio 2017부터는 이 파일을 알아서 읽습니다. `Ctrl+K`, `Ctrl+D`로 문서 전체를 정리하면 밀린 줄이 제자리로 돌아옵니다. `SortIncludes: false`는 `#include`의 순서를 바꾸지 않게 합니다. `.generated.h`는 항상 마지막에 있어야 하기 때문입니다.

## 2. 들여쓰기 옵션 바꾸기

**도구 > 옵션 > 텍스트 편집기 > C/C++ > 탭**에서 들여쓰기를 **스마트**에서 **블록**으로 바꿉니다. 매크로 다음 줄이 밀리지 않지만 다른 것도 함께 사라집니다.

- `public:` 다음 줄을 들여써 주지 않습니다.
- 중괄호 없는 `if` 다음 줄도 들여써 주지 않습니다.

## 3. 확장 설치하기

[ue4-vs-extensions](https://github.com/zenoengine/ue4-vs-extensions)에 이 문제를 해결하는 스크립트를 올려 두었습니다. [Visual Commander](https://vlasovstudio.com/visual-commander/)라는 확장을 먼저 설치하고 `.vcmd` 파일을 가져오면 됩니다. 2016년에 만든 것이라 최신 Visual Studio에서는 확인하지 못했습니다.

## 4. 꼼수

매크로 뒤에 세미콜론을 넣고 약간의 마음의 평화를 얻은 다음, 컴파일하기 전에 지웁니다.

처음에는 스마트 들여쓰기가 생각보다 편리해서 2번을 포기하고, 3번은 설치가 귀찮아 4번으로 버텨 보려 했습니다. 지금은 1번이면 됩니다.
