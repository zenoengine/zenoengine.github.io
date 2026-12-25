---
title: Deriving the view matrix
description: How to build a view matrix from the camera position and the point it looks at. Splitting it into two matrices makes the inverse easy.
date: 2018-01-07 00:09:00 +0900
updated: 2026-12-25
tags: [directx, graphics, math]
ref: view-transform
original: https://zenoahn.tistory.com/71
math: true
---

The view transform converts world space coordinates into **coordinates relative to the camera**. I follow the DirectX convention: a left-handed coordinate system and row vectors ($$\mathbf{p}' = \mathbf{p}M$$).

{% include fig/view-transform.svg %}

## From camera to world

Let $$Q$$ be the camera's position in world space, and let $$\mathbf{u}$$, $$\mathbf{v}$$ and $$\mathbf{w}$$ be the unit vectors pointing to the camera's right, up and forward.

To get the matrix that takes camera space coordinates to world space, just lay these values out as rows. You can check that multiplying the camera space x axis $$(1, 0, 0, 0)$$ by it gives $$\mathbf{u}$$, and multiplying the origin $$(0, 0, 0, 1)$$ gives $$Q$$.

$$
W = \begin{bmatrix}
u_x & u_y & u_z & 0 \\
v_x & v_y & v_z & 0 \\
w_x & w_y & w_z & 0 \\
Q_x & Q_y & Q_z & 1
\end{bmatrix}
$$

## From world to camera

What we want is the opposite direction, so we need the inverse of $$W$$.

A camera only rotates and moves and never changes size, so we can split it into $$W = RT$$ (rotate, then translate). Split this way, the inverse becomes easy.

- The inverse of the translation $$T$$ is a translation in the opposite direction.
- The inverse of the rotation $$R$$ is its transpose $$R^T$$, with rows and columns swapped. This is because the three axes are unit vectors perpendicular to each other.

$$
V = W^{-1} = (RT)^{-1} = T^{-1}R^{-1} = T^{-1}R^T
$$

$$
V = \begin{bmatrix}
1 & 0 & 0 & 0 \\
0 & 1 & 0 & 0 \\
0 & 0 & 1 & 0 \\
-Q_x & -Q_y & -Q_z & 1
\end{bmatrix}
\begin{bmatrix}
u_x & v_x & w_x & 0 \\
u_y & v_y & w_y & 0 \\
u_z & v_z & w_z & 0 \\
0 & 0 & 0 & 1
\end{bmatrix}
= \begin{bmatrix}
u_x & v_x & w_x & 0 \\
u_y & v_y & w_y & 0 \\
u_z & v_z & w_z & 0 \\
-Q \cdot \mathbf{u} & -Q \cdot \mathbf{v} & -Q \cdot \mathbf{w} & 1
\end{bmatrix}
$$

If you multiply a world point $$P$$ by this, the $$x$$ coordinate comes out as $$(P - Q) \cdot \mathbf{u}$$. It measures how far the vector from the camera to the point extends to the camera's right, so the meaning is plain to see.

## Finding the three axes

The camera position $$Q$$, the point it looks at $$F$$, and the world's up direction $$\mathbf{j} = (0, 1, 0)$$ are all you need to find the three axes.

$$
\mathbf{w} = \frac{F - Q}{\lVert F - Q \rVert}, \qquad
\mathbf{u} = \frac{\mathbf{j} \times \mathbf{w}}{\lVert \mathbf{j} \times \mathbf{w} \rVert}, \qquad
\mathbf{v} = \mathbf{w} \times \mathbf{u}
$$

- $$\mathbf{w}$$: the viewing direction, the camera's z axis
- $$\mathbf{u}$$: right, the camera's x axis. Watch the order of the cross product, because swapping it gives you left.
- $$\mathbf{v}$$: up, the camera's y axis

$$\mathbf{u}$$ **must be normalized**. Even though $$\mathbf{j}$$ and $$\mathbf{w}$$ are both unit vectors, the length of their cross product is less than 1 when they aren't perpendicular. That happens as soon as the camera looks even slightly up or down. $$\mathbf{w}$$ and $$\mathbf{u}$$, on the other hand, are perpendicular unit vectors, so $$\mathbf{v}$$ doesn't need normalizing.

If the camera looks straight up or down, $$\mathbf{j}$$ and $$\mathbf{w}$$ become parallel, the cross product is 0, and you can't find the axes. This is why the camera's pitch is limited to a little less than 90 degrees.

## With DirectXMath

There is a function that does the same calculation.

```cpp
XMMATRIX view = XMMatrixLookAtLH(position, target, up);
```

You need the formulas above when you want to use three axes you have already computed, or when you want to rotate the camera.

The transforms that come before and after this one are covered in [First steps with shaders](/en/easy-color-shaders/).
