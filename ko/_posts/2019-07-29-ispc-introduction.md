---
title: "ISPC 소개: 쉽게 쓰는 SIMD"
description: 인트린식을 쓰지 않고 C와 비슷한 코드로 SIMD 프로그램을 만드는 컴파일러 ISPC. 예제를 컴파일해 속도까지 재 봅니다.
date: 2019-07-29 22:10:00 +0900
updated: 2026-12-25
tags: [cpp, performance]
ref: ispc-introduction
original: https://zenoahn.tistory.com/106
---

GDC 2019에서 Intel이 발표한 ISPC 세션을 재미있게 보았습니다. 특히 새로운 명령어 집합(ISA)이 나와도 코드를 고치지 않고 버전을 올릴 수 있다는 점이 마음을 울렸습니다(...?). 좋은 프로젝트인 것 같아 차근차근 정리하며 알아 가려고 합니다.

## 성능을 올리는 두 가지 병렬화

1. 여러 코어에 일을 나누기 (멀티 스레딩, 태스크)
2. **명령어 하나로 데이터 여러 개를 처리하기 (SIMD, Single Instruction Multiple Data)**

ISPC는 두 번째, SIMD를 위한 도구입니다.

## ISPC란

ISPC는 Intel [SPMD](https://en.wikipedia.org/wiki/Single_program,_multiple_data) Program Compiler의 줄임말입니다. 닌자 프로그래머가 아니어도 여러 ISA에 맞는 빠른 벡터 코드를 만들 수 있게 해 줍니다.

평범한 코드를 보고 알아서 벡터 코드로 바꾸는 **자동 벡터화 컴파일러가 아닙니다**. 무엇이 벡터이고 무엇이 스칼라인지 프로그래머가 직접 정해 줍니다. 그래서 컴파일러의 눈치를 보지 않아도 되고, 결과를 예측하기 쉽습니다.

## 어떻게 생겼나

```c
// simple.ispc
export void simple(uniform float vin[], uniform float vout[], uniform int count) {
    foreach (index = 0 ... count) {
        float v = vin[index];
        if (v < 3.0f)
            v = v * v;
        else
            v = sqrt(v);
        vout[index] = v;
    }
}
```

C와 많이 비슷해서 읽기 쉽습니다. 하나씩 차례로 실행되는 것처럼 보이지만, 실제로는 여러 `index`를 한꺼번에 처리합니다.

`if`와 `else`가 있는 것도 눈여겨볼 만합니다. 한꺼번에 처리하는 값 중 일부는 `if`로, 일부는 `else`로 가야 할 수 있습니다. ISPC는 양쪽을 모두 계산하고 마스크로 필요한 결과만 남기는 코드를 만들어 줍니다. 인트린식으로 직접 짜면 꽤 번거로운 부분입니다.

## uniform과 varying

ISPC를 시작하면 새로 만나는 두 키워드입니다.

| | `uniform` | `varying` |
| --- | --- | --- |
| 뜻 | 모두가 공유하는 값 하나 | 저마다 다른 값 여러 개 |
| 저장되는 곳 | 스칼라 레지스터 | 벡터 레지스터(XMM, YMM, ZMM) |
| 위 예제에서 | `count` | `v`, `index` |

아무것도 적지 않으면 `varying`입니다. 반복 횟수나 배열의 주소처럼 모두에게 같은 값은 `uniform`으로 적어야 빠릅니다.

## 컴파일해서 C++에서 부르기

```bash
ispc -O2 --target=avx2-i32x8 --pic simple.ispc -o simple.o -h simple_ispc.h
g++ -O2 main.cpp simple.o -o main
```

`-h`로 만든 헤더를 넣으면 보통 함수처럼 부를 수 있습니다.

```cpp
#include "simple_ispc.h"

ispc::simple(in.data(), out.data(), static_cast<int>(in.size()));
```

`float` 8,192개로 재 봤더니 같은 일을 하는 스칼라 C++ 코드보다 4개씩 처리하는 SSE4에서 약 2.9배, 8개씩 처리하는 AVX2에서 약 3.1배 빨랐습니다. 한 번에 두 배를 처리하는데도 차이가 거의 없는 것은, 이 예제의 시간이 대부분 제곱근에 쓰이고 제곱근은 8개를 한꺼번에 계산하면 그만큼 더 오래 걸리기 때문입니다. ISPC 소개에서는 4개씩 처리할 때 3배, 8개씩 처리할 때 5~6배를 흔히 볼 수 있다고 합니다. 결과는 계산의 종류에 따라 많이 다르니 직접 재 보는 것이 좋습니다.

## 왜 좋을까

- 명령어 집합을 깊이 알지 못해도, 인트린식이 낯설어도 SIMD를 쓸 수 있습니다. 더 많은 사람이 최적화를 시도해 볼 수 있다는 뜻이기도 합니다.
- 코드가 읽기 쉬워 유지보수하기 좋습니다.
- 새 ISA가 나오면 `--target`만 바꿔 다시 컴파일하면 됩니다.

대상을 여러 개 적으면 함수마다 여러 버전을 만들고, 실행할 때 CPU에 맞는 것을 골라 줍니다.

```bash
ispc --target=sse4,avx2,avx512skx-x16 --pic simple.ispc -o simple.o -h simple_ispc.h
```

## 어디에 쓸까

같은 계산을 많은 데이터에 되풀이하는 곳이면 어울립니다.

- 물리. [UE4의 Chaos 데모](https://www.youtube.com/watch?v=u3ktiewcLpo)
- 파티클, 스키닝
- 레이캐스팅, 교차 검사, 소프트웨어 컬링
- 이미지 필터, 후처리
- 압축과 해제, 에셋 파이프라인 (효과가 아주 큽니다)

반대로 링크를 따라다니거나 데이터마다 하는 일이 전혀 다르면 효과가 작습니다. 구조체의 배열(AoS)보다 배열의 구조체(SoA)로 데이터를 놓아야 제 성능이 나옵니다.

참고: [ISPC 홈페이지](https://ispc.github.io/), [GitHub](https://github.com/ispc/ispc)
