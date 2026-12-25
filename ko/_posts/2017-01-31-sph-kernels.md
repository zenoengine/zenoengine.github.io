---
title: "SPH 학습 2: 이웃 찾기와 커널"
description: 유체 시뮬레이션 SPH를 흉내 내는 데 필요한 두 가지. 공간을 칸으로 나눠 이웃을 찾고, 거리에 따라 힘을 주고받습니다.
date: 2017-01-31 11:20:00 +0900
updated: 2026-12-25
tags: [graphics, math]
ref: sph-kernels
original: https://zenoahn.tistory.com/45
---

SPH(Smoothed Particle Hydrodynamics)는 유체를 수많은 입자로 나타내고, 입자끼리 주고받는 힘으로 움직임을 계산하는 방법입니다. 논문을 깊이 이해하려면 유체역학과 수학 지식이 필요하겠다는 판단이 들었습니다. 다만 비슷한 효과를 내는 것이 목표라면 두 가지 개념부터 이해하면 될 것 같습니다.

1. 공간을 격자(grid)로 나눈다.
2. 가까운 입자끼리 힘을 주고받는다.

## 1. 공간을 격자로 나눈다

입자는 거리 `h` 안에 있는 입자하고만 영향을 주고받습니다. 그런데 누가 가까이 있는지 알아내려고 모든 쌍을 확인하면 입자 5,000개에 2,500만 번을 계산해야 합니다.

한 변이 `h`인 칸으로 공간을 나누면 이 일이 크게 줄어듭니다. 거리 `h` 안에 있는 입자는 **내가 있는 칸과 바로 옆 칸**에만 있을 수 있기 때문입니다. 3차원이라면 27칸만 보면 됩니다.

## 2. 가까운 입자끼리 힘을 주고받는다

힘의 크기는 거리에 따라 달라집니다. 거리를 넣으면 영향의 크기가 나오는 함수를 커널(kernel)이라고 합니다. 가까울수록 크고 거리 `h`에서 0이 됩니다.

{% include fig/sph-kernels.svg %}

계산은 이런 순서로 합니다.

| 순서 | 계산 | 하는 일 |
| --- | --- | --- |
| 1 | 밀도 | 주변 입자의 질량을 커널로 가중해 더한다 |
| 2 | 압력 | 밀도가 기준보다 높으면 커진다 |
| 3 | 압력에 의한 힘 | 붐비는 곳에서 한산한 곳으로 밀어낸다 |
| 4 | 점성 | 주변 입자와 속도가 비슷해지게 한다 |
| 5 | 이동 | 중력까지 더해 속도와 위치를 갱신한다 |

처음에는 "칸마다 서로 당기는 힘이 있다"고 이해했는데, 기본이 되는 것은 **밀어내는 힘**입니다. 물이 줄어들지 않고 부피를 유지하는 것이 이 힘 덕분입니다. 물방울이 동그랗게 뭉치는 효과를 내려면 당기는 힘(표면 장력)을 따로 더합니다.

커널이 두 종류인 데에도 이유가 있습니다. 압력에 의한 힘은 커널의 **기울기**로 계산합니다. `poly6`는 중심에서 평평해서, 입자가 아주 가까워지면 오히려 밀어내는 힘이 사라지고 한곳에 뭉쳐 버립니다. 그래서 밀도는 `poly6`로, 압력은 중심에서도 기울기가 큰 `spiky`로 계산합니다.

## 코드로 확인하기

격자로 이웃을 찾아 밀도를 구하는 부분입니다.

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

constexpr float H = 0.1f;           // 영향을 주고받는 거리
constexpr float MASS = 0.02f;
constexpr float PI = 3.14159265f;

// 가까울수록 크고, 거리 H에서 0이 되는 함수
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

    // 1. 한 변이 H인 칸으로 공간을 나누고, 칸마다 들어 있는 입자를 적어 둔다
    std::unordered_map<std::int64_t, std::vector<int>> grid;
    for (int i = 0; i < static_cast<int>(particles.size()); ++i) {
        const auto& p = particles[i];
        grid[key(cell(p.x), cell(p.y), cell(p.z))].push_back(i);
    }

    // 2. 내가 있는 칸과 이웃한 칸만 살펴 밀도를 구한다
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

    std::cout << "모든 쌍:   " << particles.size() * particles.size() << '\n'
              << "확인한 쌍: " << checked << '\n';
}
```

```text
모든 쌍:   25000000
확인한 쌍: 551270
```

결과는 모든 쌍을 확인했을 때와 같은데, 확인한 횟수는 약 45분의 1입니다.

참고: 여기에 나온 커널과 힘은 Müller 등의 논문 "Particle-Based Fluid Simulation for Interactive Applications"(2003)에서 나온 것입니다.
