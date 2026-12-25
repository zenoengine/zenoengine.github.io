---
title: "Windows의 메모리 할당: VirtualAlloc부터 new까지"
description: Windows에서 메모리를 할당하는 네 가지 방법이 어떻게 쌓여 있고, 언제 무엇을 써야 하는지 정리했습니다.
date: 2018-05-27 16:04:00 +0900
updated: 2026-12-25
tags: [windows, cpp, performance]
ref: windows-memory-allocation
original: https://zenoahn.tistory.com/88
---

C++처럼 메모리를 직접 관리하는 언어를 Windows에서 쓴다면, 메모리 할당 API가 어떻게 쌓여 있는지 알아 두는 것이 도움이 됩니다.

{% include fig/windows-memory-layers.svg %}

위로 갈수록 쓰기 편하고 아래로 갈수록 세밀하게 다룰 수 있습니다. 먼저 결론부터 적으면 이렇습니다.

| 상황 | 방법 |
| --- | --- |
| C++에서 평소에 | `std::vector`, `std::make_unique`. 그 안에서 `new`를 쓴다 |
| C 코드, 여러 운영체제에서 쓰는 코드 | `malloc` |
| 힙을 따로 만들거나, 받는 쪽 API가 요구할 때 | `HeapAlloc` |
| 아주 큰 블록, 페이지 보호, 주소만 먼저 예약할 때 | `VirtualAlloc` |

아래부터 하나씩 살펴보겠습니다.

## 커널 메모리 관리자

운영체제에서 메모리를 예약하고 할당하는 일을 맡습니다. 메모리 맵 파일, 공유 메모리, 쓸 때 복사(copy-on-write)도 여기서 지원합니다. 일반 프로그램이 직접 부를 수는 없고 `VirtualAlloc` 같은 함수를 거칩니다.

## VirtualAlloc

프로그램이 부를 수 있는 가장 낮은 수준의 API입니다. 가상 메모리를 **페이지 단위**로 다룹니다.

8바이트가 필요하다고 해 보겠습니다.

```cpp
void* address = VirtualAlloc(nullptr, 8, MEM_RESERVE | MEM_COMMIT, PAGE_READWRITE);
```

8바이트만 요청했지만 실제로는 훨씬 많이 씁니다. 두 가지 단위가 있기 때문입니다.

| 단위 | 보통의 값 | 뜻 |
| --- | --- | --- |
| 페이지 크기(`dwPageSize`) | 4KB | 실제 메모리는 이 배수로 할당된다 |
| 할당 단위(`dwAllocationGranularity`) | 64KB | 예약하는 주소는 이 배수에서 시작한다 |

그래서 메모리는 4KB가 할당되고, 주소 공간은 다음 64KB 경계까지 쓰지 못하게 됩니다. 작은 블록을 이렇게 여러 번 할당하면 주소 공간이 잘게 쪼개집니다. 두 값은 `GetSystemInfo`로 얻을 수 있습니다.

그렇다면 언제 쓸까요?

- 수 MB가 넘는 큰 블록을 할당할 때. 메모리 할당자를 직접 만들 때도 여기서 받아 옵니다.
- 주소만 먼저 예약(`MEM_RESERVE`)하고, 필요할 때마다 실제 메모리를 붙일(`MEM_COMMIT`) 때. 커져도 주소가 바뀌지 않는 배열을 만들 수 있습니다.
- 읽기 전용이나 실행 가능 같은 보호 속성을 정할 때

해제는 `VirtualFree(address, 0, MEM_RELEASE)`로 합니다. `MEM_RELEASE`일 때 크기는 반드시 0이어야 합니다.

> 다른 프로세스와 메모리를 나누어 쓰는 데는 `VirtualAlloc`이 아니라 `CreateFileMapping`과 `MapViewOfFile`을 씁니다.
{: .note}

## HeapAlloc

`VirtualAlloc`으로 받은 큰 덩어리를 잘게 나누어, 원하는 크기만큼 떼어 줍니다. 언제 `VirtualAlloc`을 더 불러야 하는지도 알아서 정합니다.

```cpp
void* memory = HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, 100);
HeapFree(GetProcessHeap(), 0, memory);
```

Windows에만 있는 함수입니다. `HeapCreate`로 힙을 따로 만들 수 있다는 것이 `malloc`과 다른 점입니다. 힙을 통째로 없애면 그 안의 블록이 한꺼번에 해제됩니다. 일부 Windows API는 이 함수로 할당한 메모리를 넘기거나 해제하라고 문서에서 요구합니다.

## malloc

C 언어의 표준 방법이고, 어느 운영체제에서나 같은 코드로 동작합니다. Visual C++에서는 내부에서 `HeapAlloc`을 부릅니다.

할당한 메모리는 초기화되지 않아 무엇이 들어 있을지 모릅니다. 0으로 채우려면 `calloc`을 씁니다. `free`로 해제합니다.

## new

C++의 방법입니다. 메모리를 할당한 다음 **생성자까지 호출**해 객체를 만듭니다. Visual C++에서는 내부에서 `malloc`을 부릅니다.

`delete`로 해제하고, `new[]`로 만든 배열은 반드시 `delete[]`로 해제합니다. 요즘은 직접 해제하지 않고 스마트 포인터에 맡기는 것이 좋습니다.

```cpp
auto actor = std::make_unique<Actor>();     // 범위를 벗어나면 저절로 해제된다
```

## 짝을 맞춰 해제하기

할당한 방법과 해제하는 방법은 항상 짝이 맞아야 합니다.

| 할당 | 해제 |
| --- | --- |
| `VirtualAlloc` | `VirtualFree` |
| `HeapAlloc` | `HeapFree` (같은 힙으로) |
| `malloc`, `calloc` | `free` |
| `new` / `new[]` | `delete` / `delete[]` |

DLL을 만들 때 특히 조심해야 합니다. 런타임을 따로 가진 두 모듈은 힙도 서로 다를 수 있어서, DLL이 `new`로 할당한 것을 실행 파일에서 `delete`하면 문제가 생깁니다. 할당한 모듈에서 해제하는 함수를 함께 제공하는 것이 안전합니다.

참고: [What's the difference between VirtualAlloc and HeapAlloc?](https://stackoverflow.com/questions/872072/whats-the-differences-between-virtualalloc-and-heapalloc) 이 글은 여기에 달린 답변을 바탕으로 정리했습니다.
