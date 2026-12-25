---
title: "CUDA tutorial 2: parallel addition"
description: Allocate GPU memory, move data to it, and add two arrays on the GPU all at once.
date: 2018-05-12 17:17:00 +0900
updated: 2026-12-25
tags: [gpgpu]
ref: cuda-tutorial-2
original: https://zenoahn.tistory.com/85
---

The [last tutorial](/en/cuda-tutorial-1/) was a simple example. This time, let's write a program that adds two arrays on the GPU all at once.

## Adding two numbers

This is the simplest possible add function. It is marked `__global__`, so it is called from the host and runs on the GPU.

```cuda
__global__ void add(const int* a, const int* b, int* c) {
    *c = *a + *b;
}
```

It looks fine, but there is a catch. This function runs on the GPU, so `a`, `b` and `c` **must point to GPU memory**. If you pass addresses in CPU memory, it can't read them.

## Working with GPU memory

The functions are close to their C counterparts in both name and behavior.

| CUDA | C | What it does |
| --- | --- | --- |
| `cudaMalloc` | `malloc` | Allocates GPU memory |
| `cudaMemcpy` | `memcpy` | Copies memory. You also give the direction |
| `cudaFree` | `free` | Frees GPU memory |

With these functions, `main` looks like this. Variables that point to GPU memory start with `d_`.

```cuda
int main() {
    int a = 2, b = 7, c = 0;
    int *d_a, *d_b, *d_c;

    // allocate GPU memory
    cudaMalloc(&d_a, sizeof(int));
    cudaMalloc(&d_b, sizeof(int));
    cudaMalloc(&d_c, sizeof(int));

    // copy the input to the GPU
    cudaMemcpy(d_a, &a, sizeof(int), cudaMemcpyHostToDevice);
    cudaMemcpy(d_b, &b, sizeof(int), cudaMemcpyHostToDevice);

    // run on the GPU
    add<<<1, 1>>>(d_a, d_b, d_c);

    // copy the result to the CPU
    cudaMemcpy(&c, d_c, sizeof(int), cudaMemcpyDeviceToHost);
    printf("%d + %d = %d\n", a, b, c);      // 2 + 7 = 9

    cudaFree(d_a);
    cudaFree(d_b);
    cudaFree(d_c);
    return 0;
}
```

`cudaMemcpy` waits for the previously launched kernel to finish before it copies. That is why there is no separate code for waiting here.

## Adding many at once

The reason to use a GPU is to do many calculations at the same time. Now we can look at what the numbers inside the angle brackets mean.

```cuda
add<<<1, 1>>>(d_a, d_b, d_c);    // runs once
add<<<N, 1>>>(d_a, d_b, d_c);    // runs N times at once
```

The first number is the **number of blocks**. All the blocks together are called a grid. Each block can find its own number with `blockIdx.x`, so if you use that number as the array index, each block handles a different element.

```cuda
__global__ void add(const int* a, const int* b, int* c) {
    c[blockIdx.x] = a[blockIdx.x] + b[blockIdx.x];
}
```

{% include fig/cuda-blocks.svg %}

## The full code

This adds 512 numbers at once.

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

In a real program, it is a good idea to check that `cudaMalloc` and `cudaMemcpy` return `cudaSuccess`.

## What about the second number?

Each block in turn contains several **threads**. The second number in the angle brackets is the number of threads per block, which has been 1 so far.

I used one thread per block to keep the explanation simple, but this actually leaves the GPU almost idle. A GPU runs threads in groups of 32, so with one thread per block you use just one slot out of 32. In practice you put many threads in a block.

```cuda
__global__ void add(const int* a, const int* b, int* c) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    c[i] = a[i] + b[i];
}

add<<<N / 128, 128>>>(d_a, d_b, d_c);    // 4 blocks, 128 threads per block
```

If `N` isn't divisible by 128, round the number of blocks up and check the range inside the kernel with `if (i < N)`.

## Summary

- The **host** is the CPU and the **device** is the GPU, and each has its own memory.
- A `__global__` function is called from the host and runs on the device.
- You manage GPU memory with `cudaMalloc`, `cudaMemcpy` and `cudaFree`.
- `add<<<blocks, threads per block>>>()` runs many copies at once, and each one finds its own number with `blockIdx.x` and `threadIdx.x`.
