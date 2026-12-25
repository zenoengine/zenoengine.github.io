---
title: "CUDA tutorial 1: host and device"
description: What CUDA is, how the CPU and GPU share the work, and the two pieces of syntax you need to run a function on the GPU.
date: 2018-04-15 00:32:00 +0900
updated: 2026-12-25
tags: [gpgpu]
ref: cuda-tutorial-1
original: https://zenoahn.tistory.com/84
---

## What CUDA is

CUDA (Compute Unified Device Architecture) is a technology for writing parallel programs that run on NVIDIA GPUs, in languages such as C/C++. Using a GPU for calculations other than graphics is called GPGPU. This tutorial uses C/C++.

It is easy to follow if you have used C/C++ before. You don't need to know anything about GPUs or graphics. To run the code you need an NVIDIA graphics card and the [CUDA Toolkit](https://developer.nvidia.com/cuda-downloads).

## Host and device

We use two processors together, the CPU and the GPU. From here on I will call them this.

- **Host**: the CPU and its memory
- **Device**: the GPU and its memory

Each has its own memory, so they work by moving data back and forth.

{% include fig/cuda-host-device.svg %}

1. Copy the input data from CPU memory to GPU memory.
2. The GPU loads the code and runs it.
3. Copy the results from GPU memory to CPU memory.

## Hello World

This is ordinary C++ code that runs only on the host.

```cpp
#include <cstdio>

int main() {
    printf("Hello World!\n");
    return 0;
}
```

Nothing in it runs on the GPU, but NVIDIA's compiler `nvcc` can compile it too.

```bash
nvcc hello.cu -o hello
./hello
```

## Running a function on the GPU

Now let's add a function that runs on the GPU. There are two new pieces of syntax.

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

A function marked with this keyword **runs on the device and is called from the host**. Such a function is called a kernel. Its return type is always `void`.

`nvcc` splits the source in two. Device functions like `mykernel` are handled by the NVIDIA compiler, and host functions like `main` by a regular compiler such as `gcc` or Visual C++.

### `<<< >>>`

The triple angle brackets mark a call from the host to a device function. This is called a kernel launch. The `1, 1` inside sets how many copies run at the same time. The next post looks at it in detail.

`__global__` and `<<< >>>` are the only two things you need to run a function on the GPU.

## Did it really run on the GPU?

`mykernel` does nothing, which is a bit dull. You can use `printf` inside a kernel too, so let's see for ourselves.

```cuda
#include <cstdio>

__global__ void hello() {
    printf("Hello from block %d\n", blockIdx.x);
}

int main() {
    hello<<<4, 1>>>();
    cudaDeviceSynchronize();    // wait until the GPU is done
    return 0;
}
```

This prints four lines, and the order can differ from run to run because the four run at the same time. After launching a kernel, the host moves on to the next line without waiting, so you have to wait with `cudaDeviceSynchronize()` before you check the results.

Next: [CUDA tutorial 2: parallel addition](/en/cuda-tutorial-2/)
