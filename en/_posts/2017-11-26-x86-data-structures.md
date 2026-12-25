---
title: Recognizing arrays and structs in assembly
description: What arrays, structs and linked lists look like in x86 assembly, and how to work out the original data structure from the assembly.
date: 2017-11-26 05:08:00 +0900
updated: 2026-12-25
tags: [reverse-engineering, algorithm]
ref: x86-data-structures
original: https://zenoahn.tistory.com/66
---

I never studied assembly properly, and I found Wikibooks' [X86 Disassembly/Data Structures](https://en.wikibooks.org/wiki/X86_Disassembly/Data_Structures) good even for a beginner like me, so I translated it into Korean. This post is based on the [Korean page](https://ko.wikibooks.org/wiki/X86_Disassembly/Data_Structures) I made on Wikibooks, with the wording cleaned up and errors in the code fixed.

Some programs use only simple memory structures, but most use complex data types and objects. Let's look at what assembly the compiler turns such code into, and how a reverse engineer reads it back. The assembly here is pseudocode for illustration.

## Arrays

An array stores values of the same type side by side. You access them by how far they are from the start (the offset).

```c
char x = array[25];
```

```nasm
mov ebx, array          ; start address of the array
mov al, [ebx + 25]      ; element 25, one byte each
mov [x], al
```

### Arrays on the stack

An array declared inside a function is created on the stack.

```c
void MyFunction1() {
    int array[20];
    /* … */
}
```

```nasm
MyFunction1:
    push ebp
    mov ebp, esp
    sub esp, 80         ; 4 bytes × 20, the whole array goes on the stack
    lea ebx, [esp + 0]  ; start address of the array
```

With optimization on, the compiler may skip storing the address as in the last line, and calculate it directly from `esp` on each access.

Here is a smaller array.

```c
void MyFunction2() {
    char buffer[4];
    /* … */
}
```

```nasm
MyFunction2:
    push ebp
    mov ebp, esp
    sub esp, 4
    lea ebx, [esp + 0]
```

It looks harmless, but what happens if you write to `buffer[4]` by mistake? Right above the array is the saved `ebp`, and above that is the return address. Write to `buffer[8]`, and the function returns to the wrong place when it ends. This is where buffer overflow vulnerabilities come from. This post is about data structures, so I'll leave security there.

### Arrays in global memory

Global arrays and arrays with initial values are placed in the `.data` section. Their address is fixed, so it appears in the code as is.

```nasm
mov esi, 0x77651004     ; fixed address
mov ebx, 0
mov byte [esi + ebx], 0
```

### Elements larger than 1 byte

Arrays are often accessed with a calculated index rather than a constant. If the elements are larger than 1 byte, the index is multiplied by the element size.

```nasm
mov dword [ebx + eax*4], 0x11223344   ; DWORD array, arr[i] = 0x11223344

imul eax, eax, 20                     ; array of 20-byte structs
lea edi, [ebx + eax]                  ; ptr = &arr[i]
```

The multiplier is the element size, so this pattern tells you both that it is an array and how big its elements are.

## Structs

The members of a struct can have different types, and each member has a fixed offset. Add that offset to the start address of the struct and you get the member's location.

```c
struct MyStruct2 {
    long value1;
    short value2;
    long value3;
};
```

If the address of this struct is in `ebx`, its members are laid out in one of two ways.

| Member | Aligned | Packed |
| --- | --- | --- |
| `value1` | `[ebx + 0]` | `[ebx + 0]` |
| `value2` | `[ebx + 4]` | `[ebx + 4]` |
| `value3` | `[ebx + 8]` | `[ebx + 6]` |

Members are normally aligned, as in the left column. `value2` is 2 bytes, but 2 more bytes are left empty so that `value3` starts at a multiple of 4. This empty space is called padding. If you ask for no gaps, with `#pragma pack` for example, you get the right column.

### Array or struct?

```nasm
MyFunction3:
    push ebp
    mov ebp, esp
    mov ecx, [ebp + 8]      ; first argument
    mov dword [ecx + 0], 10
    mov [ecx + 4], ecx
    mov dword [ecx + 8], 10
    mov esp, ebp
    pop ebp
    ret
```

The first argument is a pointer to some data structure. But all three values are 4 bytes, so you can't tell right away whether it is an array or a struct.

The values give it away. The middle one receives the structure's own address, and the others receive 10. 10 can't be a valid pointer, so the three don't all have the same type. All elements of an array must have the same type, so this is a struct. The original code was probably something like this.

```c
struct MyStruct3 {
    long value1;
    void *value2;
    long value3;
};

void MyFunction3(struct MyStruct3 *ptr) {
    ptr->value1 = 10;
    ptr->value2 = ptr;
    ptr->value3 = 10;
}
```

Nothing is put in `eax`, so the function has no return value.

### A struct inside a struct

```nasm
MyFunction4:
    push ebp
    mov ebp, esp
    mov esi, [ebp + 8]
    lea ecx, [esi + 8]
```

The first argument goes into `esi`, and the **address** 8 bytes past it goes into `ecx`. This is `lea`, not `mov`, so no value was read. The code made a pointer to something inside the struct, and that something could be another struct or an array.

```c
struct A {
    DWORD value1;
    DWORD value2;
    struct Inner { /* … */ } inner;     // nested struct
};

struct B {
    DWORD value1;
    DWORD value2;
    DWORD array[LENGTH];                // nested array
};
```

To find out which, look at how `ecx` is used afterwards.

## Clues for telling arrays and structs apart

| Clue | Array | Struct |
| --- | --- | --- |
| Offset | Calculated (`ebx + eax*4`) | Fixed (`ecx + 8`) |
| Loops | Accessed in order inside a loop | Only the needed members, in no particular order |
| Type and size | All the same | Often different |

## Linked lists and binary trees

{% include fig/list-and-tree.svg %}

In both data structures, a node holds data and pointers to other nodes. Take a look at this code.

```nasm
loop_top:
    cmp dword [ebp + 0], 10
    je loop_end
    mov ebp, [ebp + 4]
    jmp loop_top
loop_end:
```

Each pass compares the data at `[ebp + 0]` with 10. If they differ, it loads the pointer at `[ebp + 4]` into `ebp` and loops again. `mov ebp, [ebp + 4]`, which **replaces a register with a value read through that same register**, is the typical sign of walking a linked list. In C it looks like this.

```c
struct node {
    int data;
    struct node *next;
};

struct node *x;
/* … */
while (x->data != 10)
    x = x->next;
```

A binary tree is the same, except that it has two pointers, left and right. If you see code that picks one of two offsets to follow based on a comparison, it is probably a tree.

> This post is a translated and corrected version of X86 Disassembly from Wikibooks, and is under the same [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.en) license as the original. The diagrams are newly drawn.
{: .note}
