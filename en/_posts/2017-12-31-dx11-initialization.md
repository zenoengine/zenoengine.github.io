---
title: "DirectX 11 (1): initialization"
description: "Complete code from creating the device to clearing the screen: 4X MSAA, the swap chain, the depth buffer and the viewport."
date: 2017-12-31 17:37:00 +0900
updated: 2026-12-25
tags: [directx, graphics]
ref: dx11-initialization
original: https://zenoahn.tistory.com/70
---

Before you can use Direct3D 11, you have to create several objects and connect them. The order is as follows.

1. Create the device (`ID3D11Device`) and the device context (`ID3D11DeviceContext`).
2. Check the quality levels for 4X MSAA.
3. Describe the swap chain in a `DXGI_SWAP_CHAIN_DESC`.
4. Find the `IDXGIFactory` that created the device, and create the swap chain with it.
5. Create a render target view of the back buffer.
6. Create the depth/stencil buffer and its view.
7. Bind the two views to the output of the pipeline.
8. Set the viewport.

The terms are explained in [DirectX 11 (0): the fundamentals](/en/dx11-fundamentals/).

> The code I originally wrote passed some pointers incorrectly and was missing a step. I fixed all of that when I moved the post here, and replaced the manual `Release` calls on COM objects with `ComPtr`. The code that creates the window is left out.
{: .note}

## Setup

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
    if (FAILED(hr)) throw std::runtime_error("Direct3D call failed");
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

## 1. The device and device context

The **device** creates resources such as buffers and textures. The **device context** binds them to the pipeline and issues draw commands.

```cpp
void Renderer::createDevice() {
    UINT flags = 0;
#ifdef _DEBUG
    flags |= D3D11_CREATE_DEVICE_DEBUG;
#endif

    const D3D_FEATURE_LEVEL levels[] = {D3D_FEATURE_LEVEL_11_1, D3D_FEATURE_LEVEL_11_0};
    D3D_FEATURE_LEVEL level;

    check(D3D11CreateDevice(
        nullptr,                        // default graphics card
        D3D_DRIVER_TYPE_HARDWARE,       // hardware acceleration
        nullptr,                        // only set when using a software driver
        flags,
        levels, static_cast<UINT>(std::size(levels)),   // picks the first one that works
        D3D11_SDK_VERSION,
        &device, &level, &context));
}
```

I strongly recommend turning on the debug layer (`D3D11_CREATE_DEVICE_DEBUG`). It describes your mistakes in detail in the Output window. If creating the device fails, install **Graphics Tools** from **Optional features** in Windows Settings.

## 2–4. The swap chain

```cpp
void Renderer::createSwapChain(HWND window, UINT width, UINT height) {
    const DXGI_FORMAT format = DXGI_FORMAT_R8G8B8A8_UNORM;

    // 2. quality levels for 4X MSAA
    UINT quality = 0;
    check(device->CheckMultisampleQualityLevels(format, 4, &quality));
    sample = {4, quality - 1};

    // 3. describe the swap chain
    DXGI_SWAP_CHAIN_DESC desc = {};
    desc.BufferDesc.Width = width;
    desc.BufferDesc.Height = height;
    desc.BufferDesc.Format = format;
    desc.SampleDesc = sample;
    desc.BufferUsage = DXGI_USAGE_RENDER_TARGET_OUTPUT;
    desc.BufferCount = 1;                           // one back buffer, double buffering
    desc.OutputWindow = window;
    desc.Windowed = TRUE;
    desc.SwapEffect = DXGI_SWAP_EFFECT_DISCARD;

    // 4. find the factory that created the device and use it
    ComPtr<IDXGIDevice> dxgiDevice;
    ComPtr<IDXGIAdapter> adapter;
    ComPtr<IDXGIFactory> factory;
    check(device.As(&dxgiDevice));
    check(dxgiDevice->GetAdapter(&adapter));
    check(adapter->GetParent(IID_PPV_ARGS(&factory)));
    check(factory->CreateSwapChain(device.Get(), &desc, &swapChain));
}
```

