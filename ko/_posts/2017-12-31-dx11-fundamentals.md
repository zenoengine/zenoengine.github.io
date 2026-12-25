---
title: DirectX 11 (0) 기본 지식
description: COM, 텍스처 형식, 교환 사슬, 깊이 버퍼, 자원 뷰, 다중 표본화까지 Direct3D 11을 시작하기 전에 알아 둘 용어.
date: 2017-12-31 01:45:00 +0900
updated: 2026-12-25
tags: [directx, graphics]
ref: dx11-fundamentals
original: https://zenoahn.tistory.com/69
---

『DirectX 11을 이용한 3D 게임 프로그래밍 입문』(프랭크 루나)을 읽고 정리했다. 용어는 책의 번역을 따르고 원어를 함께 적었다.

## Direct3D

Direct3D는 응용 프로그램이 그래픽 하드웨어를 써서 3차원 장면을 그리게 해 주는 API다. 예를 들어 화면을 한 색으로 지우라는 명령은 `ID3D11DeviceContext::ClearRenderTargetView`로 전달한다.

DirectX 9에서는 쓰려는 기능을 그래픽 카드가 지원하는지 일일이 확인해야 했다. 11에서는 그럴 필요가 거의 없다. Direct3D 11을 지원하는 장치라고 하려면 몇 가지 예외를 빼고 정해진 기능을 모두 갖춰야 하기 때문이다.

## COM

COM(Component Object Model)은 DirectX가 버전이 올라가도 호환되고, 여러 언어에서 쓸 수 있게 해 주는 기술이다. 쓰는 입장에서는 다음 정도만 알면 된다.

- 이름이 대문자 `I`로 시작하고, 모두 `IUnknown`을 상속한다.
- `new`로 만들지 않는다. 전용 함수나 다른 COM 객체의 메서드로 얻는다.
- `delete`로 지우지 않는다. 다 쓰면 `Release`를 부른다. 참조 횟수가 0이 되면 스스로 사라진다.

`Release`를 빠뜨리기 쉬우니 요즘은 스마트 포인터인 `Microsoft::WRL::ComPtr`을 쓴다.

## 텍스처와 자료 형식

텍스처(texture)라고 하면 이미지를 떠올리지만, 사실은 원소가 줄지어 있는 배열에 가깝다. 원소에 꼭 색을 담아야 하는 것도 아니다. 법선 매핑에서는 3차원 벡터를 담고, 깊이 버퍼에서는 깊이를 담는다.

단순한 배열과 다른 점도 있다. 여러 크기의 밉맵을 가질 수 있고, GPU가 필터링이나 다중 표본화를 해 준다.

아무 자료나 담을 수 있는 것은 아니고 정해진 형식 중에서 골라야 한다.

| 형식 | 원소 하나의 구성 |
| --- | --- |
| `DXGI_FORMAT_R32G32B32_FLOAT` | 32비트 실수 세 개 |
| `DXGI_FORMAT_R16G16B16A16_UNORM` | 16비트 네 개, 0~1로 해석 |
| `DXGI_FORMAT_R32G32_UINT` | 부호 없는 32비트 정수 두 개 |
| `DXGI_FORMAT_R8G8B8A8_UNORM` | 8비트 네 개, 0~1로 해석 |
| `DXGI_FORMAT_R8G8B8A8_SNORM` | 8비트 네 개, -1~1로 해석 |
| `DXGI_FORMAT_R8G8B8A8_SINT` | 8비트 정수 네 개, -128~127 |
| `DXGI_FORMAT_R8G8B8A8_UINT` | 8비트 정수 네 개, 0~255 |

`TYPELESS`로 끝나는 형식도 있다. 메모리만 잡아 두고, 어떻게 해석할지는 나중에 파이프라인에 묶을 때 정한다. C++의 `reinterpret_cast`와 비슷하다.

## 교환 사슬과 페이지 전환

그리는 도중의 화면이 보이면 깜빡임이 생긴다. 그래서 텍스처를 두 장 쓴다. 화면에는 다 그린 전면 버퍼(front buffer)를 보여 주고, 다음 장면은 보이지 않는 후면 버퍼(back buffer)에 그린다. 다 그리면 둘의 역할을 바꾼다.

{% include fig/swap-chain.svg %}

두 버퍼가 이루는 것이 교환 사슬(swap chain)이고, 버퍼를 두 개 쓰는 것을 이중 버퍼링(double buffering), 역할을 바꾸는 것을 제시(present)라고 한다.

화면이 위아래로 어긋나 보이는 찢어짐(tearing)은 모니터가 화면을 그리는 도중에 버퍼를 바꿀 때 생긴다. 모니터의 주사율에 맞춰 제시하면(vsync) 막을 수 있다.

## 깊이 버퍼

깊이 버퍼(depth buffer)는 픽셀마다 **카메라에서 얼마나 떨어져 있는지**를 담는 텍스처다. 새 픽셀을 그릴 때 저장된 깊이와 비교해서 더 가까울 때만 색과 깊이를 갱신한다. 덕분에 물체를 어떤 순서로 그려도 앞뒤가 맞게 나온다.

