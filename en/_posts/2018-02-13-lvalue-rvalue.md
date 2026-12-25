---
title: lvalues, rvalues and rvalue references
description: How to tell lvalues from rvalues, how rvalue references hold on to temporaries, and how that leads to move semantics.
date: 2018-02-13 00:36:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: lvalue-rvalue
original: https://zenoahn.tistory.com/79
---

The most basic way to tell lvalues from rvalues is to look at which side of the equals sign they are on, left or right.

```cpp
int x = 0;
x = 10;     // x is an lvalue, 10 is an rvalue
```

So is `y` an rvalue in this code?

```cpp
int x = 0;
int y = 5;
x = y;
```

It isn't. Both `x` and `y` are lvalues. Position alone is not enough, so let's look at how they behave.

## How to tell them apart

| | lvalue | rvalue |
| --- | --- | --- |
| Side of the equals sign | Either | Usually only the right |
| Name | Usually has one | None |
| How long it is valid | Even after the expression ends | Until the expression ends |
| Can you take its address? | `&x` | No |

The most reliable test is the last row: **can you take its address?** `*p` and `arr[0]` have no name, but you can take their address, so they are lvalues.

```cpp
struct Goo {
    int x;
};

int Foo() { return 1; }

int main() {
    int y = 5;
    y = Foo();      // 1. OK
    Foo() = y;      // 2. error

    Goo a;
    a.x = 10;       // 3. OK
    Goo().x = 5;    // 4. error
}
```

The value `Foo()` returns has no name and is gone at the end of the line, so it is an rvalue. You can read it, as in line 1, but you can't assign to it, as in line 2.

In line 3, `a` has a name and is an lvalue. In line 4, `Goo()` is a temporary object that is created without a name and then disappears, so it is an rvalue. A member of an rvalue is also an rvalue, which is why this is an error.

## Rvalue references

If a temporary object holds a lot of data, it is a waste to use it for one line and throw it away. Can't we reuse it? With C++11's rvalue references, we can hold on to it. You declare one by adding a second `&`.

```cpp
int a = 10;
int& b = a;         // lvalue reference
int&& c = 5;        // rvalue reference
int&& d = a;        // error: an rvalue reference can't bind to an lvalue
const int& e = 5;   // a const lvalue reference can bind to an rvalue too
```

When you bind a temporary to an rvalue reference, the temporary lives as long as the reference does. Above, the 5 stays alive as long as `c` does.

### Is an rvalue reference an lvalue or an rvalue?

This is a fun question. `c` has a name, can appear on either side of the equals sign, and is valid across many lines. So the expression `c` is an **lvalue**. Its type being `int&&` is one thing, and the expression that names the variable being an lvalue is another.

## What it is for: moving

The real reason we need rvalue references is that they let us **recognize values that are about to disappear**. If an object is about to disappear, you can take its contents whole instead of copying them, and nobody will notice.

```cpp
std::vector<int> a(1'000'000);

std::vector<int> b = a;                 // a is an lvalue, so a million elements are copied
std::vector<int> c = std::move(a);      // only the owner of the memory changes
```

Despite its name, `std::move` doesn't move anything. It only makes `a` count as an rvalue. The actual moving is done by the move constructor, which takes an rvalue reference. Don't count on what is left in `a` after the move, and don't read it until you have given it a new value.

This is where the earlier question comes back. An rvalue reference that a function receives also has a name, so it is an lvalue. To move it into a member, you have to use `std::move` once more.

```cpp
class Mesh {
public:
    explicit Mesh(std::vector<int>&& data)
        : indices(std::move(data)) {}   // without move, this copies

private:
    std::vector<int> indices;
};
```

Related: [lvalue and rvalue: when left and right aren't enough](/en/lvalue-rvalue-links/)
