---
title: "CUDA 튜토리얼 1: Host와 Device"
description: CUDA가 무엇인지, CPU와 GPU가 어떻게 일을 나누는지, 그리고 GPU에서 함수를 실행하는 데 필요한 두 가지 문법.
date: 2018-04-15 00:32:00 +0900
updated: 2026-12-25
tags: [gpgpu]
ref: cuda-tutorial-1
original: https://zenoahn.tistory.com/84
---

## CUDA란

CUDA(쿠다, Compute Unified Device Architecture)는 NVIDIA GPU에서 돌아가는 병렬 프로그램을 C/C++ 같은 언어로 만들 수 있게 해 주는 기술입니다. 그래픽이 아닌 계산에 GPU를 쓰는 것을 GPGPU라고 합니다. 이 튜토리얼에서는 C/C++로 배워 보겠습니다.

C/C++를 써 본 적이 있으면 따라오기 쉽습니다. GPU나 그래픽스 지식은 없어도 됩니다. 실행하려면 NVIDIA 그래픽 카드와 [CUDA Toolkit](https://developer.nvidia.com/cuda-downloads)이 필요합니다.

## Host와 Device

CPU와 GPU, 두 가지 계산기를 함께 씁니다. 앞으로 이렇게 부르겠습니다.

- **Host**: CPU와 CPU 메모리
- **Device**: GPU와 GPU 메모리

둘은 메모리가 따로 있어서 데이터를 옮겨 가며 일합니다.

{% include fig/cuda-host-device.svg %}

1. 입력 데이터를 CPU 메모리에서 GPU 메모리로 복사합니다.
2. GPU가 코드를 불러와 실행합니다.
3. 결과를 GPU 메모리에서 CPU 메모리로 복사합니다.

## Hello World

Host에서만 돌아가는 평범한 C++ 코드입니다.

```cpp
#include <cstdio>

int main() {
    printf("Hello World!\n");
    return 0;
}
```

GPU에서 실행하는 코드가 없지만 NVIDIA 컴파일러 `nvcc`로도 컴파일할 수 있습니다.

```bash
nvcc hello.cu -o hello
./hello
```

## GPU에서 함수 실행하기

이제 GPU에서 실행할 함수를 추가합니다. 새로운 문법이 두 가지 나옵니다.

```cuda
#include <cstdio>

__global__ void mykernel() {}

int main() {
    mykernel<<<1, 1>>>();
    printf("Hello World!\n");
    return 0;
}
```

### `__global__`

이 키워드를 앞에 붙인 함수는 **Device에서 실행되고, Host에서 부릅니다**. 이런 함수를 커널(kernel)이라고 합니다. 반환형은 항상 `void`입니다.

`nvcc`는 소스를 둘로 나눕니다. `mykernel` 같은 Device 함수는 NVIDIA 컴파일러가, `main` 같은 Host 함수는 `gcc`나 Visual C++ 같은 일반 컴파일러가 처리합니다.

### `<<< >>>`

꺾쇠 세 개는 Host에서 Device 함수를 실행한다는 표시입니다. 커널 실행(kernel launch)이라고 부릅니다. 안에 있는 `1, 1`은 몇 개를 동시에 실행할지 정하는 값이고, 다음 글에서 자세히 살펴봅니다.

GPU에서 함수를 실행하는 데 필요한 것은 `__global__`과 `<<< >>>`, 이 두 가지입니다.

## 정말 GPU에서 실행됐을까

`mykernel`은 아무것도 하지 않아 조금 시시합니다. 커널 안에서도 `printf`를 쓸 수 있으니 직접 확인해 보겠습니다.

```cuda
#include <cstdio>

__global__ void hello() {
    printf("Hello from block %d\n", blockIdx.x);
}

int main() {
    hello<<<4, 1>>>();
    cudaDeviceSynchronize();    // GPU가 끝날 때까지 기다린다
    return 0;
}
```

네 줄이 나오고, 순서는 실행할 때마다 다를 수 있습니다. 네 개가 동시에 돌기 때문입니다. 커널을 실행하면 Host는 기다리지 않고 다음 줄로 넘어가므로, 결과를 확인하기 전에 `cudaDeviceSynchronize()`로 기다려야 합니다.

다음 글: [CUDA 튜토리얼 2: 병렬 덧셈](/cuda-tutorial-2/)
