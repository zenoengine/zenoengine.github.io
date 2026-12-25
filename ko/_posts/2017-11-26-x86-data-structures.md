---
title: 어셈블리에서 배열과 구조체 알아보기
description: 배열, 구조체, 연결 리스트가 x86 어셈블리에서 어떤 모양이 되는지, 거꾸로 어셈블리에서 원래 자료구조를 어떻게 알아내는지.
date: 2017-11-26 05:08:00 +0900
updated: 2026-12-25
tags: [reverse-engineering, algorithm]
ref: x86-data-structures
original: https://zenoahn.tistory.com/66
---

어셈블리를 따로 공부하지 않았던 저 같은 초보자에게도 좋은 자료가 있어, 위키책의 [X86 Disassembly/Data Structures](https://en.wikibooks.org/wiki/X86_Disassembly/Data_Structures)를 한국어로 옮겼습니다. 위키책에 만들어 둔 [한국어 페이지](https://ko.wikibooks.org/wiki/X86_Disassembly/Data_Structures)를 바탕으로 문장을 다듬고 코드의 오류를 고쳤습니다.

단순한 메모리 구조만 쓰는 프로그램도 있지만, 대부분은 복잡한 데이터 타입과 객체를 씁니다. 컴파일러가 이런 코드를 어떤 어셈블리로 바꾸는지, 리버스 엔지니어링을 하는 사람은 그것을 어떻게 읽어 내는지 살펴보겠습니다. 어셈블리 코드는 설명을 위한 의사 코드입니다.

## 배열

배열은 같은 타입의 값을 나란히 저장한 것이고, 시작 위치에서 얼마나 떨어져 있는지(offset)로 접근합니다.

```c
char x = array[25];
```

```nasm
mov ebx, array          ; 배열의 시작 주소
mov al, [ebx + 25]      ; 한 바이트짜리 원소의 25번
mov [x], al
```

### 스택에 있는 배열

함수 안에서 선언한 배열은 스택에 만들어집니다.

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
    sub esp, 80         ; 4바이트 × 20개, 배열 전체가 스택에 생긴다
    lea ebx, [esp + 0]  ; 배열의 시작 주소
```

최적화를 켜면 마지막 줄처럼 주소를 따로 저장하지 않고, `esp`에서 바로 계산해 접근하기도 합니다.

이번에는 더 작은 배열입니다.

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

별문제 없어 보이지만, 실수로 `buffer[4]`에 쓰면 어떻게 될까요? 바로 위에는 저장해 둔 `ebp`가 있고 그 위에는 돌아갈 주소가 있습니다. `buffer[8]`에 쓰면 함수가 끝난 뒤 엉뚱한 곳으로 가게 됩니다. 버퍼 오버플로(buffer overflow) 취약점이 여기서 생깁니다. 이 글은 자료구조에 집중하고 보안 이야기는 넘어가겠습니다.

### 전역 메모리에 있는 배열

전역 배열이나 초깃값이 있는 배열은 `.data` 영역에 놓입니다. 주소가 고정되어 있어서, 그 주소가 코드에 그대로 나타납니다.

```nasm
mov esi, 0x77651004     ; 고정된 주소
mov ebx, 0
mov byte [esi + ebx], 0
```

### 원소가 1바이트보다 클 때

배열은 상수가 아니라 계산한 인덱스로 접근할 때가 많습니다. 원소가 1바이트보다 크면 인덱스에 원소의 크기가 곱해집니다.

```nasm
mov dword [ebx + eax*4], 0x11223344   ; DWORD 배열, arr[i] = 0x11223344

imul eax, eax, 20                     ; 20바이트짜리 구조체의 배열
lea edi, [ebx + eax]                  ; ptr = &arr[i]
```

곱해지는 값이 원소의 크기이므로, 이 모양을 보면 배열이라는 것과 원소의 크기를 함께 알 수 있습니다.

## 구조체

구조체의 멤버는 타입이 서로 달라도 되고, 멤버마다 정해진 offset이 있습니다. 구조체의 시작 주소에 그 offset을 더하면 멤버의 위치가 나옵니다.

```c
struct MyStruct2 {
    long value1;
    short value2;
    long value3;
};
```

이 구조체의 주소가 `ebx`에 있다면 멤버는 두 가지 방식 중 하나로 놓입니다.

| 멤버 | 정렬했을 때 | 채워 넣었을 때(packed) |
| --- | --- | --- |
| `value1` | `[ebx + 0]` | `[ebx + 0]` |
| `value2` | `[ebx + 4]` | `[ebx + 4]` |
| `value3` | `[ebx + 8]` | `[ebx + 6]` |

보통은 왼쪽처럼 정렬됩니다. `value2`는 2바이트지만 `value3`이 4의 배수 위치에서 시작하도록 2바이트를 비워 둡니다. 이 빈 곳을 패딩(padding)이라고 합니다. `#pragma pack` 등으로 빈틈없이 채우게 하면 오른쪽처럼 됩니다.

### 배열일까, 구조체일까

```nasm
MyFunction3:
    push ebp
    mov ebp, esp
    mov ecx, [ebp + 8]      ; 첫 번째 인자
    mov dword [ecx + 0], 10
    mov [ecx + 4], ecx
    mov dword [ecx + 8], 10
    mov esp, ebp
    pop ebp
    ret
```

첫 번째 인자는 어떤 자료구조를 가리키는 포인터입니다. 그런데 세 값이 모두 4바이트라서 배열인지 구조체인지 바로 알 수 없습니다.

값을 보면 답이 나옵니다. 가운데에는 자기 자신의 주소가 들어가고, 나머지에는 10이 들어갑니다. 10은 올바른 포인터일 수 없으니 셋의 타입은 서로 다릅니다. 배열의 원소는 모두 같은 타입이어야 하므로 이것은 구조체입니다. 원래 코드는 이렇게 짐작할 수 있습니다.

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

`eax`에 아무것도 넣지 않는 것으로 보아 반환값이 없는 함수입니다.

### 구조체 안의 구조체

```nasm
MyFunction4:
    push ebp
    mov ebp, esp
    mov esi, [ebp + 8]
    lea ecx, [esi + 8]
```

첫 번째 인자를 `esi`에 넣고, 거기서 8바이트 떨어진 곳의 **주소**를 `ecx`에 넣었습니다. `mov`가 아니라 `lea`이므로 값을 읽은 것이 아닙니다. 구조체 안쪽의 무언가를 가리키는 포인터를 만든 것이고, 그 무언가는 또 다른 구조체이거나 배열일 수 있습니다.

```c
struct A {
    DWORD value1;
    DWORD value2;
    struct Inner { /* … */ } inner;     // 안에 든 구조체
};

struct B {
    DWORD value1;
    DWORD value2;
    DWORD array[LENGTH];                // 안에 든 배열
};
```

어느 쪽인지는 뒤이어 `ecx`를 어떻게 쓰는지 봐야 합니다.

## 배열과 구조체를 구분하는 단서

| 단서 | 배열 | 구조체 |
| --- | --- | --- |
| offset | 계산한 값(`ebx + eax*4`) | 고정된 값(`ecx + 8`) |
| 반복문 | 반복문 안에서 순서대로 접근한다 | 순서 없이 필요한 것만 접근한다 |
| 타입과 크기 | 모두 같다 | 제각각인 경우가 많다 |

## 연결 리스트와 이진 트리

{% include fig/list-and-tree.svg %}

두 자료구조의 노드는 모두 데이터와 다른 노드를 가리키는 포인터를 담고 있습니다. 다음 코드를 보겠습니다.

```nasm
loop_top:
    cmp dword [ebp + 0], 10
    je loop_end
    mov ebp, [ebp + 4]
    jmp loop_top
loop_end:
```

반복할 때마다 `[ebp + 0]`의 데이터를 10과 비교합니다. 다르면 `[ebp + 4]`에 있던 포인터를 `ebp`에 넣고 다시 돕니다. **자기 자신에서 읽은 값으로 자기 자신을 바꾸는** `mov ebp, [ebp + 4]`가 연결 리스트를 따라가는 전형적인 모양입니다. C로 쓰면 이렇습니다.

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

이진 트리도 포인터가 왼쪽과 오른쪽 두 개라는 점만 다르고 같습니다. 비교 결과에 따라 두 offset 중 하나를 골라 따라가는 코드가 보이면 트리일 가능성이 높습니다.

> 이 글은 위키책의 X86 Disassembly를 번역하고 고친 것으로, 원문과 같은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ko) 라이선스를 따릅니다. 그림은 새로 그렸습니다.
{: .note}
