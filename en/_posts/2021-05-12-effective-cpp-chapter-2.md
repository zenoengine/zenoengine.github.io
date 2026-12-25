---
title: "Effective C++ chapter 2: constructors, destructors, assignment"
description: My notes on items 5 to 12 of Effective C++, including what has changed since C++11.
date: 2021-05-12 21:19:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: effective-cpp-chapter-2
original: https://zenoahn.tistory.com/113
---

Almost every class has constructors, a destructor and assignment operators. Chapter 2 of Scott Meyers' *Effective C++* is about these. I wrote up my notes item by item and added what has changed since the book came out, with C++11.

## 5. Know what functions C++ silently writes

Even if you write an empty class, the compiler adds functions to it when they are needed.

```cpp
class Empty {};

// what the compiler sees
class Empty {
public:
    Empty() {}
    Empty(const Empty& rhs) {}
    ~Empty() {}
    Empty& operator=(const Empty& rhs) { return *this; }
};
```

- The default constructor and destructor are where the constructors and destructors of the base class and members get called.
- The copy constructor and copy assignment operator copy each non-static member.
- Since C++11, a move constructor and a move assignment operator are generated too. But if you write a destructor or a copy function yourself, the move functions are not generated.

The compiler doesn't generate a function when it can't, or when it would make no sense.

```cpp
class Object {
public:
    explicit Object(std::string& name) : nameRef(name) {}

private:
    std::string& nameRef;       // reference member
};

Object a(x), b(y);
a = b;                          // compile error
```

A reference can't be changed to refer to something else, so the compiler can't generate an assignment operator. The same goes for `const` members.

## 6. If you don't want the generated functions, disallow them explicitly

Some classes must not be copied. These days you block that with `= delete`.

```cpp
class HomeForSale {
public:
    HomeForSale() = default;
    HomeForSale(const HomeForSale&) = delete;
    HomeForSale& operator=(const HomeForSale&) = delete;
};
```

There was no `delete` when the book came out, so people used two other methods. You can still see them in older code.

1. **Declare them `private` and don't define them.** If the class itself or a `friend` calls one, it compiles, and you get an error at link time.
2. Inherit from a class that blocks copying. The base can't be copied, so you get an error at compile time. `boost::noncopyable` and Unreal Engine's `FNoncopyable` work this way.

`= delete` also works on functions that have nothing to do with copying. It is useful for blocking conversions you don't want.

```cpp
struct Id {
    explicit Id(long long);
    Id(long) = delete;          // can't be created from a long
};
```

## 7. Make destructors virtual in polymorphic base classes

```cpp
class Timer {
public:
    ~Timer() {}                 // not a virtual destructor
};

class AtomicTimer : public Timer { /* … */ };

Timer* timer = new AtomicTimer;
delete timer;                   // undefined behavior
```

Deleting through a base pointer when the destructor is not virtual is undefined behavior. Usually only `Timer`'s destructor runs, and whatever `AtomicTimer` owns leaks. `virtual ~Timer() = default;` fixes it.

- If a class has even one virtual function, make its destructor virtual too.
- If a class isn't meant to be a base class, don't. Objects grow by the size of the pointer to the virtual function table.
- Don't inherit from classes without a virtual destructor, such as `std::string` and `std::vector`.

Since C++11 you can add `final` to forbid inheritance altogether.

```cpp
class AtomicTimer final : public Timer { /* … */ };
```

## 8. Don't let exceptions leave destructors

While an exception is being handled, the destructors of local objects run. If one of them throws as well, there are two exceptions at once, and the program simply terminates (`std::terminate`). Since C++11, destructors are `noexcept` by default, so an exception that leaves a destructor terminates the program right away even if there is no other exception.

Take a class that wraps a database connection. `close()` throws if it fails.

```cpp
class DBConnectionWrapper {
public:
    explicit DBConnectionWrapper(DBConnection connection) : db(connection) {}

    ~DBConnectionWrapper() { db.close(); }      // an exception can escape

private:
    DBConnection db;
};
```

There are two ways to prevent it.

| Method | When it fits |
| --- | --- |
| Log it in `catch` and end with `std::abort()` | The program can't go on after this error |
| Log it in `catch` and swallow it | The program can reliably keep running even if the error is ignored |

Swallowing exceptions is usually not a good idea, because it buries the information that would tell you what went wrong. Still, it can be better than terminating suddenly or running into undefined behavior.

A better way is to **give the caller a chance to handle the exception**.

