---
title: "CUDA 튜토리얼 2: 병렬 덧셈"
description: GPU 메모리를 할당하고 데이터를 옮긴 다음, 배열 두 개를 GPU에서 한꺼번에 더해 봅니다.
date: 2018-05-12 17:17:00 +0900
updated: 2026-12-25
tags: [gpgpu]
ref: cuda-tutorial-2
original: https://zenoahn.tistory.com/85
---

[지난 튜토리얼](/cuda-tutorial-1/)은 간단한 예제였습니다. 이번에는 배열 두 개를 GPU에서 한꺼번에 더하는 프로그램을 만들어 봅시다.

## 숫자 두 개 더하기

가장 간단한 덧셈 함수입니다. `__global__`이 붙었으니 Host에서 부르고 GPU에서 실행됩니다.

```cuda
__global__ void add(const int* a, const int* b, int* c) {
    *c = *a + *b;
}
```

문제가 없어 보이지만 함정이 있습니다. 이 함수는 GPU에서 실행되므로 `a`, `b`, `c`는 **GPU 메모리를 가리켜야 합니다**. CPU 메모리의 주소를 넘기면 읽을 수 없습니다.

## GPU 메모리 다루기

C의 함수와 이름도 하는 일도 비슷합니다.

| CUDA | C | 하는 일 |
| --- | --- | --- |
| `cudaMalloc` | `malloc` | GPU 메모리를 할당한다 |
| `cudaMemcpy` | `memcpy` | 메모리를 복사한다. 방향을 함께 적는다 |
| `cudaFree` | `free` | GPU 메모리를 해제한다 |

이 함수들로 `main`을 만들면 이렇습니다. GPU 메모리를 가리키는 변수에는 `d_`를 붙였습니다.

```cuda
int main() {
    int a = 2, b = 7, c = 0;
    int *d_a, *d_b, *d_c;

    // GPU 메모리를 할당한다
    cudaMalloc(&d_a, sizeof(int));
    cudaMalloc(&d_b, sizeof(int));
    cudaMalloc(&d_c, sizeof(int));

    // 입력을 GPU로 복사한다
    cudaMemcpy(d_a, &a, sizeof(int), cudaMemcpyHostToDevice);
    cudaMemcpy(d_b, &b, sizeof(int), cudaMemcpyHostToDevice);

    // GPU에서 실행한다
    add<<<1, 1>>>(d_a, d_b, d_c);

    // 결과를 CPU로 복사한다
    cudaMemcpy(&c, d_c, sizeof(int), cudaMemcpyDeviceToHost);
    printf("%d + %d = %d\n", a, b, c);      // 2 + 7 = 9

    cudaFree(d_a);
    cudaFree(d_b);
    cudaFree(d_c);
    return 0;
}
```

`cudaMemcpy`는 앞서 실행한 커널이 끝나기를 기다렸다가 복사합니다. 그래서 여기서는 따로 기다리는 코드가 없어도 됩니다.

## 여러 개를 동시에 더하기

GPU를 쓰는 이유는 많은 계산을 동시에 하기 위해서입니다. 이제 꺾쇠 안의 숫자가 무엇인지 알아볼 때입니다.

```cuda
add<<<1, 1>>>(d_a, d_b, d_c);    // 한 번 실행한다
add<<<N, 1>>>(d_a, d_b, d_c);    // N번 동시에 실행한다
```

첫 번째 숫자는 **블록(block)의 개수**입니다. 블록들이 모인 전체를 그리드(grid)라고 합니다. 각 블록은 `blockIdx.x`로 자기 번호를 알 수 있으니, 번호를 배열의 인덱스로 쓰면 블록마다 다른 원소를 맡게 됩니다.

```cuda
__global__ void add(const int* a, const int* b, int* c) {
    c[blockIdx.x] = a[blockIdx.x] + b[blockIdx.x];
}
```

{% include fig/cuda-blocks.svg %}

## 전체 코드

숫자 512개를 한꺼번에 더합니다.

```cuda
#include <cstdio>
#include <cstdlib>
#include <vector>

constexpr int N = 512;

__global__ void add(const int* a, const int* b, int* c) {
    c[blockIdx.x] = a[blockIdx.x] + b[blockIdx.x];
}

int main() {
    std::vector<int> a(N), b(N), c(N);
    for (int i = 0; i < N; ++i) {
        a[i] = rand() % 100;
        b[i] = rand() % 100;
    }

    const size_t size = N * sizeof(int);
    int *d_a, *d_b, *d_c;
    cudaMalloc(&d_a, size);
    cudaMalloc(&d_b, size);
    cudaMalloc(&d_c, size);

    cudaMemcpy(d_a, a.data(), size, cudaMemcpyHostToDevice);
    cudaMemcpy(d_b, b.data(), size, cudaMemcpyHostToDevice);

    add<<<N, 1>>>(d_a, d_b, d_c);

    cudaMemcpy(c.data(), d_c, size, cudaMemcpyDeviceToHost);

    for (int i = 0; i < 4; ++i)
        printf("%d + %d = %d\n", a[i], b[i], c[i]);

    cudaFree(d_a);
    cudaFree(d_b);
    cudaFree(d_c);
    return 0;
}
```

실제 프로그램에서는 `cudaMalloc`과 `cudaMemcpy`가 `cudaSuccess`를 돌려주는지 확인하는 것이 좋습니다.

## 두 번째 숫자는?

블록 안에는 다시 **스레드(thread)**가 여러 개 들어갑니다. 꺾쇠의 두 번째 숫자가 블록 하나에 들어가는 스레드의 개수이고, 지금까지는 1이었습니다.

설명하기 쉽도록 블록을 하나씩 썼지만, 사실 이렇게 하면 GPU를 거의 놀리게 됩니다. GPU는 스레드를 32개씩 묶어서 실행하기 때문에, 블록마다 스레드가 하나면 32칸 중 한 칸만 쓰는 셈입니다. 실제로는 블록에 스레드를 여러 개 넣습니다.

```cuda
__global__ void add(const int* a, const int* b, int* c) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    c[i] = a[i] + b[i];
}

add<<<N / 128, 128>>>(d_a, d_b, d_c);    // 블록 4개, 블록마다 스레드 128개
```

`N`이 128로 나누어떨어지지 않으면 블록 수를 올림하고, 커널 안에서 `if (i < N)`으로 범위를 확인합니다.

## 정리

- **Host**는 CPU, **Device**는 GPU이고 메모리가 따로 있습니다.
- `__global__` 함수는 Host에서 부르고 Device에서 실행됩니다.
- GPU 메모리는 `cudaMalloc`, `cudaMemcpy`, `cudaFree`로 다룹니다.
- `add<<<블록 수, 블록당 스레드 수>>>()`로 여러 개를 동시에 실행하고, `blockIdx.x`와 `threadIdx.x`로 자기 번호를 압니다.
