---
title: Line–sphere intersection
description: Deriving the formula for the points where a line meets a sphere, with C++ code you can use right away.
date: 2023-03-01 18:19:00 +0900
updated: 2026-12-25
tags: [math, graphics]
ref: line-sphere-intersection
original: https://zenoahn.tistory.com/124
math: true
---

Working out whether a ray hits a sphere comes up often in picking, ray tracing and collision detection. I followed the derivation in [Wikipedia's Line–sphere intersection](https://en.wikipedia.org/wiki/Line%E2%80%93sphere_intersection) and turned it into code.

{% include fig/line-sphere.svg %}

## Setting up the equations

A line is the set of points you reach by starting at $$\mathbf{o}$$ and going by $$t$$ in the direction $$\mathbf{d}$$.

$$
\mathbf{x} = \mathbf{o} + t\mathbf{d}
$$

A sphere is the set of points at distance $$r$$ from the center $$\mathbf{c}$$.

$$
\lVert \mathbf{x} - \mathbf{c} \rVert^2 = r^2
$$

An intersection point satisfies both equations. Substitute the first into the second, and write $$\mathbf{m} = \mathbf{o} - \mathbf{c}$$ for short.

$$
\lVert \mathbf{m} + t\mathbf{d} \rVert^2 = r^2
$$

The squared length of a vector is its dot product with itself, so expanding this gives a quadratic equation in $$t$$.

$$
(\mathbf{d} \cdot \mathbf{d})\,t^2 + 2(\mathbf{m} \cdot \mathbf{d})\,t + (\mathbf{m} \cdot \mathbf{m} - r^2) = 0
$$

## Solving it

With $$a = \mathbf{d} \cdot \mathbf{d}$$, $$b = \mathbf{m} \cdot \mathbf{d}$$ and $$k = \mathbf{m} \cdot \mathbf{m} - r^2$$, the 2s in the quadratic formula cancel and it gets simpler.

$$
t = \frac{-b \pm \sqrt{b^2 - ak}}{a}
$$

If $$\mathbf{d}$$ is a unit vector, then $$a = 1$$ and it is simpler still.

The value under the square root (the discriminant) is enough to tell whether they meet.

| $$b^2 - ak$$ | Intersections | Meaning |
| --- | --- | --- |
| Negative | None | Missed |
| 0 | 1 | Grazed |
| Positive | 2 | Went through. The smaller $$t$$ is where it enters, the larger $$t$$ is where it exits |

## Code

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

// d doesn't have to be a unit vector
std::optional<Hit> intersect(Vec3 o, Vec3 d, Vec3 c, double r) {
    const Vec3 m = o - c;
    const double a = dot(d, d);
    const double b = dot(m, d);             // half of the b in the quadratic formula
    const double k = dot(m, m) - r * r;
    const double disc = b * b - a * k;
    if (disc < 0) return std::nullopt;

    const double s = std::sqrt(disc);
    return Hit{(-b - s) / a, (-b + s) / a};
}

int main() {
    // from (0, 0, -5) in the +z direction, toward a sphere of radius 1 at the origin
    if (auto hit = intersect({0, 0, -5}, {0, 0, 1}, {0, 0, 0}, 1))
        std::cout << hit->t1 << ' ' << hit->t2 << '\n';                         // 4 6
    std::cout << intersect({0, 2, -5}, {0, 0, 1}, {0, 0, 0}, 1).has_value();    // 0
}
```

## If it's a ray, not a line

The formula above is for a **line**, which also extends backward forever. For a ray, which goes in only one direction, you have to check the sign of $$t$$.

- Both negative: the sphere is behind. No hit.
- $$t_1 < 0 < t_2$$: the starting point is inside the sphere. $$t_2$$ is where it exits.
- Both positive: $$t_1$$ is the first point hit.

For a segment, which has an end point, also check that $$t$$ is within the range up to the end point.

If the starting point is very far from the sphere, you end up subtracting large numbers from each other, and `float` may not have enough precision. In that case, use `double`, or first compute the distance from the center of the sphere to the line and compare that.
