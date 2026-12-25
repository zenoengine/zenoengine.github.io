---
title: Windows 오류 처리와 GetLastError
description: Windows 함수가 실패를 알리는 방식과, GetLastError로 원인을 찾고 사람이 읽을 수 있는 메시지로 바꾸는 방법.
date: 2017-12-28 00:17:00 +0900
updated: 2026-12-25
tags: [windows, cpp]
ref: windows-getlasterror
original: https://zenoahn.tistory.com/68
---

## 반환값으로 실패 알아내기

Windows 함수는 대부분 반환값으로 성공과 실패를 알린다. 자료형마다 실패를 나타내는 값이 다르다.

| 반환형 | 실패했을 때의 값 |
| --- | --- |
| `VOID` | 실패하지 않는 함수다. 이런 함수는 많지 않다 |
| `BOOL` | 0. 성공하면 0이 아닌 값을 돌려주므로 `TRUE`(1)가 아니라 `FALSE`와 비교해야 한다 |
| `HANDLE` | 대개 `NULL`. `CreateFile`처럼 `INVALID_HANDLE_VALUE`(-1)를 돌려주는 함수도 있어 문서를 확인해야 한다 |
| `PVOID` | `NULL`. 성공하면 데이터가 있는 메모리의 주소 |
| `LONG`, `DWORD` | 함수마다 다르다. 개수를 돌려주는 함수는 대개 0이나 -1이 실패다. 반드시 문서를 확인한다 |

## 실패한 원인 찾기: GetLastError

실패했다는 것을 알았다면 이유가 궁금하다. Windows는 발생할 수 있는 오류마다 32비트 번호를 정해 두었고, `GetLastError`로 그 번호를 얻는다.

```c
DWORD GetLastError(void);
```

Windows 함수는 실패하면 오류 번호를 **호출한 스레드의 저장소**(thread-local storage)에 기록한다. `GetLastError`는 거기서 마지막에 기록된 번호를 꺼내 올 뿐이다. 스레드마다 따로 저장하므로 여러 스레드가 동시에 실패해도 서로의 번호를 덮어쓰지 않는다.

번호의 목록은 `WinError.h`에 있다.

```c
#define ERROR_SUCCESS               0L
#define ERROR_INVALID_FUNCTION      1L
#define ERROR_FILE_NOT_FOUND        2L
#define ERROR_PATH_NOT_FOUND        3L
#define ERROR_TOO_MANY_OPEN_FILES   4L
#define ERROR_ACCESS_DENIED         5L
```

### 바로 불러야 한다

함수가 실패하면 **곧바로** `GetLastError`를 부른다. 로그를 찍거나 핸들을 닫는 함수도 내부에서 Windows 함수를 쓰기 때문에, 그 사이에 번호가 바뀔 수 있다.

> 성공했을 때 `ERROR_SUCCESS`를 기록하는지는 함수마다 다르다. 기록하지 않는 함수라면 예전에 실패한 번호가 그대로 남아 있다. 그래서 `GetLastError() != 0`으로 실패를 판단하면 안 되고, 반환값으로 실패를 확인한 다음에 불러야 한다.
{: .warning}

## 성공한 이유를 알려 주기도 한다

이름 있는 이벤트를 만드는 `CreateEvent`는 다음 두 경우에 모두 성공한다.

1. 새 커널 오브젝트를 만들었다.
2. 같은 이름의 오브젝트가 이미 있어서 그것을 열었다.

어느 쪽인지 구분해야 한다면 성공했더라도 `GetLastError`를 확인한다. 문서에 이런 내용이 적혀 있는 함수에만 쓸 수 있는 방법이다.

```c
HANDLE event = CreateEventW(NULL, FALSE, FALSE, L"MyEvent");
if (event == NULL) {
    // 실패
} else if (GetLastError() == ERROR_ALREADY_EXISTS) {
    // 이미 있던 이벤트를 열었다
}
```

같은 프로그램이 두 번 실행되는 것을 막을 때 이 방법을 자주 쓴다.

## 번호를 메시지로 바꾸기

### 개발하는 동안

Visual Studio의 **도구 > 오류 조회**(Error Lookup)에 번호를 넣으면 설명이 나온다. 디버깅 중이라면 조사식 창에 `@err,hr`을 넣어 둔다. 마지막 오류 번호와 설명을 계속 볼 수 있다. 명령 창에서는 `net helpmsg 2`처럼 확인한다.

### 프로그램 안에서

사용자에게 보여 주거나 로그로 남기려면 `FormatMessage`를 쓴다.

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
        DWORD code = GetLastError();        // 다른 함수를 부르기 전에 저장한다
        std::wprintf(L"error %lu: %ls\n", code, errorMessage(code).c_str());
        return 1;
    }
    CloseHandle(file);
}
```

- `FORMAT_MESSAGE_ALLOCATE_BUFFER`: 필요한 만큼 메모리를 할당해 준다. 다 쓰면 `LocalFree`로 해제한다.
- `FORMAT_MESSAGE_IGNORE_INSERTS`: 메시지 안에 `%1` 같은 자리가 있어도 채우지 않는다. 빠뜨리면 넘기지 않은 인자를 읽으려다 문제가 생긴다.

C++에서는 `std::system_category().message(code)`(`<system_error>`)로도 같은 메시지를 얻을 수 있다.

참고: 『제프리 리처의 Windows via C/C++』 1장, [GetLastError 문서](https://learn.microsoft.com/ko-kr/windows/win32/api/errhandlingapi/nf-errhandlingapi-getlasterror)
