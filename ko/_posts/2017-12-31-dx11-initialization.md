---
title: DirectX 11 (1) 초기화
description: 장치를 만들고, 4X MSAA와 교환 사슬, 깊이 버퍼, 뷰포트를 설정해 화면을 지우기까지의 전체 코드.
date: 2017-12-31 17:37:00 +0900
updated: 2026-12-25
tags: [directx, graphics]
ref: dx11-initialization
original: https://zenoahn.tistory.com/70
---

Direct3D 11을 쓰려면 먼저 여러 객체를 만들고 연결해야 한다. 순서는 이렇다.

1. 장치(`ID3D11Device`)와 장치 문맥(`ID3D11DeviceContext`)을 만든다.
2. 4X MSAA의 품질 수준을 확인한다.
3. 교환 사슬의 특성을 `DXGI_SWAP_CHAIN_DESC`에 채운다.
4. 장치를 만든 `IDXGIFactory`를 찾아 교환 사슬을 만든다.
5. 후면 버퍼의 렌더 대상 뷰를 만든다.
6. 깊이·스텐실 버퍼와 그 뷰를 만든다.
7. 두 뷰를 파이프라인의 출력에 묶는다.
8. 뷰포트를 설정한다.

용어는 [DirectX 11 (0) 기본 지식](/dx11-fundamentals/)에 정리해 두었다.

> 처음 쓴 코드에는 포인터를 잘못 넘긴 곳과 빠진 단계가 있었다. 옮기면서 모두 고치고, COM 객체를 직접 `Release`하던 부분은 `ComPtr`로 바꿨다. 창을 만드는 코드는 뺐다.
{: .note}

## 준비

```cpp
#include <windows.h>
#include <d3d11.h>
#include <dxgi.h>
#include <wrl/client.h>
#include <iterator>
#include <stdexcept>
#pragma comment(lib, "d3d11.lib")
#pragma comment(lib, "dxgi.lib")

using Microsoft::WRL::ComPtr;

void check(HRESULT hr) {
    if (FAILED(hr)) throw std::runtime_error("Direct3D 호출 실패");
}

class Renderer {
public:
    Renderer(HWND window, UINT width, UINT height) {
        createDevice();
        createSwapChain(window, width, height);
        createViews(width, height);
    }
    void render();

private:
    void createDevice();
    void createSwapChain(HWND window, UINT width, UINT height);
    void createViews(UINT width, UINT height);

    ComPtr<ID3D11Device> device;
    ComPtr<ID3D11DeviceContext> context;
    ComPtr<IDXGISwapChain> swapChain;
    ComPtr<ID3D11RenderTargetView> renderTarget;
    ComPtr<ID3D11DepthStencilView> depthStencil;
    DXGI_SAMPLE_DESC sample = {1, 0};
};
```

## 1. 장치와 장치 문맥

**장치**는 버퍼나 텍스처 같은 자원을 만들고, **장치 문맥**은 만든 것을 파이프라인에 묶고 그리기 명령을 내린다.

```cpp
void Renderer::createDevice() {
    UINT flags = 0;
#ifdef _DEBUG
    flags |= D3D11_CREATE_DEVICE_DEBUG;
#endif

    const D3D_FEATURE_LEVEL levels[] = {D3D_FEATURE_LEVEL_11_1, D3D_FEATURE_LEVEL_11_0};
    D3D_FEATURE_LEVEL level;

    check(D3D11CreateDevice(
        nullptr,                        // 기본 그래픽 카드
        D3D_DRIVER_TYPE_HARDWARE,       // 하드웨어 가속
        nullptr,                        // 소프트웨어 구동기를 쓸 때만 지정한다
        flags,
        levels, static_cast<UINT>(std::size(levels)),   // 앞에서부터 되는 것을 고른다
        D3D11_SDK_VERSION,
        &device, &level, &context));
}
```

디버그 계층(`D3D11_CREATE_DEVICE_DEBUG`)은 꼭 켜 두는 것이 좋다. 잘못 쓴 곳을 출력 창에 자세히 알려 준다. 장치를 만드는 데 실패한다면 Windows 설정의 **선택적 기능**에서 **그래픽 도구**를 설치한다.

## 2~4. 교환 사슬

```cpp
void Renderer::createSwapChain(HWND window, UINT width, UINT height) {
    const DXGI_FORMAT format = DXGI_FORMAT_R8G8B8A8_UNORM;

    // 2. 4X MSAA의 품질 수준
    UINT quality = 0;
    check(device->CheckMultisampleQualityLevels(format, 4, &quality));
    sample = {4, quality - 1};

    // 3. 교환 사슬의 특성
    DXGI_SWAP_CHAIN_DESC desc = {};
    desc.BufferDesc.Width = width;
    desc.BufferDesc.Height = height;
    desc.BufferDesc.Format = format;
    desc.SampleDesc = sample;
    desc.BufferUsage = DXGI_USAGE_RENDER_TARGET_OUTPUT;
    desc.BufferCount = 1;                           // 후면 버퍼 하나, 이중 버퍼링
    desc.OutputWindow = window;
    desc.Windowed = TRUE;
    desc.SwapEffect = DXGI_SWAP_EFFECT_DISCARD;

    // 4. 장치를 만든 팩토리를 찾아서 만든다
    ComPtr<IDXGIDevice> dxgiDevice;
    ComPtr<IDXGIAdapter> adapter;
    ComPtr<IDXGIFactory> factory;
    check(device.As(&dxgiDevice));
    check(dxgiDevice->GetAdapter(&adapter));
    check(adapter->GetParent(IID_PPV_ARGS(&factory)));
    check(factory->CreateSwapChain(device.Get(), &desc, &swapChain));
}
```

