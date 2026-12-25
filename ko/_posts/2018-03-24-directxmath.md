---
title: DirectXMath 시작하기
description: DirectX 11의 수학 라이브러리 DirectXMath가 SIMD를 쓰는 방식과, XMVECTOR와 XMFLOAT3를 나누어 써야 하는 이유.
date: 2018-03-24 23:43:00 +0900
updated: 2026-12-25
tags: [directx, performance]
ref: directxmath
original: https://zenoahn.tistory.com/83
---

DirectX 9와 10에서는 d3dx 라이브러리의 `D3DXVECTOR3`, `D3DXMATRIX`를 썼다. DirectX 11부터는 DirectXMath를 쓴다. 예전 이름은 XNA Math였다.

링크할 것 없이 헤더만 포함하면 된다. Windows SDK에 들어 있고, [GitHub](https://github.com/microsoft/DirectXMath)에도 공개되어 있다.

```cpp
#include <DirectXMath.h>
```

## SIMD를 쓴다

DirectXMath는 CPU의 SIMD(Single Instruction Multiple Data) 레지스터를 써서 여러 값을 명령어 하나로 계산한다. 벡터 u와 v를 더한다고 해 보자.

```text
u + v = (ux + vx, uy + vy, uz + vz, uw + vw)
```

보통이라면 덧셈을 네 번 해야 하지만 SIMD로는 한 번이면 된다.

SIMD 명령을 C++에서 함수처럼 부를 수 있게 컴파일러가 제공하는 것을 인트린식(intrinsic)이라고 한다. 인트린식은 CPU마다 다르기 때문에, DirectXMath는 전처리기로 지금 환경에 맞는 것을 고른다.

## 구현 살펴보기

`XMVectorAdd`의 소스에서 필요한 부분만 옮겨 왔다.

```cpp
using XMVECTOR = __m128;            // SSE를 쓸 때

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

빠르게 만들기 위해 신경 쓴 곳이 보인다.

1. **결과를 값으로 돌려준다.** 참조로 돌려주면 메모리에 썼다가 다시 읽어야 할 수 있다. 값으로 돌려주면 레지스터에 둔 채 다음 계산으로 이어진다.
2. **자료형이 단순하다.** `XMVECTOR`는 128비트(16바이트) 레지스터 하나일 뿐이다. 클래스로 감싸지 않아서 컴파일러가 최적화하기 쉽다.
3. **함수가 `inline`이다.** 덧셈 한 번을 위해 함수를 호출하는 비용을 없앤다.

## XMVECTOR와 XMFLOAT3를 나누어 쓴다

처음 쓸 때 가장 헷갈리는 부분이다. `XMVECTOR`는 **계산할 때만** 쓰고, 클래스의 멤버로 저장할 때는 `XMFLOAT3`를 쓴다.

{% raw %}
```cpp
#include <DirectXMath.h>
#include <iostream>

using namespace DirectX;

struct Particle {
    XMFLOAT3 position;      // 저장은 XMFLOAT3로
    XMFLOAT3 velocity;
};

void Update(Particle& particle, float dt) {
    // 레지스터로 읽어서
    XMVECTOR position = XMLoadFloat3(&particle.position);
    XMVECTOR velocity = XMLoadFloat3(&particle.velocity);

    // XMVECTOR로 계산하고
    position = XMVectorAdd(position, XMVectorScale(velocity, dt));

    // 다시 메모리에 저장한다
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

이유는 정렬(alignment) 때문이다. `XMVECTOR`는 16바이트 배수인 주소에 있어야 한다. 지역 변수는 컴파일러가 맞춰 주지만, 32비트 프로그램이나 C++17 이전 컴파일러에서 `new`로 만든 객체는 그렇지 않을 수 있고, 어긋난 주소를 읽는 순간 프로그램이 죽는다. `XMFLOAT3`는 `float` 세 개를 담은 평범한 구조체라 어디에나 둘 수 있고 크기도 12바이트로 작다.

행렬도 같다. 저장은 `XMFLOAT4X4`, 계산은 `XMMATRIX`로 한다.

함수의 매개변수로 넘길 때는 처음 세 개까지 `FXMVECTOR`를 쓰고 함수에 `XM_CALLCONV`를 붙인다. 레지스터로 바로 전달되게 하려는 약속이다.

참고: [DirectXMath 프로그래밍 가이드](https://learn.microsoft.com/ko-kr/windows/win32/dxmath/pg-xnamath-getting-started), [Intel Intrinsics Guide](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html)
