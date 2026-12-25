---
title: 함수 포인터와 점프 테이블
description: 함수 포인터를 선언하고 쓰는 법과, 이를 응용한 점프 테이블, 실행 중에 바꿀 수 있는 함수 맵.
date: 2018-01-29 01:04:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: function-pointers
original: https://zenoahn.tistory.com/74
---

포인터는 주소를 가리킨다. 흔히 보는 것은 변수의 주소를 가리키는 포인터다.

```cpp
int value = 10;
int* p = &value;
```

함수도 메모리 어딘가에 있으므로 주소가 있다. 이 주소를 가리키는 것이 함수 포인터다.

## 선언하고 부르기

```text
반환형 (*포인터이름)(매개변수들);
```

괄호가 꼭 필요하다. `int *p(int, int)`라고 쓰면 `int*`를 돌려주는 함수의 선언이 된다.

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

모양이 복잡하니 별칭을 만들어 쓰는 편이 읽기 좋다.

```cpp
using Operation = int (*)(int, int);

Operation op = Add;
```

## 응용 1. 점프 테이블

함수 포인터를 배열에 담으면 번호로 함수를 골라 부를 수 있다. 이런 배열을 점프 테이블(jump table)이라고 한다.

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

명령이 아무리 많아도 배열에서 한 번 읽으면 되니 `O(1)`이다. 네트워크 패킷이나 이벤트처럼 번호로 구분되는 것을 처리할 때 유용하다.

> 번호의 **범위를 위아래 모두** 확인해야 한다. 외부에서 받은 번호를 그대로 쓰면 배열 밖의 값을 함수 주소로 여기고 뛰어든다. 처음에는 위쪽만 확인했다가 0을 넣으면 `-1`번을 읽는 실수를 했다.
{: .warning}

`switch`로 써도 `case`의 번호가 촘촘하면 컴파일러가 알아서 이런 표를 만들기도 한다. 그러니 속도만 보고 직접 만들 필요는 없다. 처리 함수를 표로 정리하고 싶거나, 표를 다른 곳에서 만들어 넘기고 싶을 때 쓰면 된다.

## 응용 2. 실행 중에 바꾸는 함수 맵

점프 테이블은 크기가 정해져 있고, 번호가 띄엄띄엄하면 빈칸이 많이 생긴다. 상황에 따라 어떤 명령을 처리하지 않게 하기도 번거롭다.

예를 들어 버튼이 비활성화되면 클릭을 처리하지 않아야 한다. `bool` 변수를 하나 두고 검사해도 되지만, 버튼이 켜지고 꺼질 때 처리 함수를 맵에 넣고 빼는 방법도 있다.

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
    handlers.erase("click");    // 버튼 비활성화
    dispatch("click");          // click: ignored
}
```

함수 포인터 대신 `std::function`을 썼다. 함수 포인터에는 바깥 변수를 기억하는 람다를 담을 수 없지만, `std::function`에는 부를 수 있는 것이면 무엇이든 담을 수 있다.

| | 함수 포인터 | `std::function` |
| --- | --- | --- |
| 담을 수 있는 것 | 함수, 캡처 없는 람다 | 함수, 모든 람다, 함수 객체 |
| 크기와 비용 | 주소 하나 | 조금 더 크고, 메모리를 할당하기도 한다 |
| 어울리는 곳 | 정적인 표, C 라이브러리의 콜백 | 콜백 등록, 이벤트 처리 |
