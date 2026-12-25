---
title: "Effective C++ 2장: 생성자, 소멸자, 대입 연산자"
description: 『Effective C++』 5~12번 항목을 읽고 정리했습니다. C++11 이후로 달라진 방법도 함께 적었습니다.
date: 2021-05-12 21:19:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: effective-cpp-chapter-2
original: https://zenoahn.tistory.com/113
---

클래스에 거의 빠지지 않고 들어 있는 것이 생성자, 소멸자, 대입 연산자다. 스콧 마이어스의 『Effective C++』 2장은 이것들을 다룬다. 항목별로 읽은 내용을 정리하고, 책이 나온 뒤 C++11에서 달라진 것을 덧붙였다.

## 5. C++이 몰래 만들어 두는 함수를 알아 두자

빈 클래스를 만들어도 필요하면 컴파일러가 함수를 만들어 넣는다.

```cpp
class Empty {};

// 컴파일러가 보는 모습
class Empty {
public:
    Empty() {}
    Empty(const Empty& rhs) {}
    ~Empty() {}
    Empty& operator=(const Empty& rhs) { return *this; }
};
```

- 기본 생성자와 소멸자는 부모와 멤버의 생성자, 소멸자를 부르는 자리다.
- 복사 생성자와 복사 대입 연산자는 정적이 아닌 멤버를 하나씩 복사한다.
- C++11부터는 이동 생성자와 이동 대입 연산자도 만들어진다. 단, 소멸자나 복사 함수를 직접 만들면 이동 함수는 만들어지지 않는다.

만들 수 없거나 말이 되지 않는 경우에는 만들지 않는다.

```cpp
class Object {
public:
    explicit Object(std::string& name) : nameRef(name) {}

private:
    std::string& nameRef;       // 참조 멤버
};

Object a(x), b(y);
a = b;                          // 컴파일 오류
```

참조는 처음 가리킨 대상을 바꿀 수 없으므로 대입 연산자를 만들 수 없다. `const` 멤버가 있을 때도 같다.

## 6. 컴파일러가 만드는 함수가 필요 없다면 확실히 막자

복사되면 안 되는 클래스가 있다. 지금은 `= delete`로 막는다.

```cpp
class HomeForSale {
public:
    HomeForSale() = default;
    HomeForSale(const HomeForSale&) = delete;
    HomeForSale& operator=(const HomeForSale&) = delete;
};
```

책이 나올 때는 `delete`가 없어서 두 가지 방법을 썼다. 오래된 코드에서 지금도 볼 수 있다.

1. `private`에 **선언만 하고 정의하지 않는다**. 클래스 안이나 `friend`에서 부르면 컴파일은 되고 링크할 때 오류가 난다.
2. 복사를 막은 클래스를 상속받는다. 부모를 복사할 수 없으니 컴파일할 때 오류가 난다. `boost::noncopyable`이나 언리얼 엔진의 `FNoncopyable`이 이 방법이다.

`= delete`는 복사가 아닌 함수에도 쓸 수 있다. 원하지 않는 형 변환을 막을 때 유용하다.

```cpp
struct Id {
    explicit Id(long long);
    Id(long) = delete;          // long으로는 만들 수 없다
};
```

## 7. 다형성을 가진 부모 클래스의 소멸자는 가상으로 만들자

```cpp
class Timer {
public:
    ~Timer() {}                 // 가상 소멸자가 아니다
};

class AtomicTimer : public Timer { /* … */ };

Timer* timer = new AtomicTimer;
delete timer;                   // 정의되지 않은 동작
```

부모 포인터로 지우는데 소멸자가 가상이 아니면 정의되지 않은 동작이다. 보통은 `Timer`의 소멸자만 불려서 `AtomicTimer`가 가진 자원이 새어 나간다. `virtual ~Timer() = default;`로 고치면 된다.

- 가상 함수가 하나라도 있는 클래스라면 소멸자도 가상으로 만든다.
- 부모로 쓰려고 만든 클래스가 아니라면 가상으로 만들지 않는다. 가상 함수표를 가리키는 포인터만큼 객체가 커진다.
- 가상 소멸자가 없는 클래스를 상속받지 않는다. `std::string`이나 `std::vector`가 그렇다.

C++11부터는 `final`을 붙여 상속을 아예 막을 수 있다.

```cpp
class AtomicTimer final : public Timer { /* … */ };
```

## 8. 예외가 소멸자를 빠져나가지 않게 하자

예외가 처리되는 동안 지역 객체의 소멸자들이 불린다. 이때 소멸자가 또 예외를 던지면 예외가 동시에 두 개가 되고, 프로그램은 그대로 종료된다(`std::terminate`). C++11부터는 소멸자가 기본으로 `noexcept`라서, 다른 예외가 없더라도 소멸자 밖으로 예외가 나가면 바로 종료된다.

데이터베이스 연결을 감싸는 클래스를 보자. `close()`는 실패하면 예외를 던진다.

```cpp
class DBConnectionWrapper {
public:
    explicit DBConnectionWrapper(DBConnection connection) : db(connection) {}

    ~DBConnectionWrapper() { db.close(); }      // 예외가 나갈 수 있다

private:
    DBConnection db;
};
```

막는 방법은 두 가지다.

| 방법 | 어울리는 때 |
| --- | --- |
| `catch`에서 기록하고 `std::abort()`로 끝낸다 | 이 오류가 난 뒤에는 더 실행할 수 없을 때 |
| `catch`에서 기록하고 삼킨다 | 오류를 무시해도 프로그램이 믿을 만하게 계속 돌아갈 때 |

