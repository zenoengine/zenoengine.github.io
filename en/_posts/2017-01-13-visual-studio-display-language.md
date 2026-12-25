---
title: Changing the display language in Visual Studio
description: How to switch the Visual Studio menus to English or another language. Installing the language pack differs between 2015 and 2017 or later.
date: 2017-01-13 17:53:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: visual-studio-display-language
original: https://zenoahn.tistory.com/40
---

When you're searching for an error message or following English documentation, it helps to have Visual Studio in English too. Install the language pack, then select the language in the options.

## 1. Install the language pack

### Visual Studio 2017 and later

1. Run **Visual Studio Installer** and click **Modify** on the installed version.
2. On the **Language packs** tab, select **English** and install it.

### Visual Studio 2015

You download the language pack separately. At the time, the Korean download page had a problem where you got the Korean language pack even if you selected English. Downloading from the [English page](https://www.microsoft.com/en-us/download/details.aspx?id=48157) works.

## 2. Select the language

Select a language under **Tools > Options > Environment > International Settings** and restart. Remember this path, because you'll need it to find your way back to the original language.

## Compiler messages in English too

Even after you change the menus, running `cl` directly from the command line may still print messages in the old language. Set the environment variable `VSLANG` to `1033` (English) to get them in English.

```bat
set VSLANG=1033
cl main.cpp
```