```cpp
class DBConnectionWrapper {
public:
    explicit DBConnectionWrapper(DBConnection connection) : db(connection) {}

    void close() {                      // call this if you want to handle the exception
        db.close();
        closed = true;
    }

    ~DBConnectionWrapper() {
        if (closed) return;
        try {
            db.close();                 // close it for callers who didn't
        } catch (...) {
            // log it
        }
    }

private:
    DBConnection db;
    bool closed = false;
};
```

Calling `close()` is optional, so this doesn't push the burden onto the caller.

## 9. Don't call virtual functions in constructors or destructors

If you come from Java or C#, be especially careful with this one.

```cpp
#include <iostream>

class A {
public:
    A() { print(); }
    virtual ~A() = default;
    virtual void print() const { std::cout << "A\n"; }
};

class B : public A {
public:
    void print() const override { std::cout << "B " << value << '\n'; }

private:
    int value = 1;
};

int main() {
    B b;            // A
    b.print();      // B 1
}
```

We created a `B`, but the constructor calls `A::print()`. Constructors run in the order `A`, `B`, so while `A`'s constructor is running, `B`'s members are not initialized yet. Calling `B`'s function at that point would read garbage, so C++ treats the object as an `A` in the meantime. Destructors run in the opposite order, and for the same reason `B`'s functions are not called from `A`'s destructor.

If each derived class needs different initialization, pass the necessary values to the base constructor, or have a separate function that is called once the object is fully built. Unreal Engine's `BeginPlay` and `PostInitializeComponents` are functions of this kind.

## 10. Have assignment operators return a reference to *this

In C++ you can chain assignments, and they are evaluated from the right.

```cpp
int x, y, z;
x = y = z = 15;                 // x = (y = (z = 15))
```

Follow the convention so that your own types can be used this way too. The same goes for operators like `+=`.

```cpp
class Widget {
public:
    Widget& operator=(const Widget& rhs) {
        // …
        return *this;
    }
    Widget& operator+=(const Widget& rhs) {
        // …
        return *this;
    }
};
```

## 11. Make self-assignment safe

You will probably never write `w = w;`, but in `v[i] = v[j];` or `*px = *py;` the two can always turn out to be the same object.

This is a problem for classes that manage resources themselves.

```cpp
Widget& Widget::operator=(const Widget& rhs) {
    delete pb;                      // if rhs is this object, rhs.pb is gone too
    pb = new Bitmap(*rhs.pb);       // reads deleted memory
    return *this;
}
```

There are three ways to fix it.

**Check whether it is the same object.** This is the most direct way, but one problem remains: if `new` throws, `pb` is left pointing at deleted memory.

```cpp
if (this == &rhs) return *this;
```

**Create the new one first, then delete.** Just changing the order solves both self-assignment and exceptions.

```cpp
Widget& Widget::operator=(const Widget& rhs) {
    Bitmap* old = pb;
    pb = new Bitmap(*rhs.pb);
    delete old;
    return *this;
}
```

**Copy and swap.** Take the parameter by value, so the compiler does the copying, and just swap the contents. The old resource is freed when `rhs` goes away.

```cpp
Widget& Widget::operator=(Widget rhs) {
    std::swap(pb, rhs.pb);
    return *this;
}
```

If you leave resources to `std::unique_ptr` or `std::vector` from the start, you rarely need to write an assignment operator at all.

## 12. Copy all parts of an object

The copy functions the compiler generates copy every member. But once you write them yourself, the compiler says nothing if you leave a member out. Every time you add a member, you have to update the copy functions too.

It is especially easy to miss something in a derived class.

```cpp
class PriorityCustomer : public Customer {
public:
    // Customer's members are not copied and get their default values
    PriorityCustomer(const PriorityCustomer& rhs) : priority(rhs.priority) {}

private:
    int priority = 0;
};
```

You have to call the base class's copy functions too.

```cpp
class PriorityCustomer : public Customer {
public:
    PriorityCustomer(const PriorityCustomer& rhs)
        : Customer(rhs), priority(rhs.priority) {}

    PriorityCustomer& operator=(const PriorityCustomer& rhs) {
        Customer::operator=(rhs);
        priority = rhs.priority;
        return *this;
    }

private:
    int priority = 0;
};
```

The two functions look alike, so you may be tempted to call one from the other. But the copy constructor **creates** an object and the assignment operator changes one that **already exists**, so neither can stand in for the other. If they share a lot of code, move it into a `private` function such as `init` and call that from both.

## Summary

Today, much of this chapter can be reduced to one sentence. **Leave resources to smart pointers and containers, and don't write the five functions (destructor, two copy, two move) at all.** This is called the rule of zero. If you do have to write one of them, check all the others too.
