---
title: "셰이더 첫걸음: 정점 셰이더와 픽셀 셰이더"
description: 『셰이더 프로그래밍 입문』을 보며 정리한 내용. 3D 파이프라인, 공간 변환, 그리고 화면을 빨갛게 칠하는 가장 간단한 셰이더.
date: 2017-03-15 21:57:00 +0900
updated: 2026-12-25
tags: [directx, graphics]
ref: easy-color-shaders
original: https://zenoahn.tistory.com/51
---

『셰이더 프로그래밍 입문』(포프 김, 한빛미디어)을 보면서 공부한 내용을 정리했다. 정말 잘 쓰인 책이다.

## 셰이더란

화면에 나올 픽셀의 **위치와 색을 정하는 함수**다. GPU에서 실행된다.

간단하게 그린 3D 파이프라인은 이렇다.

| 단계 | 하는 일 | 누가 |
| --- | --- | --- |
| 정점 데이터 | 모델을 이루는 점의 위치, 색 등 | CPU에서 준비 |
| 정점 셰이더(vertex shader) | 정점을 화면 어디에 놓을지 계산한다 | 직접 작성 |
| 래스터라이저(rasterizer) | 삼각형이 덮는 픽셀을 찾는다 | 하드웨어 |
| 픽셀 셰이더(pixel shader) | 픽셀의 색을 정한다 | 직접 작성 |
| 화면 | | |

정점 셰이더는 정점마다, 픽셀 셰이더는 픽셀마다 한 번씩 불린다.

## 정점 셰이더

정점 셰이더의 가장 중요한 일은 정점의 위치를 계산하는 것이다.

```hlsl
float4x4 gWorldMatrix;
float4x4 gViewMatrix;
float4x4 gProjectionMatrix;

struct VS_INPUT {
    float4 position : POSITION;
};

struct VS_OUTPUT {
    float4 position : SV_Position;
};

VS_OUTPUT vs_main(VS_INPUT input) {
    VS_OUTPUT output;
    output.position = mul(input.position, gWorldMatrix);
    output.position = mul(output.position, gViewMatrix);
    output.position = mul(output.position, gProjectionMatrix);
    return output;
}
```

- `float4`: 실수 네 개(x, y, z, w)를 가진 벡터
- `float4x4`: 4×4 행렬

### 시맨틱

`: POSITION`처럼 뒤에 붙은 것이 시맨틱(semantic)이다. 이 값이 무엇인지 알려 주는 꼬리표로 이해하면 된다. `POSITION`은 정점 버퍼에 들어 있는 위치를 이 변수에 넣어 달라는 뜻이다.

> 책은 DirectX 9를 기준으로 하기 때문에 정점 셰이더의 출력에 `POSITION`, 픽셀 셰이더의 출력에 `COLOR`를 쓴다. DirectX 10부터는 `SV_Position`과 `SV_Target`을 쓰므로 코드를 그에 맞게 바꿨다.
{: .note}

### 전역 변수와 매개변수

세 행렬처럼 밖에 적은 변수는 모든 정점이 공유하는 값이고, `input`은 정점마다 다른 값이다. 전역 변수는 CPU에서 한 번 넣어 주고, `input`은 정점 버퍼에서 온다.

## 픽셀 셰이더

픽셀 셰이더의 가장 중요한 일은 색을 돌려주는 것이다. 모든 픽셀을 빨갛게 칠하는 셰이더다.

```hlsl
float4 ps_main() : SV_Target {
    return float4(1.0f, 0.0f, 0.0f, 1.0f);
}
```

색은 빨강, 초록, 파랑, 투명도(RGBA) 순서로 0에서 1 사이의 값으로 적는다. 화면이 색을 몇 비트로 나타내든 상관없이 같은 코드를 쓸 수 있도록 정규화한 것이다. 8비트라면 1.0이 255가 된다.

## 공간 변환

DirectX에서는 보통 왼손 좌표계를 쓴다. x는 오른쪽, y는 위쪽, z는 화면 안쪽이다.

방 안에 사과가 있는 장면을 생각해 보자.

**로컬 공간(local space)**: 사과의 정점들은 사과의 중심을 원점으로 적혀 있다. 사과를 방 어디로 옮기든 중심에서 표면까지의 거리는 그대로다. 오브젝트 공간이라고도 한다.

**월드 공간(world space)**: 방에는 책상과 의자도 있다. 각자의 중심을 기준으로는 서로의 위치를 말할 수 없으니, 방을 기준으로 한 좌표로 옮긴다.

**뷰 공간(view space)**: 카메라를 원점으로 하고 바라보는 방향을 z축으로 한 좌표다. 카메라를 돌리면 사과의 월드 좌표는 그대로지만 뷰 공간의 좌표는 바뀐다. 카메라가 등을 돌리면 사과는 z가 음수인 곳에 놓인다.

**투영 공간(projection space)**: 뷰 공간의 물체를 2차원 화면에 비춘다. 시야각을 얼마로 할지, 원근 투영인지 직교 투영인지에 따라 결과가 달라진다. 멀리 있는 것이 작아지는 것이 이 단계에서 정해진다.

정점의 위치에 행렬을 하나씩 곱하면 공간이 바뀐다.

| 지금 | 곱하는 행렬 | 다음 |
| --- | --- | --- |
| 로컬 공간 | 월드 행렬 | 월드 공간 |
| 월드 공간 | 뷰 행렬 | 뷰 공간 |
| 뷰 공간 | 투영 행렬 | 투영 공간 |

앞의 정점 셰이더가 `mul`을 세 번 부르는 것이 바로 이 과정이다. 실제로는 세 행렬을 CPU에서 미리 곱해 하나로 넘기는 경우가 많다. 정점마다 세 번씩 곱하지 않아도 되기 때문이다.

뷰 행렬을 만드는 방법은 [뷰 변환 행렬 구하기](/view-transform/)에 정리했다.