| 형식 | 구성 |
| --- | --- |
| `DXGI_FORMAT_D32_FLOAT` | 깊이 32비트 실수 |
| `DXGI_FORMAT_D24_UNORM_S8_UINT` | 깊이 24비트(0~1), 스텐실 8비트 |
| `DXGI_FORMAT_D16_UNORM` | 깊이 16비트(0~1) |
| `DXGI_FORMAT_D32_FLOAT_S8X24_UINT` | 깊이 32비트 실수, 스텐실 8비트, 쓰지 않는 24비트 |

스텐실 버퍼(stencil buffer)를 쓸 때는 반드시 깊이 버퍼에 붙여서 만든다. 그래서 깊이·스텐실 버퍼라고 부르는 것이 더 정확하다.

## 자원 뷰

텍스처를 파이프라인에 직접 묶지 않는다. 어떤 용도로 쓸지 정한 **자원 뷰(resource view)**를 만들어 그것을 묶는다.

그림을 그려 넣은 다음 그 결과를 셰이더에서 읽고 싶다면, 텍스처를 만들 때 두 용도를 모두 적어 둔다.

```cpp
desc.BindFlags = D3D11_BIND_RENDER_TARGET | D3D11_BIND_SHADER_RESOURCE;
```

그리고 렌더 대상 뷰(`ID3D11RenderTargetView`)와 셰이더 자원 뷰(`ID3D11ShaderResourceView`)를 하나씩 만든다. 플래그에 적지 않은 용도의 뷰는 만들 수 없다.

자원 뷰가 하는 일은 두 가지다.

- 자원을 어떤 용도로 쓸지 Direct3D에 알려 준다.
- `TYPELESS`로 만든 자원이라면 실제 형식을 정한다.

형식 검사를 뷰를 만들 때 해 두기 때문에 묶을 때는 할 일이 적다. 형식을 완전히 정해 두면 런타임이 접근을 최적화할 수 있으므로, `TYPELESS`는 꼭 필요할 때만 쓴다.

## 다중 표본화

비스듬한 선이 계단처럼 보이는 현상을 앨리어싱(aliasing)이라고 한다. 픽셀 하나를 여러 표본으로 나누면 줄일 수 있다.

{% include fig/msaa.svg %}

**초과 표본화(supersampling)**: 화면을 가로와 세로 두 배로 크게 그린 다음, 네 픽셀의 평균을 내어 원래 크기로 줄인다. 이렇게 줄이는 것을 환원(resolve)이라고 한다. 색 계산과 메모리가 모두 네 배로 든다.

**다중 표본화(multisampling, MSAA)**: 색은 픽셀 중심에서 **한 번만** 계산하고, 삼각형이 덮고 있고 깊이 판정도 통과한 표본에 그 색을 나누어 준다. 메모리는 똑같이 네 배지만, 가장 비싼 색 계산을 한 번만 하므로 훨씬 싸다.

대신 다중 표본화는 삼각형의 가장자리만 매끄럽게 한다. 텍스처나 셰이더 때문에 삼각형 **안쪽**에 생기는 앨리어싱은 색을 한 번만 계산하므로 해결하지 못한다. 품질만 보면 초과 표본화가 더 정확하다.

### Direct3D에서 쓰기

```cpp
typedef struct DXGI_SAMPLE_DESC {
    UINT Count;         // 픽셀마다 표본 몇 개를 쓸지
    UINT Quality;       // 품질 수준. 뜻은 하드웨어마다 다르다
} DXGI_SAMPLE_DESC;
```

쓸 수 있는 품질 수준은 형식과 표본 개수에 따라 다르고, `CheckMultisampleQualityLevels`로 알아낸다.

```cpp
UINT levels = 0;
device->CheckMultisampleQualityLevels(DXGI_FORMAT_R8G8B8A8_UNORM, 4, &levels);
// 쓸 수 있는 Quality는 0부터 levels - 1까지
```

표본은 최대 32개(`D3D11_MAX_MULTISAMPLE_SAMPLE_COUNT`)까지 정할 수 있지만 비용 때문에 보통 4개나 8개를 쓴다. Direct3D 11을 지원하는 장치는 모두 4X를 지원한다. 쓰지 않으려면 `Count`를 1, `Quality`를 0으로 둔다.

후면 버퍼와 깊이 버퍼의 `DXGI_SAMPLE_DESC`는 반드시 같아야 한다.

## 기능 수준

기능 수준(feature level)은 그래픽 카드가 지원하는 기능의 묶음이다. 장치를 만들 때 원하는 수준을 배열로 넘기면, Direct3D가 앞에서부터 차례로 확인해 처음으로 지원되는 것을 고른다. 그래서 높은 수준부터 적는다. 사용자의 그래픽 카드가 11을 지원하지 않더라도 10이나 9 수준으로 실행하게 만들 수 있다.

다음 글: [DirectX 11 (1) 초기화](/dx11-initialization/)
