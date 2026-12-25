---
title: scanf에 문자를 넣으면 무한루프에 빠지는 이유
description: "scanf(\"%d\")에 문자를 입력하면 같은 입력을 계속 다시 읽습니다. 남은 입력을 비우는 방법과 fflush(stdin)을 쓰면 안 되는 이유."
date: 2017-03-20 23:46:00 +0900
updated: 2026-12-25
tags: [cpp]
ref: scanf-infinite-loop
original: https://zenoahn.tistory.com/54
---

숫자를 받는 프로그램에 문자를 넣으면 입력을 기다리지 않고 끝없이 돌 때가 있습니다.

```c
while (1) {
    int number = 0;
    printf("숫자: ");
    scanf("%d", &number);
    printf("입력한 값: %d\n", number);
}
```

`a`를 입력하면 `입력한 값: 0`이 계속 출력됩니다.

## 이유

`scanf`는 읽는 데 실패하면 그 글자를 **입력 버퍼에 그대로 남겨 둡니다**. 다음 반복에서 `scanf`를 불러도 남아 있던 `a`를 다시 만나고, 또 실패합니다. 새로 입력받을 틈이 없습니다.

## 해결

`scanf`는 읽는 데 성공한 개수를 돌려줍니다. 이 값을 확인하고, 실패했으면 그 줄의 나머지를 읽어서 버립니다.

```c
#include <stdio.h>

int main(void) {
    int number;

    while (1) {
        printf("숫자: ");
        int result = scanf("%d", &number);

        if (result == EOF)
            break;                      // 입력이 끝났다

        if (result == 1)
            printf("입력한 값: %d\n", number);
        else
            printf("숫자를 입력하세요\n");

        int c;                          // 줄 끝까지 버린다
        while ((c = getchar()) != '\n' && c != EOF) {}
    }
    return 0;
}
```

`c`가 `char`가 아니라 `int`인 것은 `EOF`를 구분하기 위해서입니다.

한 줄을 통째로 읽은 다음 해석하는 방법도 있습니다. 실패해도 버퍼에 남는 것이 없어 더 간단합니다.

```c
char line[100];

while (fgets(line, sizeof line, stdin)) {
    int number;
    if (sscanf(line, "%d", &number) == 1)
        printf("입력한 값: %d\n", number);
}
```

C++의 `cin`도 똑같습니다. 실패 상태를 지우고 줄 끝까지 버려야 합니다.

```cpp
if (!(std::cin >> number)) {
    std::cin.clear();
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
}
```

## fflush(stdin)은 왜 안 될까

`fflush`는 **출력** 버퍼에 쌓인 내용을 내보내는 함수입니다. 표준에서 입력 스트림에 쓰는 것은 정의되지 않은 동작이라, 컴파일러와 버전에 따라 되기도 하고 안 되기도 합니다. Visual Studio에서도 예전에는 입력 버퍼를 비워 줬지만 2015부터는 아무 일도 하지 않습니다.

처음에는 `fseek(stdin, 0, SEEK_END)`로 해결했는데, 이것도 콘솔 입력에서 되리라는 보장이 없습니다. 위의 방법이 어디서나 통합니다.

참고: [fflush(stdin)의 쓰임](https://stackoverflow.com/questions/18170410/what-is-the-use-of-fflushstdin-in-c-programming), [%d에 문자를 입력했을 때](https://stackoverflow.com/questions/25945791/character-input-in-scanfd-value)
