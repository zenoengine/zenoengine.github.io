---
title: Why scanf loops forever when you type a letter
description: "Type a letter into scanf(\"%d\") and it keeps rereading the same input. How to clear what is left, and why not to use fflush(stdin)."
date: 2017-03-20 23:46:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: scanf-infinite-loop
original: https://zenoahn.tistory.com/54
---

If you type a letter into a program that expects a number, it sometimes loops endlessly without waiting for input.

```c
while (1) {
    int number = 0;
    printf("Number: ");
    scanf("%d", &number);
    printf("You entered: %d\n", number);
}
```

Type `a`, and it prints `You entered: 0` over and over.

## Why it happens

When `scanf` fails to read something, it **leaves the character in the input buffer**. On the next pass, `scanf` meets the same `a` and fails again. It never gets a chance to ask for new input.

## The fix

`scanf` returns the number of items it read successfully. Check that value, and if it failed, read the rest of the line and throw it away.

```c
#include <stdio.h>

int main(void) {
    int number;

    while (1) {
        printf("Number: ");
        int result = scanf("%d", &number);

        if (result == EOF)
            break;                      // end of input

        if (result == 1)
            printf("You entered: %d\n", number);
        else
            printf("Please enter a number\n");

        int c;                          // discard the rest of the line
        while ((c = getchar()) != '\n' && c != EOF) {}
    }
    return 0;
}
```

`c` is an `int` rather than a `char` so that `EOF` can be told apart from real characters.

You can also read a whole line first and then parse it. This is simpler, because nothing stays in the buffer when parsing fails.

```c
char line[100];

while (fgets(line, sizeof line, stdin)) {
    int number;
    if (sscanf(line, "%d", &number) == 1)
        printf("You entered: %d\n", number);
}
```

`cin` in C++ behaves the same way. You have to clear the error state and discard the rest of the line.

```cpp
if (!(std::cin >> number)) {
    std::cin.clear();
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
}
```

## Why not fflush(stdin)?

`fflush` writes out what has piled up in an **output** buffer. The standard leaves its use on an input stream undefined, so it may or may not work depending on the compiler and version. Visual Studio used to clear the input buffer, but since 2015 it does nothing.

I first solved this with `fseek(stdin, 0, SEEK_END)`, but that isn't guaranteed to work on console input either. The methods above work everywhere.

References: [What is the use of fflush(stdin)](https://stackoverflow.com/questions/18170410/what-is-the-use-of-fflushstdin-in-c-programming), [Entering a character for %d](https://stackoverflow.com/questions/25945791/character-input-in-scanfd-value)
