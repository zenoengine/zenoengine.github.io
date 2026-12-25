---
title: Getting started with DirectXMath
description: How DirectXMath, the math library for DirectX 11, uses SIMD, and why you need both XMVECTOR and XMFLOAT3.
date: 2018-03-24 23:43:00 +0900
updated: 2026-12-25
tags: [directx, performance]
ref: directxmath
original: https://zenoahn.tistory.com/83
---

DirectX 9 and 10 used `D3DXVECTOR3` and `D3DXMATRIX` from the d3dx library. From DirectX 11 on, you use DirectXMath. It used to be called XNA Math.

There is nothing to link. You just include the header. It comes with the Windows SDK and is also available on [GitHub](https://github.com/microsoft/DirectXMath).

```cpp
#include <DirectXMath.h>
```

## It uses SIMD

DirectXMath uses the CPU's SIMD (Single Instruction Multiple Data) registers to compute several values with one instruction. Say you want to add the vectors u and v.

```text
u + v = (ux + vx, uy + vy, uz + vz, uw + vw)
```

Normally that takes four additions, but with SIMD it takes one.

Compilers provide intrinsics, which let you call SIMD instructions from C++ as if they were functions. Intrinsics differ between CPUs, so DirectXMath uses the preprocessor to pick the right ones for the current environment.

## A look at the implementation

I copied just the relevant parts from the source of `XMVectorAdd`.

```cpp
using XMVECTOR = __m128;            // when using SSE

inline XMVECTOR XM_CALLCONV XMVectorAdd(FXMVECTOR V1, FXMVECTOR V2) noexcept
{
#if defined(_XM_NO_INTRINSICS_)
    XMVECTORF32 Result = { { {
            V1.vector4_f32[0] + V2.vector4_f32[0],
            V1.vector4_f32[1] + V2.vector4_f32[1],
            V1.vector4_f32[2] + V2.vector4_f32[2],
            V1.vector4_f32[3] + V2.vector4_f32[3]
        } } };
    return Result.v;
#elif defined(_XM_ARM_NEON_INTRINSICS_)
    return vaddq_f32(V1, V2);
#elif defined(_XM_SSE_INTRINSICS_)
    return _mm_add_ps(V1, V2);
#endif
}
```

You can see where care was taken to make it fast.

1. **It returns the result by value.** Returning a reference could mean writing to memory and reading it back. Returned by value, the result stays in a register and goes straight into the next calculation.
2. **The type is simple.** `XMVECTOR` is just one 128-bit (16-byte) register. It isn't wrapped in a class, which makes it easy for the compiler to optimize.
3. **The function is `inline`.** This removes the cost of a function call for a single addition.

## Use XMVECTOR and XMFLOAT3 for different things

This is the most confusing part when you start out. Use `XMVECTOR` **only for calculations**, and `XMFLOAT3` for storing values as class members.

{% raw %}
```cpp
#include <DirectXMath.h>
#include <iostream>

using namespace DirectX;

struct Particle {
    XMFLOAT3 position;      // store as XMFLOAT3
    XMFLOAT3 velocity;
};

void Update(Particle& particle, float dt) {
    // load into registers
    XMVECTOR position = XMLoadFloat3(&particle.position);
    XMVECTOR velocity = XMLoadFloat3(&particle.velocity);

    // calculate with XMVECTOR
    position = XMVectorAdd(position, XMVectorScale(velocity, dt));

    // store back to memory
    XMStoreFloat3(&particle.position, position);
}

int main() {
    Particle particle{{0, 0, 0}, {1, 2, 3}};
    Update(particle, 0.5f);
    std::cout << particle.position.x << ' ' << particle.position.y << ' '
              << particle.position.z << '\n';       // 0.5 1 1.5
}
```
{% endraw %}

The reason is alignment. An `XMVECTOR` has to be at an address that is a multiple of 16 bytes. The compiler takes care of this for local variables, but objects created with `new` in a 32-bit program or with a pre-C++17 compiler may not be aligned, and the program crashes the moment it reads a misaligned address. `XMFLOAT3` is an ordinary struct with three `float`s, so you can put it anywhere, and it is only 12 bytes.

The same goes for matrices. Store them as `XMFLOAT4X4` and calculate with `XMMATRIX`.

When you pass vectors as function parameters, use `FXMVECTOR` for the first three and mark the function `XM_CALLCONV`. This is a convention that lets them be passed directly in registers.

References: [DirectXMath Programming Guide](https://learn.microsoft.com/en-us/windows/win32/dxmath/pg-xnamath-getting-started), [Intel Intrinsics Guide](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html)
