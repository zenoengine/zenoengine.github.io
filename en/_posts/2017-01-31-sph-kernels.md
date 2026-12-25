---
title: "SPH notes 2: finding neighbors, and kernels"
description: Two things you need to imitate SPH fluids. Split space into cells to find neighbors, and exchange forces that depend on distance.
date: 2017-01-31 11:20:00 +0900
updated: 2026-12-25
tags: [graphics, math]
ref: sph-kernels
original: https://zenoahn.tistory.com/45
---

SPH (Smoothed Particle Hydrodynamics) represents a fluid as a large number of particles and computes its motion from the forces they exert on each other. I came to the conclusion that understanding the papers in depth takes a background in fluid dynamics and math. But if the goal is just a similar effect, two ideas seem to be enough to start with.

1. Divide space into a grid.
2. Particles that are close to each other exchange forces.

## 1. Divide space into a grid

A particle only affects, and is only affected by, particles within a distance `h`. But if you check every pair to find out who is nearby, 5,000 particles take 25 million checks.

Dividing space into cells with sides of length `h` cuts this down a lot. A particle within distance `h` can only be in **my own cell or one right next to it**. In 3D, that means looking at just 27 cells.

## 2. Nearby particles exchange forces

The strength of the force depends on distance. A function that takes a distance and returns the amount of influence is called a kernel. It is large up close and drops to 0 at distance `h`.

{% include fig/sph-kernels.svg %}

The calculation goes in this order.

| Step | Calculation | What it does |
| --- | --- | --- |
| 1 | Density | Adds up the mass of nearby particles, weighted by the kernel |
| 2 | Pressure | Grows when the density is above the reference value |
| 3 | Pressure force | Pushes particles from crowded places to empty ones |
| 4 | Viscosity | Makes the velocity similar to that of nearby particles |
| 5 | Movement | Adds gravity and updates velocity and position |

At first I understood it as "each cell has a force that pulls particles together", but the basic force is one that **pushes them apart**. It is what makes water keep its volume instead of shrinking. If you want droplets that pull themselves into a ball, you add an attractive force (surface tension) separately.

There is also a reason for having two kinds of kernel. The pressure force is computed from the **gradient** of the kernel. `poly6` is flat at the center, so when particles get very close, the force pushing them apart disappears and they clump together. That is why density uses `poly6`, while pressure uses `spiky`, which has a steep gradient even at the center.

## Checking it in code

This is the part that finds neighbors with the grid and computes the density.

```cpp
#include <cmath>
#include <cstdint>
#include <iostream>
#include <random>
#include <unordered_map>
#include <vector>

struct Particle {
    float x, y, z;
};

constexpr float H = 0.1f;           // particles interact within this distance
constexpr float MASS = 0.02f;
constexpr float PI = 3.14159265f;

// large up close, 0 at distance H
float poly6(float r2) {
    const float d = H * H - r2;
    return d > 0 ? 315.0f / (64.0f * PI * std::pow(H, 9.0f)) * d * d * d : 0.0f;
}

int cell(float v) { return static_cast<int>(std::floor(v / H)); }

std::int64_t key(int x, int y, int z) {
    return (std::int64_t(x) & 0x1fffff) << 42 | (std::int64_t(y) & 0x1fffff) << 21 |
           (std::int64_t(z) & 0x1fffff);
}

int main() {
    std::mt19937 random(1);
    std::uniform_real_distribution<float> uniform(0.0f, 1.0f);
    std::vector<Particle> particles(5000);
    for (auto& p : particles) p = {uniform(random), uniform(random), uniform(random)};

    // 1. divide space into cells with sides of length H, and record the particles in each cell
    std::unordered_map<std::int64_t, std::vector<int>> grid;
    for (int i = 0; i < static_cast<int>(particles.size()); ++i) {
        const auto& p = particles[i];
        grid[key(cell(p.x), cell(p.y), cell(p.z))].push_back(i);
    }

    // 2. compute the density by looking only at my cell and its neighbors
    long long checked = 0;
    std::vector<float> density(particles.size());
    for (std::size_t i = 0; i < particles.size(); ++i) {
        const auto& p = particles[i];
        for (int dx = -1; dx <= 1; ++dx)
        for (int dy = -1; dy <= 1; ++dy)
        for (int dz = -1; dz <= 1; ++dz) {
            auto it = grid.find(key(cell(p.x) + dx, cell(p.y) + dy, cell(p.z) + dz));
            if (it == grid.end()) continue;
            for (int j : it->second) {
                const auto& q = particles[j];
                const float x = p.x - q.x, y = p.y - q.y, z = p.z - q.z;
                density[i] += MASS * poly6(x * x + y * y + z * z);
                ++checked;
            }
        }
    }

    std::cout << "All pairs:     " << particles.size() * particles.size() << '\n'
              << "Pairs checked: " << checked << '\n';
}
```

```text
All pairs:     25000000
Pairs checked: 551270
```

The result is the same as checking every pair, with about 1/45 of the checks.

Reference: the kernels and forces here come from the paper "Particle-Based Fluid Simulation for Interactive Applications" (2003) by Müller et al.
