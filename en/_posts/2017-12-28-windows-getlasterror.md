---
title: Windows error handling and GetLastError
description: How Windows functions report failure, how to find the cause with GetLastError, and how to turn it into a readable message.
date: 2017-12-28 00:17:00 +0900
updated: 2026-12-25
tags: [windows, cpp]
ref: windows-getlasterror
original: https://zenoahn.tistory.com/68
---

## Detecting failure from the return value

Most Windows functions report success or failure through their return value. The value that means failure depends on the type.

| Return type | Value on failure |
| --- | --- |
| `VOID` | The function can't fail. There aren't many of these |
| `BOOL` | 0. Success is any nonzero value, so compare with `FALSE`, not with `TRUE` (1) |
| `HANDLE` | Usually `NULL`. Some functions, such as `CreateFile`, return `INVALID_HANDLE_VALUE` (-1), so check the documentation |
| `PVOID` | `NULL`. On success, the address of the memory that holds the data |
| `LONG`, `DWORD` | Depends on the function. For functions that return a count, failure is usually 0 or -1. Always check the documentation |

## Finding the cause: GetLastError

Once you know that a function failed, you want to know why. Windows has a 32-bit number for every error that can occur, and `GetLastError` gives you that number.

```c
DWORD GetLastError(void);
```

When a Windows function fails, it records the error number in **the calling thread's own storage** (thread-local storage). `GetLastError` just returns the last number recorded there. Each thread has its own, so threads that fail at the same time don't overwrite each other's numbers.

The numbers are listed in `WinError.h`.

```c
#define ERROR_SUCCESS               0L
#define ERROR_INVALID_FUNCTION      1L
#define ERROR_FILE_NOT_FOUND        2L
#define ERROR_PATH_NOT_FOUND        3L
#define ERROR_TOO_MANY_OPEN_FILES   4L
#define ERROR_ACCESS_DENIED         5L
```

### Call it right away

When a function fails, call `GetLastError` **immediately**. Functions that write a log or close a handle use Windows functions internally too, so the number can change in between.

> Whether a function records `ERROR_SUCCESS` when it succeeds depends on the function. If it doesn't, the number from an earlier failure is still there. So don't use `GetLastError() != 0` to detect failure. Check the return value first, then call it.
{: .warning}

## It can also tell you why something succeeded

`CreateEvent`, which creates a named event, succeeds in both of these cases.

1. It created a new kernel object.
2. An object with the same name already existed, and it opened that one.

If you need to know which, check `GetLastError` even though the call succeeded. This only works for functions whose documentation says so.

```c
HANDLE event = CreateEventW(NULL, FALSE, FALSE, L"MyEvent");
if (event == NULL) {
    // failed
} else if (GetLastError() == ERROR_ALREADY_EXISTS) {
    // opened an event that already existed
}
```

This is a common way to stop a program from running twice.

## Turning the number into a message

### During development

Enter the number in **Tools > Error Lookup** in Visual Studio to see its description. While debugging, put `@err,hr` in the Watch window. It keeps showing the last error number and its description. In a Command Prompt, use `net helpmsg 2`, for example.

### Inside your program

To show the message to users or write it to a log, use `FormatMessage`.

```cpp
#include <windows.h>
#include <cstdio>
#include <string>

std::wstring errorMessage(DWORD code) {
    wchar_t* buffer = nullptr;
    DWORD length = FormatMessageW(
        FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM |
            FORMAT_MESSAGE_IGNORE_INSERTS,
        nullptr, code, 0, reinterpret_cast<wchar_t*>(&buffer), 0, nullptr);

    std::wstring message = length ? std::wstring(buffer, length) : L"unknown error";
    LocalFree(buffer);
    return message;
}

int main() {
    HANDLE file = CreateFileW(L"no-such-file.txt", GENERIC_READ, 0, nullptr,
                              OPEN_EXISTING, 0, nullptr);
    if (file == INVALID_HANDLE_VALUE) {
        DWORD code = GetLastError();        // save it before calling anything else
        std::wprintf(L"error %lu: %ls\n", code, errorMessage(code).c_str());
        return 1;
    }
    CloseHandle(file);
}
```

- `FORMAT_MESSAGE_ALLOCATE_BUFFER`: allocates as much memory as the message needs. Free it with `LocalFree` when you're done.
- `FORMAT_MESSAGE_IGNORE_INSERTS`: leaves placeholders such as `%1` in the message unfilled. Without it, the function tries to read arguments you never passed, which causes trouble.

In C++, `std::system_category().message(code)` (from `<system_error>`) gives you the same message.

References: *Windows via C/C++* by Jeffrey Richter, chapter 1, [GetLastError documentation](https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-getlasterror)