The swap chain must be created with **the same factory that was used to create the device**. Using a new factory from `CreateDXGIFactory` causes problems. That is why the code works its way back from the device to the adapter (the graphics card) to the factory.

The back buffer format is usually `R8G8B8A8_UNORM`. Ordinary monitors only show up to 8 bits per color, so extra precision is of no use. The 8 bits of alpha don't appear on screen, but you can use them for special effects.

> For new code, `DXGI_SWAP_EFFECT_FLIP_DISCARD` is recommended. It is faster in windowed mode because it copies less. However, you can't use MSAA directly on its back buffers. Set `BufferCount` to 2 or more and the sample count to 1, draw to a separate MSAA texture, and copy the result over with `ResolveSubresource`. Here I followed the older approach, as in the book.
{: .note}

## 5–8. Views and the viewport

```cpp
void Renderer::createViews(UINT width, UINT height) {
    // 5. render target view of the back buffer
    ComPtr<ID3D11Texture2D> backBuffer;
    check(swapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer)));
    check(device->CreateRenderTargetView(backBuffer.Get(), nullptr, &renderTarget));

    // 6. the depth/stencil buffer is a 2D texture too
    D3D11_TEXTURE2D_DESC desc = {};
    desc.Width = width;
    desc.Height = height;
    desc.MipLevels = 1;
    desc.ArraySize = 1;
    desc.Format = DXGI_FORMAT_D24_UNORM_S8_UINT;
    desc.SampleDesc = sample;                       // must match the back buffer
    desc.Usage = D3D11_USAGE_DEFAULT;               // only the GPU reads and writes it
    desc.BindFlags = D3D11_BIND_DEPTH_STENCIL;

    ComPtr<ID3D11Texture2D> depthBuffer;
    check(device->CreateTexture2D(&desc, nullptr, &depthBuffer));
    check(device->CreateDepthStencilView(depthBuffer.Get(), nullptr, &depthStencil));

    // 7. bind them to the output of the pipeline
    context->OMSetRenderTargets(1, renderTarget.GetAddressOf(), depthStencil.Get());

    // 8. viewport
    D3D11_VIEWPORT viewport = {};
    viewport.Width = static_cast<float>(width);
    viewport.Height = static_cast<float>(height);
    viewport.MinDepth = 0.0f;
    viewport.MaxDepth = 1.0f;
    context->RSSetViewports(1, &viewport);
}
```

Choose a texture's `Usage` by who reads and writes it.

| Value | GPU | CPU | Used for |
| --- | --- | --- | --- |
| `DEFAULT` | Read, write | No access | Render targets, depth buffers |
| `IMMUTABLE` | Read | Only at creation | Textures and vertices that never change |
| `DYNAMIC` | Read | Write | Constants that change every frame, particles |
| `STAGING` | Copy only | Read, write | Bringing GPU results back to the CPU |

`DYNAMIC` and `STAGING` are slow because data travels between the CPU and the GPU, so use them only when you need them.

The viewport sets which area of the back buffer to draw to. You change it to split the screen for two players, or to draw the scene in only part of an editor window.

## Clearing the screen

Once you have this much, you can check that it works by clearing the screen and presenting it every frame.

```cpp
void Renderer::render() {
    const float color[] = {0.1f, 0.2f, 0.4f, 1.0f};
    context->ClearRenderTargetView(renderTarget.Get(), color);
    context->ClearDepthStencilView(depthStencil.Get(),
                                   D3D11_CLEAR_DEPTH | D3D11_CLEAR_STENCIL, 1.0f, 0);

    // draw here

    check(swapChain->Present(1, 0));    // 1 syncs to the monitor's refresh rate
}
```

When the window size changes, you have to redo steps 5 to 8. Release the render target view and the depth buffer first, call `ResizeBuffers`, then create the views at the new size. If even one view is still alive, `ResizeBuffers` fails.
