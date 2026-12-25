---
title: 뷰 변환 행렬 구하기
description: 카메라의 위치와 바라보는 곳에서 뷰 행렬을 만드는 과정. 행렬 두 개로 나누어 역행렬을 쉽게 구합니다.
date: 2018-01-07 00:09:00 +0900
updated: 2026-12-25
tags: [directx, graphics, math]
ref: view-transform
original: https://zenoahn.tistory.com/71
math: true
---

뷰 변환(view transform)은 월드 공간의 좌표를 **카메라를 기준으로 한 좌표**로 바꾸는 변환이다. DirectX의 관례대로 왼손 좌표계와 행 벡터($$\mathbf{p}' = \mathbf{p}M$$)를 쓴다.

{% include fig/view-transform.svg %}

## 카메라에서 월드로

월드 공간에서 본 카메라의 위치를 $$Q$$, 카메라의 오른쪽, 위쪽, 앞쪽을 가리키는 단위 벡터를 각각 $$\mathbf{u}$$, $$\mathbf{v}$$, $$\mathbf{w}$$라고 하자.

카메라 공간의 좌표를 월드 공간으로 옮기는 행렬은 이 값들을 행으로 늘어놓으면 된다. 카메라 공간의 x축 $$(1, 0, 0, 0)$$에 곱하면 $$\mathbf{u}$$가 나오고, 원점 $$(0, 0, 0, 1)$$에 곱하면 $$Q$$가 나오는 것을 확인할 수 있다.

$$
W = \begin{bmatrix}
u_x & u_y & u_z & 0 \\
v_x & v_y & v_z & 0 \\
w_x & w_y & w_z & 0 \\
Q_x & Q_y & Q_z & 1
\end{bmatrix}
$$

## 월드에서 카메라로

우리가 원하는 것은 반대 방향이므로 $$W$$의 역행렬을 구한다.

카메라는 회전하고 이동할 뿐 크기가 바뀌지 않으니 $$W = RT$$(회전한 다음 이동)로 나눌 수 있다. 이렇게 나누면 역행렬이 쉬워진다.

- 이동 $$T$$의 역행렬은 반대로 이동하는 것이다.
- 회전 $$R$$의 역행렬은 행과 열을 바꾼 전치 행렬 $$R^T$$다. 세 축이 서로 수직인 단위 벡터이기 때문이다.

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

월드의 점 $$P$$를 곱해 보면 $$x$$ 좌표가 $$(P - Q) \cdot \mathbf{u}$$가 된다. 카메라에서 점까지의 벡터가 카메라의 오른쪽으로 얼마나 뻗어 있는지를 재는 것이니, 뜻이 그대로 드러난다.

## 세 축 구하기

카메라의 위치 $$Q$$, 바라보는 곳 $$T$$, 월드의 위쪽 $$\mathbf{j} = (0, 1, 0)$$만 알면 세 축을 구할 수 있다.

$$
\mathbf{w} = \frac{T - Q}{\lVert T - Q \rVert}, \qquad
\mathbf{u} = \frac{\mathbf{j} \times \mathbf{w}}{\lVert \mathbf{j} \times \mathbf{w} \rVert}, \qquad
\mathbf{v} = \mathbf{w} \times \mathbf{u}
$$

- $$\mathbf{w}$$: 바라보는 방향, 카메라의 z축
- $$\mathbf{u}$$: 오른쪽, 카메라의 x축. 외적의 순서를 바꾸면 왼쪽이 되므로 주의한다.
- $$\mathbf{v}$$: 위쪽, 카메라의 y축

$$\mathbf{u}$$는 **반드시 정규화**해야 한다. $$\mathbf{j}$$와 $$\mathbf{w}$$가 모두 단위 벡터라도 서로 수직이 아니면 외적의 길이가 1보다 작다. 카메라가 위나 아래를 조금이라도 보고 있으면 그렇게 된다. 반면 $$\mathbf{w}$$와 $$\mathbf{u}$$는 서로 수직인 단위 벡터라서 $$\mathbf{v}$$는 정규화하지 않아도 된다.

카메라가 똑바로 위나 아래를 보면 $$\mathbf{j}$$와 $$\mathbf{w}$$가 나란해져서 외적이 0이 되고 축을 구할 수 없다. 카메라의 위아래 각도를 90도보다 조금 작게 막아 두는 이유다.

## DirectXMath로

같은 계산을 해 주는 함수가 있다.

```cpp
XMMATRIX view = XMMatrixLookAtLH(position, target, up);
```

직접 구해 둔 세 축을 쓰거나 카메라를 회전시키고 싶을 때 위의 식이 필요해진다.

앞뒤로 이어지는 변환은 [셰이더 첫걸음](/easy-color-shaders/)에서 볼 수 있다.
