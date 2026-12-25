---
title: "DirectX 11 (0): the fundamentals"
description: Terms to know before starting Direct3D 11, from COM, texture formats and the swap chain to depth buffers, resource views and multisampling.
date: 2017-12-31 01:45:00 +0900
updated: 2026-12-25
tags: [directx, graphics]
ref: dx11-fundamentals
original: https://zenoahn.tistory.com/69
---

These are my notes from reading *Introduction to 3D Game Programming with DirectX 11* by Frank Luna.

## Direct3D

Direct3D is an API that lets an application use graphics hardware to draw 3D scenes. For example, you issue the command to clear the screen to a single color with `ID3D11DeviceContext::ClearRenderTargetView`.

In DirectX 9 you had to check, one by one, whether the graphics card supported the features you wanted to use. In 11 you rarely have to, because a device that claims Direct3D 11 support must have the whole defined set of features, with a few exceptions.

## COM

COM (Component Object Model) is the technology that keeps DirectX compatible across versions and usable from several languages. As a user, this is about all you need to know.

- Names start with a capital `I`, and everything inherits from `IUnknown`.
- You don't create objects with `new`. You get them from dedicated functions or from methods of other COM objects.
- You don't destroy them with `delete`. You call `Release` when you are done. The object disappears by itself when its reference count reaches 0.

It is easy to forget `Release`, so these days people use the smart pointer `Microsoft::WRL::ComPtr`.

## Textures and data formats

The word texture makes you think of an image, but it is really closer to an array of elements. The elements don't have to hold colors either. Normal mapping stores 3D vectors in them, and a depth buffer stores depths.

There are differences from a plain array. A texture can have mipmaps of several sizes, and the GPU can filter and multisample it.

You can't store just any data. You have to pick from a set of formats.

| Format | What one element holds |
| --- | --- |
| `DXGI_FORMAT_R32G32B32_FLOAT` | Three 32-bit floats |
| `DXGI_FORMAT_R16G16B16A16_UNORM` | Four 16-bit values, read as 0 to 1 |
| `DXGI_FORMAT_R32G32_UINT` | Two unsigned 32-bit integers |
| `DXGI_FORMAT_R8G8B8A8_UNORM` | Four 8-bit values, read as 0 to 1 |
| `DXGI_FORMAT_R8G8B8A8_SNORM` | Four 8-bit values, read as -1 to 1 |
| `DXGI_FORMAT_R8G8B8A8_SINT` | Four 8-bit integers, -128 to 127 |
| `DXGI_FORMAT_R8G8B8A8_UINT` | Four 8-bit integers, 0 to 255 |

Some formats end in `TYPELESS`. These only reserve the memory, and you decide how to interpret it later, when you bind it to the pipeline. It is similar to `reinterpret_cast` in C++.

## The swap chain and page flipping

If the screen is visible while it is still being drawn, it flickers. So you use two textures. The front buffer holds the finished picture and is shown on screen, while the next scene is drawn to the back buffer, which is not visible. When the drawing is done, the two switch roles.

{% include fig/swap-chain.svg %}

The two buffers together form the swap chain. Using two buffers is called double buffering, and switching their roles is called presenting.

Tearing, where the upper and lower parts of the picture don't line up, happens when the buffers are swapped while the monitor is in the middle of drawing the screen. You can prevent it by presenting in step with the monitor's refresh rate (vsync).

## The depth buffer

The depth buffer is a texture that stores, for each pixel, **how far it is from the camera**. When a new pixel is drawn, its depth is compared with the stored one, and the color and depth are updated only if the new pixel is closer. That way, whatever order you draw objects in, the ones in front end up in front.

| Format | Contents |
| --- | --- |
| `DXGI_FORMAT_D32_FLOAT` | 32-bit float depth |
| `DXGI_FORMAT_D24_UNORM_S8_UINT` | 24-bit depth (0 to 1), 8-bit stencil |
| `DXGI_FORMAT_D16_UNORM` | 16-bit depth (0 to 1) |
| `DXGI_FORMAT_D32_FLOAT_S8X24_UINT` | 32-bit float depth, 8-bit stencil, 24 unused bits |

A stencil buffer is always created as part of the depth buffer. So "depth/stencil buffer" is the more accurate name.

## Resource views

You don't bind a texture to the pipeline directly. You create a **resource view**, which says how the texture will be used, and bind that.

If you want to draw into a texture and then read the result in a shader, list both uses when you create the texture.

```cpp
desc.BindFlags = D3D11_BIND_RENDER_TARGET | D3D11_BIND_SHADER_RESOURCE;
```

Then create one render target view (`ID3D11RenderTargetView`) and one shader resource view (`ID3D11ShaderResourceView`). You can't create a view for a use that isn't in the flags.

A resource view does two things.

- It tells Direct3D how the resource will be used.
- If the resource was created as `TYPELESS`, it sets the actual format.

Type checking is done when the view is created, so there is less to do when binding. The runtime can optimize access when the format is fully specified, so use `TYPELESS` only when you really need it.

## Multisampling

Slanted lines that look like stairs are called aliasing. Splitting each pixel into several samples reduces it.

{% include fig/msaa.svg %}

**Supersampling**: draw the picture at twice the width and twice the height, then average every four pixels to bring it back to the original size. This step is called a resolve. Both the color calculations and the memory cost four times as much.

**Multisampling (MSAA)**: compute the color **only once**, at the pixel center, and give it to the samples that are covered by the triangle and also pass the depth test. Memory still costs four times as much, but the most expensive part, the color calculation, is done only once, so it is much cheaper.

In exchange, multisampling only smooths the edges of triangles. It can't fix aliasing that textures or shaders cause **inside** a triangle, because the color is computed only once. On quality alone, supersampling is more accurate.

### Using it in Direct3D

```cpp
typedef struct DXGI_SAMPLE_DESC {
    UINT Count;         // how many samples to use per pixel
    UINT Quality;       // quality level. The meaning depends on the hardware
} DXGI_SAMPLE_DESC;
```

The available quality levels depend on the format and the sample count. You find them with `CheckMultisampleQualityLevels`.

```cpp
UINT levels = 0;
device->CheckMultisampleQualityLevels(DXGI_FORMAT_R8G8B8A8_UNORM, 4, &levels);
// valid Quality values are 0 to levels - 1
```

You can ask for up to 32 samples (`D3D11_MAX_MULTISAMPLE_SAMPLE_COUNT`), but because of the cost, 4 or 8 is typical. Every device that supports Direct3D 11 supports 4X. To turn multisampling off, set `Count` to 1 and `Quality` to 0.

The back buffer and the depth buffer must have the same `DXGI_SAMPLE_DESC`.

## Feature levels

A feature level is a set of features that a graphics card supports. When you create the device, you pass the levels you want as an array, and Direct3D checks them from the front and picks the first one that is supported. So list the highest level first. This lets your program run at level 10 or 9 even if the user's graphics card doesn't support 11.

Next: [DirectX 11 (1): initialization](/en/dx11-initialization/)
