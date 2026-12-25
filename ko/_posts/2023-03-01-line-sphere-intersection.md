---
title: 직선과 구의 교차
description: 직선이 구와 만나는 점을 구하는 식의 유도 과정과, 바로 쓸 수 있는 C++ 코드.
date: 2023-03-01 18:19:00 +0900
updated: 2026-12-25
tags: [math, graphics]
ref: line-sphere-intersection
original: https://zenoahn.tistory.com/124
math: true
---

광선이 구에 맞았는지 알아내는 계산은 피킹, 레이 트레이싱, 충돌 검사에서 자주 나온다. [위키백과의 Line–sphere intersection](https://en.wikipedia.org/wiki/Line%E2%80%93sphere_intersection)을 바탕으로 식을 따라가 보고 코드로 옮겼다.

{% include fig/line-sphere.svg %}

## 식 세우기

직선은 시작점 $$\mathbf{o}$$에서 방향 $$\mathbf{d}$$로 $$t$$만큼 간 점들이다.

$$
\mathbf{x} = \mathbf{o} + t\mathbf{d}
$$

구는 중심 $$\mathbf{c}$$에서 거리가 $$r$$인 점들이다.

$$
\lVert \mathbf{x} - \mathbf{c} \rVert^2 = r^2
$$

교점은 두 식을 모두 만족한다. 위의 식을 아래에 넣고, $$\mathbf{m} = \mathbf{o} - \mathbf{c}$$로 줄여 쓴다.

$$
\lVert \mathbf{m} + t\mathbf{d} \rVert^2 = r^2
$$

벡터의 길이의 제곱은 자기 자신과의 내적이므로 풀어 쓰면 $$t$$에 대한 이차방정식이 된다.

$$
(\mathbf{d} \cdot \mathbf{d})\,t^2 + 2(\mathbf{m} \cdot \mathbf{d})\,t + (\mathbf{m} \cdot \mathbf{m} - r^2) = 0
$$

## 풀기

$$a = \mathbf{d} \cdot \mathbf{d}$$, $$b = \mathbf{m} \cdot \mathbf{d}$$, $$k = \mathbf{m} \cdot \mathbf{m} - r^2$$라고 하면 근의 공식에서 2가 지워져 간단해진다.

$$
t = \frac{-b \pm \sqrt{b^2 - ak}}{a}
$$

$$\mathbf{d}$$가 단위 벡터라면 $$a = 1$$이라 더 간단하다.

근호 안의 값(판별식)만 봐도 만나는지 알 수 있다.

| $$b^2 - ak$$ | 교점 | 뜻 |
| --- | --- | --- |
| 음수 | 없음 | 빗나갔다 |
| 0 | 1개 | 스쳤다 |
| 양수 | 2개 | 뚫고 지나갔다. 작은 $$t$$가 들어간 점, 큰 $$t$$가 나온 점이다 |

## 코드

```cpp
#include <cmath>
#include <iostream>
#include <optional>

struct Vec3 {
    double x, y, z;
};

Vec3 operator-(Vec3 a, Vec3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
double dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

struct Hit {
    double t1, t2;
};

// d는 단위 벡터가 아니어도 된다
std::optional<Hit> intersect(Vec3 o, Vec3 d, Vec3 c, double r) {
    const Vec3 m = o - c;
    const double a = dot(d, d);
    const double b = dot(m, d);             // 식의 b를 2로 나눈 값
    const double k = dot(m, m) - r * r;
    const double disc = b * b - a * k;
    if (disc < 0) return std::nullopt;

    const double s = std::sqrt(disc);
    return Hit{(-b - s) / a, (-b + s) / a};
}

int main() {
    // (0, 0, -5)에서 +z 방향으로, 원점에 있는 반지름 1인 구를 향해
    if (auto hit = intersect({0, 0, -5}, {0, 0, 1}, {0, 0, 0}, 1))
        std::cout << hit->t1 << ' ' << hit->t2 << '\n';                         // 4 6
    std::cout << intersect({0, 2, -5}, {0, 0, 1}, {0, 0, 0}, 1).has_value();    // 0
}
```

## 직선이 아니라 광선이라면

위의 식은 뒤로도 끝없이 뻗는 **직선**에 대한 것이다. 한쪽으로만 나가는 광선이라면 $$t$$의 부호를 확인해야 한다.

- 둘 다 음수: 구가 뒤에 있다. 맞지 않았다.
- $$t_1 < 0 < t_2$$: 시작점이 구 안에 있다. $$t_2$$가 나가는 점이다.
- 둘 다 양수: $$t_1$$이 처음 맞은 점이다.

끝점이 있는 선분이라면 $$t$$가 끝점까지의 범위 안에 있는지도 함께 확인한다.

시작점이 구에서 아주 멀리 있으면 큰 수끼리 빼면서 `float`의 정밀도가 모자랄 수 있다. 이때는 `double`을 쓰거나, 구의 중심에서 직선까지의 거리를 먼저 구해 비교하는 방법을 쓴다.
