---
title: if statements with an initializer in C++17
description: Syntax for creating a variable inside an if statement and testing it right away, so it only lives where you need it.
date: 2018-02-06 23:29:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: if-with-initializer
original: https://zenoahn.tistory.com/77
---

Here is a short look, in code, at a nice feature added in C++17.

```cpp
bool ret = foo();
if (ret) {
    std::cout << "success";
}
// ret is still alive here
```

Now you can write it like this.

```cpp
if (bool ret = foo(); ret) {    // (create a variable; test a condition)
    std::cout << "success";
}
// ret doesn't exist here
```

`ret` exists only inside the `if` and the `else` that goes with it.

I like this syntax for two reasons.

1. The variable disappears as soon as you are done with it, so you can't use it again later by mistake.
2. You can keep using the same name instead of inventing `ret2` and `ret3`.

## Where it fits well

You will use it most often when looking up a value in a map.

```cpp
if (auto it = users.find(id); it != users.end())
    std::cout << it->second;
else
    std::cout << "not found";
```

It is also good for holding a lock only while the `if` statement runs. `lock` is released when the `if` and `else` are done.

```cpp
if (std::lock_guard lock(mutex); !queue.empty()) {
    // take an item while holding the lock
}
```

Be careful not to leave out the name `lock` here. Without a name, as in `std::lock_guard{mutex}`, you get a temporary object that disappears as soon as it is created, and the lock is released right away.

`switch` works the same way.

```cpp
switch (auto state = connection.state(); state) {
    // …
}
```

If the value itself can be tested as true or false, like a pointer, the short syntax that has always been there is enough.

```cpp
if (auto* actor = FindActor(name))
    actor->Destroy();
```
