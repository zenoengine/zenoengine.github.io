---
title: "First steps with shaders: vertex and pixel shaders"
description: Notes from an introductory shader book. The 3D pipeline, space transforms, and the simplest shader, one that paints everything red.
date: 2017-03-15 21:57:00 +0900
updated: 2026-12-25
tags: [directx, graphics]
ref: easy-color-shaders
original: https://zenoahn.tistory.com/51
---

These are my notes from studying a Korean introductory shader programming book by Pope Kim (Hanbit Media). It is a really well-written book.

## What a shader is

A shader is a **function that decides the position and color** of the pixels that end up on screen. It runs on the GPU.

A simplified 3D pipeline looks like this.

| Stage | What it does | Who does it |
| --- | --- | --- |
| Vertex data | Positions, colors and so on of the points that make up a model | Prepared on the CPU |
| Vertex shader | Computes where on screen each vertex goes | You write it |
| Rasterizer | Finds the pixels a triangle covers | Hardware |
| Pixel shader | Decides the color of a pixel | You write it |
| Screen | | |

The vertex shader is called once per vertex, and the pixel shader once per pixel.

## The vertex shader

The most important job of a vertex shader is to compute the position of the vertex.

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

- `float4`: a vector of four floats (x, y, z, w)
- `float4x4`: a 4×4 matrix

### Semantics

The part at the end, like `: POSITION`, is a semantic. Think of it as a tag that says what the value is. `POSITION` means "put the position from the vertex buffer into this variable".

> The book is based on DirectX 9, so it uses `POSITION` for the vertex shader output and `COLOR` for the pixel shader output. Since DirectX 10 these are `SV_Position` and `SV_Target`, so I changed the code to match.
{: .note}

### Global variables and parameters

Variables declared outside the function, like the three matrices, are shared by all vertices, while `input` is different for each vertex. The CPU sets the global variables once, and `input` comes from the vertex buffer.

## The pixel shader

The most important job of a pixel shader is to return a color. This one paints every pixel red.

```hlsl
float4 ps_main() : SV_Target {
    return float4(1.0f, 0.0f, 0.0f, 1.0f);
}
```

Colors are written in the order red, green, blue, alpha (RGBA), with values from 0 to 1. They are normalized so that the same code works no matter how many bits the display uses for color. With 8 bits, 1.0 becomes 255.

## Space transforms

DirectX usually uses a left-handed coordinate system: x points right, y points up, and z points into the screen.

Picture a scene with an apple in a room.

**Local space**: the apple's vertices are written with the center of the apple as the origin. Wherever you move the apple in the room, the distance from its center to its surface stays the same. This is also called object space.

**World space**: the room also has a desk and a chair. You can't describe where they are relative to each other when each uses its own center, so you convert to coordinates based on the room.

**View space**: the camera is the origin and the direction it looks in is the z axis. If you turn the camera, the apple's world coordinates stay the same, but its view space coordinates change. If the camera turns its back on the apple, the apple ends up where z is negative.

**Projection space**: objects in view space are projected onto a 2D screen. The result depends on the field of view and on whether the projection is perspective or orthographic. This is the stage that makes distant things smaller.

Multiplying the vertex position by one matrix after another moves it from space to space.

| From | Multiply by | To |
| --- | --- | --- |
| Local space | World matrix | World space |
| World space | View matrix | View space |
| View space | Projection matrix | Projection space |

This is exactly what the three `mul` calls in the vertex shader above do. In practice, the three matrices are often multiplied on the CPU beforehand and passed as one, so that you don't need three multiplications for every vertex.

How to build the view matrix is covered in [Deriving the view matrix](/en/view-transform/).