예외를 삼키는 것은 무엇이 잘못됐는지 알려 줄 정보를 묻어 버리므로 대개 좋은 생각이 아니다. 그래도 갑자기 종료되거나 정의되지 않은 동작에 빠지는 것보다는 나을 때가 있다.

더 좋은 방법은 **쓰는 쪽에서 예외를 처리할 기회를 주는 것**이다.

```cpp
class DBConnectionWrapper {
public:
    explicit DBConnectionWrapper(DBConnection connection) : db(connection) {}

    void close() {                      // 예외를 처리하고 싶다면 이것을 부른다
        db.close();
        closed = true;
    }

    ~DBConnectionWrapper() {
        if (closed) return;
        try {
            db.close();                 // 부르지 않았다면 대신 닫아 준다
        } catch (...) {
            // 기록을 남긴다
        }
    }

private:
    DBConnection db;
    bool closed = false;
};
```

`close()`를 꼭 불러야 하는 것은 아니어서, 쓰는 쪽에 부담을 떠넘기지 않는다.

## 9. 생성자와 소멸자에서 가상 함수를 부르지 말자

Java나 C#을 쓰다 온 사람이라면 특히 주의해야 한다.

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

`B`를 만들었는데 생성자에서는 `A::print()`가 불린다. 생성자는 `A`, `B` 순서로 불리므로, `A`의 생성자가 도는 동안에는 `B`의 멤버가 아직 초기화되지 않았다. 이때 `B`의 함수를 부르면 쓰레기 값을 읽게 되므로, C++은 그동안 이 객체를 `A`로 취급한다. 소멸자는 순서가 반대이고, 같은 이유로 `A`의 소멸자에서는 `B`의 함수가 불리지 않는다.

자식마다 다르게 초기화해야 한다면 필요한 값을 부모의 생성자에 넘기거나, 다 만들어진 뒤 부르는 함수를 따로 둔다. 언리얼 엔진의 `BeginPlay`나 `PostInitializeComponents`가 이런 함수다.

## 10. 대입 연산자는 *this의 참조를 돌려주게 하자

C++에서는 대입을 이어서 쓸 수 있고, 오른쪽부터 계산된다.

```cpp
int x, y, z;
x = y = z = 15;                 // x = (y = (z = 15))
```

직접 만든 타입도 이렇게 쓸 수 있도록 관례를 따른다. `+=` 같은 연산자도 마찬가지다.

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

## 11. 자기 자신을 대입해도 괜찮게 만들자

`w = w;`라고 쓸 일은 없을 것 같지만, `v[i] = v[j];`나 `*px = *py;`에서는 언제든 같은 객체일 수 있다.

자원을 직접 관리하는 클래스라면 문제가 된다.

```cpp
Widget& Widget::operator=(const Widget& rhs) {
    delete pb;                      // rhs가 나 자신이면 rhs.pb도 사라진다
    pb = new Bitmap(*rhs.pb);       // 지운 메모리를 읽는다
    return *this;
}
```

고치는 방법은 세 가지다.

**같은 객체인지 확인한다.** 가장 직접적이지만, `new`가 예외를 던지면 `pb`가 지워진 메모리를 가리킨 채 남는 문제는 그대로다.

```cpp
if (this == &rhs) return *this;
```

**새로 만든 다음 지운다.** 순서만 바꿨는데 자기 대입과 예외가 모두 해결된다.

```cpp
Widget& Widget::operator=(const Widget& rhs) {
    Bitmap* old = pb;
    pb = new Bitmap(*rhs.pb);
    delete old;
    return *this;
}
```

**복사한 다음 맞바꾼다(copy and swap).** 매개변수를 값으로 받아 복사는 컴파일러에게 맡기고, 내용만 바꾼다. 옛 자원은 `rhs`가 사라지면서 함께 해제된다.

```cpp
Widget& Widget::operator=(Widget rhs) {
    std::swap(pb, rhs.pb);
    return *this;
}
```

처음부터 `std::unique_ptr`이나 `std::vector`에 자원을 맡기면 대입 연산자를 직접 만들 일 자체가 줄어든다.

## 12. 객체의 모든 부분을 빠짐없이 복사하자

컴파일러가 만들어 주는 복사 함수는 모든 멤버를 복사한다. 하지만 직접 만들기 시작하면 멤버를 빠뜨려도 컴파일러는 아무 말도 하지 않는다. 멤버를 추가할 때마다 복사 함수도 고쳐야 한다.

상속받은 클래스에서 특히 빠뜨리기 쉽다.

```cpp
class PriorityCustomer : public Customer {
public:
    // Customer의 멤버는 복사되지 않고 기본값이 된다
    PriorityCustomer(const PriorityCustomer& rhs) : priority(rhs.priority) {}

private:
    int priority = 0;
};
```

부모의 복사 함수도 불러 줘야 한다.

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

두 함수의 내용이 비슷하다고 한쪽에서 다른 쪽을 부르고 싶어질 수 있다. 하지만 복사 생성자는 객체를 **만드는** 것이고 대입 연산자는 **이미 있는** 객체를 바꾸는 것이라 서로 대신할 수 없다. 겹치는 코드가 많다면 `init` 같은 `private` 함수로 빼서 양쪽에서 부른다.

## 정리

지금은 이 장의 많은 부분을 한 문장으로 줄일 수 있다. **자원은 스마트 포인터와 컨테이너에 맡기고, 다섯 함수(소멸자, 복사 두 개, 이동 두 개)는 아예 만들지 않는다.** 이것을 0의 법칙(rule of zero)이라고 부른다. 하나라도 직접 만들어야 한다면 나머지도 모두 확인한다.
