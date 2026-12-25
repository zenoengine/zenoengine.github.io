---
title: Getting started with OpenGL on Ubuntu
description: From installing the libraries to opening a red window with GLFW and GLEW, with code and a Makefile you can copy and run.
date: 2018-05-22 20:55:00 +0900
updated: 2026-12-25
tags: [graphics, linux]
ref: opengl-on-ubuntu
original: https://zenoahn.tistory.com/87
---

This is how to open a red window with OpenGL on Ubuntu. I tested it on Ubuntu 24.04.

![An OpenGL window filled with solid red](/images/opengl-on-ubuntu/red-window.webp){: width="641" height="511"}

## The libraries you need

OpenGL is less a library than a **specification (interface) for functions** that the graphics driver provides. It doesn't create windows or look up functions in the driver for you, so you get help from other libraries.

| Library | What it does |
| --- | --- |
| GLFW | Creates a window and receives keyboard and mouse input |
| GLEW | Finds the addresses of OpenGL functions in the driver |

```bash
sudo apt update
sudo apt install build-essential pkg-config libglfw3-dev libglew-dev
```

> In 2018 I listed more than ten libraries to install. One of them, `libgl1-mesa-glx`, no longer exists in recent versions of Ubuntu. Now, installing the two above brings in everything else you need.
{: .note}

## Code

Save this as `main.cpp`.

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

    glfwMakeContextCurrent(window);     // GLEW must be initialized after this
    glfwSwapInterval(1);                // sync to the monitor's refresh rate
    glfwSetKeyCallback(window, onKey);

    if (glewInit() != GLEW_OK) {
        std::fprintf(stderr, "Failed to initialize GLEW\n");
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

The order of the headers matters. If `glew.h` doesn't come before `glfw3.h`, you get a compile error.

## Makefile

Save this as `Makefile` in the same folder. `pkg-config` supplies the linker options you need.

```make
CXXFLAGS = -std=c++17 -Wall
LDLIBS = $(shell pkg-config --libs glfw3 glew)

main: main.cpp ; $(CXX) $(CXXFLAGS) $< $(LDLIBS) -o $@
```

Normally you write the command on the next line, starting with a **tab**. If you use spaces instead of a tab, you get a `missing separator` error. Tabs easily turn into spaces when you copy from the web, so here I put the command after a `;` on the same line.

## Build and run

```bash
make && ./main
```

The OpenGL version appears in the terminal and a red window opens. Press `Esc` to close it.

## If the window doesn't open

- If you see an error that the window could not be created (`Failed to create`), check that your graphics driver supports OpenGL 3.3. Run `sudo apt install mesa-utils`, then `glxinfo | grep "OpenGL version"`.
- If you see `Failed to initialize GLEW` and you are on Wayland, choose an Xorg session on the login screen, or use [glad](https://glad.dav1d.de/) instead of GLEW.
