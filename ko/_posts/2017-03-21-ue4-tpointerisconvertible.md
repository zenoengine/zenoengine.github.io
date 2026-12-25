---
title: "TPointerIsConvertibleFromTo: 컴파일할 때 상속 관계 확인하기"
description: 언리얼 엔진 소스에서 본, 함수 오버로딩과 sizeof만으로 포인터 변환이 되는지 컴파일 타임에 알아내는 방법.
date: 2017-03-21 21:53:00 +0900
updated: 2026-12-25
tags: [unreal-engine, cpp]
ref: ue4-tpointerisconvertible
original: https://zenoahn.tistory.com/55
---

언리얼 엔진 4의 소스 코드를 보다가 재미있는 방법이 있어 소개합니다. `From*`을 `To*`로 바꿀 수 있는지, 그러니까 `From`이 `To`를 상속받았는지를 **컴파일할 때** 확인하는 코드입니다.

```cpp
template <typename From, typename To>
struct TPointerIsConvertibleFromTo {
private:
    static uint8  Test(...);
    static uint16 Test(To*);

public:
    enum { Value = sizeof(Test((From*)nullptr)) - 1 };
};
```

## 어떻게 동작할까

`Test`라는 함수가 두 개 있습니다. 하나는 `To*`를 받아 2바이트(`uint16`)를 돌려주고, 다른 하나는 아무거나(`...`) 받아 1바이트(`uint8`)를 돌려줍니다.

`From*`을 넣어 `Test`를 부르면 컴파일러가 둘 중 하나를 고릅니다.

| 경우 | 선택되는 함수 | 계산 | Value |
| --- | --- | --- | --- |
| `From*` → `To*` 변환이 된다 | `uint16 Test(To*)` | 2 - 1 | 1 |
| 변환이 안 된다 | `uint8 Test(...)` | 1 - 1 | 0 |

`...`은 다른 후보가 없을 때만 선택되기 때문에 이렇게 나뉩니다.

`sizeof`는 안에 있는 식을 실행하지 않고 결과의 크기만 구합니다. 그래서 `Test`는 선언만 있고 정의가 없어도 되고, 실행할 때 드는 비용도 없습니다.

## 쓰는 곳

템플릿 매개변수가 정해진 클래스를 상속받았는지 확인하고, 아니면 알아보기 쉬운 메시지와 함께 컴파일을 멈춥니다.

```cpp
static_assert(TPointerIsConvertibleFromTo<T, const UActorComponent>::Value,
    "'T' template parameter to FindComponentByClass must be derived from UActorComponent");
```

`FindComponentByClass<AActor>()`처럼 잘못 쓰면 바로 이 메시지가 나옵니다. 이 확인이 없다면 템플릿 안쪽 어딘가에서 알아보기 힘든 오류가 났을 것입니다.

`dynamic_cast`와 다른 점은 자식에서 부모로 가는 방향만 확인한다는 것입니다. 부모 포인터가 실제로 어떤 자식을 가리키는지는 실행해 봐야 알 수 있으므로 컴파일 타임에는 확인할 수 없습니다.

## 지금은

C++11부터 표준 라이브러리에 같은 기능이 있습니다. 새로 쓰는 코드라면 이쪽을 씁니다. 아래의 `_v`가 붙은 짧은 이름은 C++17부터 쓸 수 있습니다.

```cpp
#include <type_traits>

static_assert(std::is_convertible_v<T*, const UActorComponent*>,
    "T must be derived from UActorComponent");
```

그래도 오버로딩과 `sizeof`만으로 원하는 답을 얻어 내는 발상은 참 재미있고 기발합니다.
