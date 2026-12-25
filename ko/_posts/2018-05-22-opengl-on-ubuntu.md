---
title: 우분투에서 OpenGL 시작하기
description: 라이브러리를 설치하고 GLFW와 GLEW로 빨간 창을 띄우기까지. 복사해서 바로 실행할 수 있는 코드와 Makefile.
date: 2018-05-22 20:55:00 +0900
updated: 2026-12-25
tags: [graphics, linux]
ref: opengl-on-ubuntu
original: https://zenoahn.tistory.com/87
---

우분투에서 OpenGL로 빨간 창을 띄우는 방법입니다. Ubuntu 24.04에서 확인했습니다.

![배경이 빨간색으로 채워진 OpenGL 창](/images/opengl-on-ubuntu/red-window.webp){: width="641" height="511"}

## 필요한 라이브러리

OpenGL은 라이브러리라기보다 그래픽 드라이버가 제공하는 **함수들의 약속(인터페이스)**입니다. 창을 만들거나 드라이버에서 함수를 찾아오는 일은 해 주지 않아서 다른 라이브러리의 도움을 받습니다.

| 라이브러리 | 하는 일 |
| --- | --- |
| GLFW | 창을 만들고 키보드와 마우스 입력을 받는다 |
| GLEW | 드라이버에서 OpenGL 함수의 주소를 찾아 준다 |

```bash
sudo apt update
sudo apt install build-essential pkg-config libglfw3-dev libglew-dev
```

> 2018년에는 라이브러리를 열 개 넘게 적어서 설치했는데, 그중 `libgl1-mesa-glx`는 최신 우분투에서 없어졌습니다. 지금은 위의 두 개를 설치하면 필요한 것이 함께 설치됩니다.
{: .note}

## 코드

`main.cpp`로 저장합니다.

```cpp
#include <GL/glew.h>
#include <GLFW/glfw3.h>

#include <cstdio>

static void onError(int, const char* message) {
    std::fprintf(stderr, "GLFW: %s\n", message);
}

static void onKey(GLFWwindow* window, int key, int, int action, int) {
    if (key == GLFW_KEY_ESCAPE && action == GLFW_PRESS)
        glfwSetWindowShouldClose(window, GLFW_TRUE);
}

int main() {
    glfwSetErrorCallback(onError);
    if (!glfwInit()) return 1;

    glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR, 3);
    glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR, 3);
    glfwWindowHint(GLFW_OPENGL_PROFILE, GLFW_OPENGL_CORE_PROFILE);

    GLFWwindow* window = glfwCreateWindow(640, 480, "Hello OpenGL", nullptr, nullptr);
    if (!window) {
        glfwTerminate();
        return 1;
    }

    glfwMakeContextCurrent(window);     // 이 다음에 GLEW를 초기화해야 한다
    glfwSwapInterval(1);                // 모니터 주사율에 맞춘다
    glfwSetKeyCallback(window, onKey);

    if (glewInit() != GLEW_OK) {
        std::fprintf(stderr, "GLEW 초기화 실패\n");
        glfwTerminate();
        return 1;
    }
    std::printf("%s\n", glGetString(GL_VERSION));

    const GLfloat red[] = {1.0f, 0.0f, 0.0f, 1.0f};
    while (!glfwWindowShouldClose(window)) {
        glClearBufferfv(GL_COLOR, 0, red);
        glfwSwapBuffers(window);
        glfwPollEvents();
    }

    glfwDestroyWindow(window);
    glfwTerminate();
}
```

헤더의 순서가 중요합니다. `glew.h`를 `glfw3.h`보다 먼저 넣지 않으면 컴파일할 때 오류가 납니다.

## Makefile

같은 폴더에 `Makefile`로 저장합니다. 필요한 링크 옵션은 `pkg-config`가 알려 줍니다.

```make
CXXFLAGS = -std=c++17 -Wall
LDLIBS = $(shell pkg-config --libs glfw3 glew)

main: main.cpp ; $(CXX) $(CXXFLAGS) $< $(LDLIBS) -o $@
```

보통은 명령을 다음 줄에 적고 앞에 **탭**을 넣습니다. 이때 탭 대신 공백을 쓰면 `missing separator` 오류가 납니다. 웹에서 복사하면 탭이 공백으로 바뀌기 쉬워서, 여기서는 `;` 뒤에 이어 적었습니다.

## 빌드하고 실행하기

```bash
make && ./main
```

터미널에 OpenGL 버전이 나오고 빨간 창이 뜹니다. `Esc`를 누르면 닫힙니다.

## 창이 뜨지 않는다면

- 창을 만들지 못했다는 오류(`Failed to create`)가 나오면 그래픽 드라이버가 OpenGL 3.3을 지원하는지 확인합니다. `sudo apt install mesa-utils`를 설치하고 `glxinfo | grep "OpenGL version"`으로 볼 수 있습니다.
- `GLEW 초기화 실패`가 나오는데 Wayland를 쓰고 있다면, 로그인 화면에서 Xorg 세션을 고르거나 GLEW 대신 [glad](https://glad.dav1d.de/)를 씁니다.
