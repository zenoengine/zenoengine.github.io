---
title: "Memory allocation on Windows: from VirtualAlloc to new"
description: How the four ways to allocate memory on Windows are layered, and when to use which.
date: 2018-05-27 16:04:00 +0900
updated: 2026-12-25
tags: [windows, cpp, performance]
ref: windows-memory-allocation
original: https://zenoahn.tistory.com/88
---

If you use a language like C++ on Windows, where you manage memory yourself, it helps to know how the memory allocation APIs are layered.

{% include fig/windows-memory-layers.svg %}

The higher you go, the easier they are to use. The lower you go, the finer the control. Here is the conclusion first.

| Situation | Use |
| --- | --- |
| Everyday C++ | `std::vector`, `std::make_unique`. They use `new` inside |
| C code, or code shared across operating systems | `malloc` |
| You want a separate heap, or the API you pass the memory to requires it | `HeapAlloc` |
| Very large blocks, page protection, reserving addresses ahead of time | `VirtualAlloc` |

Let's go through them from the bottom up.

## The kernel memory manager

This is the part of the operating system that reserves and allocates memory. It also provides memory-mapped files, shared memory and copy-on-write. Ordinary programs can't call it directly and go through functions such as `VirtualAlloc`.

## VirtualAlloc

This is the lowest-level API a program can call. It handles virtual memory **in pages**.

Say you need 8 bytes.

```cpp
void* address = VirtualAlloc(nullptr, 8, MEM_RESERVE | MEM_COMMIT, PAGE_READWRITE);
```

You asked for only 8 bytes, but this uses far more, because two units are involved.

| Unit | Usual value | Meaning |
| --- | --- | --- |
| Page size (`dwPageSize`) | 4 KB | Actual memory is allocated in multiples of this |
| Allocation granularity (`dwAllocationGranularity`) | 64 KB | Reserved addresses start at a multiple of this |

So 4 KB of memory is allocated, and the address space up to the next 64 KB boundary becomes unusable. If you allocate many small blocks this way, the address space gets fragmented. You can get both values from `GetSystemInfo`.

So when should you use it?

- When you allocate large blocks, more than a few MB. If you write your own memory allocator, this is also where it gets its memory.
- When you want to reserve only the addresses first (`MEM_RESERVE`) and attach actual memory as you need it (`MEM_COMMIT`). This lets you build an array whose address doesn't change as it grows.
- When you want to set protection such as read-only or executable

Free it with `VirtualFree(address, 0, MEM_RELEASE)`. With `MEM_RELEASE`, the size must be 0.

> To share memory with another process, use `CreateFileMapping` and `MapViewOfFile`, not `VirtualAlloc`.
{: .note}

## HeapAlloc

This splits the large chunks it gets from `VirtualAlloc` into small pieces and hands you exactly the size you want. It also decides for itself when to call `VirtualAlloc` again.

```cpp
void* memory = HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, 100);
HeapFree(GetProcessHeap(), 0, memory);
```

This function exists only on Windows. Unlike with `malloc`, you can create a separate heap with `HeapCreate`. Destroying the heap frees every block in it at once. Some Windows APIs are documented as requiring memory that was allocated with this function, or as returning memory you must free with `HeapFree`.

## malloc

This is the standard way in C, and the same code works on any operating system. In Visual C++ it calls `HeapAlloc` internally.

The memory you get is not initialized, so it could contain anything. To have it filled with zeros, use `calloc`. Free it with `free`.

## new

This is the C++ way. It allocates memory and then **calls the constructor** to create the object. In Visual C++ it calls `malloc` internally.

Free it with `delete`, and always free arrays made with `new[]` with `delete[]`. These days it is better to leave this to smart pointers than to free things yourself.

```cpp
auto actor = std::make_unique<Actor>();     // freed automatically when it goes out of scope
```

## Matching allocation and deallocation

The way you free memory must always match the way you allocated it.

| Allocate | Free |
| --- | --- |
| `VirtualAlloc` | `VirtualFree` |
| `HeapAlloc` | `HeapFree` (on the same heap) |
| `malloc`, `calloc` | `free` |
| `new` / `new[]` | `delete` / `delete[]` |

Be especially careful when you write a DLL. Two modules that each have their own runtime may also have different heaps, so it causes problems if the executable calls `delete` on something the DLL allocated with `new`. The safe approach is to provide a matching function that frees the memory in the module that allocated it.

Reference: [What's the difference between VirtualAlloc and HeapAlloc?](https://stackoverflow.com/questions/872072/whats-the-differences-between-virtualalloc-and-heapalloc) This post is based on the answers there.