교환 사슬은 **장치를 만들 때 쓰인 바로 그 팩토리**로 만들어야 한다. `CreateDXGIFactory`로 새로 만든 팩토리를 쓰면 문제가 생긴다. 그래서 장치 → 어댑터(그래픽 카드) → 팩토리 순서로 거슬러 올라간다.

후면 버퍼의 형식은 보통 `R8G8B8A8_UNORM`이다. 일반 모니터는 색마다 8비트까지만 보여 주므로 더 정밀하게 잡아도 소용없다. 알파 8비트는 화면에 나오지 않지만 특수 효과에 쓸 수 있다.

> 지금 새로 만든다면 `DXGI_SWAP_EFFECT_FLIP_DISCARD`가 권장된다. 창 모드에서 복사가 줄어 더 빠르다. 다만 이 방식의 후면 버퍼에는 MSAA를 직접 쓸 수 없다. `BufferCount`를 2 이상, 표본 개수를 1로 두고, MSAA 텍스처에 따로 그린 다음 `ResolveSubresource`로 옮긴다. 여기서는 책과 같은 옛 방식을 따랐다.
{: .note}

## 5~8. 뷰와 뷰포트

```cpp
void Renderer::createViews(UINT width, UINT height) {
    // 5. 후면 버퍼의 렌더 대상 뷰
    ComPtr<ID3D11Texture2D> backBuffer;
    check(swapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer)));
    check(device->CreateRenderTargetView(backBuffer.Get(), nullptr, &renderTarget));

    // 6. 깊이·스텐실 버퍼도 2차원 텍스처다
    D3D11_TEXTURE2D_DESC desc = {};
    desc.Width = width;
    desc.Height = height;
    desc.MipLevels = 1;
    desc.ArraySize = 1;
    desc.Format = DXGI_FORMAT_D24_UNORM_S8_UINT;
    desc.SampleDesc = sample;                       // 후면 버퍼와 같아야 한다
    desc.Usage = D3D11_USAGE_DEFAULT;               // GPU만 읽고 쓴다
    desc.BindFlags = D3D11_BIND_DEPTH_STENCIL;

    ComPtr<ID3D11Texture2D> depthBuffer;
    check(device->CreateTexture2D(&desc, nullptr, &depthBuffer));
    check(device->CreateDepthStencilView(depthBuffer.Get(), nullptr, &depthStencil));

    // 7. 파이프라인의 출력에 묶는다
    context->OMSetRenderTargets(1, renderTarget.GetAddressOf(), depthStencil.Get());

    // 8. 뷰포트
    D3D11_VIEWPORT viewport = {};
    viewport.Width = static_cast<float>(width);
    viewport.Height = static_cast<float>(height);
    viewport.MinDepth = 0.0f;
    viewport.MaxDepth = 1.0f;
    context->RSSetViewports(1, &viewport);
}
```

텍스처의 용도(`Usage`)는 누가 읽고 쓰는지에 따라 고른다.

| 값 | GPU | CPU | 쓰임 |
| --- | --- | --- | --- |
| `DEFAULT` | 읽기, 쓰기 | 접근 못 함 | 렌더 대상, 깊이 버퍼 |
| `IMMUTABLE` | 읽기 | 만들 때만 | 바뀌지 않는 텍스처와 정점 |
| `DYNAMIC` | 읽기 | 쓰기 | 프레임마다 바뀌는 상수, 파티클 |
| `STAGING` | 복사만 | 읽기, 쓰기 | GPU의 결과를 CPU로 가져올 때 |

`DYNAMIC`과 `STAGING`은 CPU와 GPU 사이에 데이터를 주고받아 느리므로 필요할 때만 쓴다.

뷰포트는 후면 버퍼의 어느 영역에 그릴지 정한다. 화면을 나눠 2인용으로 만들거나, 에디터에서 창의 일부에만 장면을 그릴 때 바꾼다.

## 화면 지우기

여기까지 됐다면 프레임마다 화면을 지우고 제시하는 것으로 확인해 볼 수 있다.

```cpp
void Renderer::render() {
    const float color[] = {0.1f, 0.2f, 0.4f, 1.0f};
    context->ClearRenderTargetView(renderTarget.Get(), color);
    context->ClearDepthStencilView(depthStencil.Get(),
                                   D3D11_CLEAR_DEPTH | D3D11_CLEAR_STENCIL, 1.0f, 0);

    // 여기서 그린다

    check(swapChain->Present(1, 0));    // 1이면 모니터 주사율에 맞춘다
}
```

창의 크기가 바뀌면 5~8을 다시 해야 한다. 렌더 대상 뷰와 깊이 버퍼를 먼저 놓아준 다음 `ResizeBuffers`를 부르고, 새 크기로 뷰를 만든다. 뷰가 하나라도 남아 있으면 `ResizeBuffers`가 실패한다.
