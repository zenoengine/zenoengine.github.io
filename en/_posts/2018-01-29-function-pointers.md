---
title: Function pointers and jump tables
description: How to declare and use function pointers, plus two applications, a jump table and a map of functions you can change at runtime.
date: 2018-01-29 01:04:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: function-pointers
original: https://zenoahn.tistory.com/74
---

A pointer points to an address. The kind you see most often points to the address of a variable.

```cpp
int value = 10;
int* p = &value;
```

Functions also live somewhere in memory, so they have addresses too. A function pointer points to one of those.

## Declaring and calling

```text
return_type (*pointer_name)(parameters);
```

The parentheses are required. `int *p(int, int)` declares a function that returns `int*`.

```cpp
#include <iostream>

int Add(int a, int b) { return a + b; }
int Sub(int a, int b) { return a - b; }

int main() {
    int (*op)(int, int) = Add;
    std::cout << op(3, 2) << '\n';      // 5

    op = Sub;
    std::cout << op(3, 2) << '\n';      // 1
}
```

The syntax is awkward, so an alias makes it easier to read.

```cpp
using Operation = int (*)(int, int);

Operation op = Add;
```

## Use 1. Jump tables

If you put function pointers in an array, you can pick a function by number and call it. An array like this is called a jump table.

```cpp
#include <iostream>
#include <iterator>

void Move() { std::cout << "move\n"; }
void Attack() { std::cout << "attack\n"; }
void Chat() { std::cout << "chat\n"; }

void (*const handlers[])() = {Move, Attack, Chat};

int main() {
    int command;
    std::cin >> command;

    if (command >= 0 && command < static_cast<int>(std::size(handlers)))
        handlers[command]();
    else
        std::cout << "unknown command\n";
}
```

However many commands there are, it takes a single array read, so it is `O(1)`. This is useful for things identified by a number, such as network packets or events.

> Check **both ends of the range**. If you use a number from outside as is, the program treats whatever lies beyond the array as a function address and jumps to it. At first I checked only the upper end, and entering 0 made it read index `-1`.
{: .warning}

If you write a `switch` whose `case` numbers are close together, the compiler may build a table like this on its own. So there is no need to write one by hand just for speed. Use it when you want the handlers laid out as a table, or when you want to build the table somewhere else and pass it in.

## Use 2. A function map you can change at runtime

A jump table has a fixed size, and if the numbers are far apart it ends up with a lot of empty slots. It is also awkward to stop handling certain commands depending on the situation.

For example, a disabled button should not handle clicks. You could keep a `bool` and check it, but you can also add the handler to a map when the button is enabled and remove it when the button is disabled.

```cpp
#include <functional>
#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::unordered_map<std::string, std::function<void()>> handlers;

    int clicks = 0;
    handlers["click"] = [&clicks] { std::cout << "clicks: " << ++clicks << '\n'; };

    auto dispatch = [&handlers](const std::string& event) {
        if (auto it = handlers.find(event); it != handlers.end())
            it->second();
        else
            std::cout << event << ": ignored\n";
    };

    dispatch("click");          // clicks: 1
    handlers.erase("click");    // disable the button
    dispatch("click");          // click: ignored
}
```

I used `std::function` here instead of a function pointer. A function pointer can't hold a lambda that remembers outside variables, but `std::function` can hold anything callable.

| | Function pointer | `std::function` |
| --- | --- | --- |
| Can hold | Functions, lambdas without captures | Functions, any lambda, function objects |
| Size and cost | One address | A bit larger, and may allocate memory |
| Good for | Static tables, callbacks for C libraries | Registering callbacks, event handling |
