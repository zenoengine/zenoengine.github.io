---
title: When Visual Studio indents the line after UPROPERTY
description: Four ways to stop Visual Studio from adding an extra indent to the line after UPROPERTY or GENERATED_BODY.
date: 2016-12-31 01:14:00 +0900
updated: 2026-12-25
tags: [unreal-engine, dev-tools]
ref: ue4-macro-indentation
original: https://zenoahn.tistory.com/37
---

While learning Unreal Engine 4, I was annoyed that every time I used a macro like `UPROPERTY` or `GENERATED_BODY`, the next line got an extra indent.

```cpp
UPROPERTY(EditAnywhere)
    int32 Count = 0;        // pushed in like this
```

It happens because Visual Studio sees a macro without a semicolon as an unfinished statement. These are the solutions I found.

## 1. Use ClangFormat

This is the one I recommend today. Put a `.clang-format` file in the project folder, and everyone who clones the repository gets the same formatting.

```yaml
BasedOnStyle: LLVM
IndentWidth: 4
AccessModifierOffset: -4
BreakBeforeBraces: Allman
ColumnLimit: 120
SortIncludes: false
StatementMacros: [GENERATED_BODY, UCLASS, USTRUCT, UENUM, UPROPERTY, UFUNCTION]
```

Visual Studio 2017 and later read this file automatically. Format the whole document with `Ctrl+K`, `Ctrl+D`, and the indented lines go back to where they belong. `SortIncludes: false` keeps the order of the `#include` lines unchanged, because `.generated.h` must always come last.

## 2. Change the indenting option

Under **Tools > Options > Text Editor > C/C++ > Tabs**, change the indenting from **Smart** to **Block**. The line after a macro no longer moves, but you lose other things too.

- The line after `public:` isn't indented for you.
- Neither is the line after an `if` without braces.

## 3. Install an extension

I put a script that solves this problem in [ue4-vs-extensions](https://github.com/zenoengine/ue4-vs-extensions). First install an extension called [Visual Commander](https://vlasovstudio.com/visual-commander/), then import the `.vcmd` file. I wrote it in 2016 and haven't tested it with recent versions of Visual Studio.

## 4. The cheap trick

Put a semicolon after the macro, enjoy a little peace of mind, and delete it before you compile.

At first I gave up on option 2 because smart indenting turned out to be handier than I expected, and option 3 was too much bother to install, so I tried to get by with option 4. Today, option 1 is all you need.
