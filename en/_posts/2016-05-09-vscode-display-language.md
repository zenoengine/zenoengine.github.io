---
title: Switching the VS Code display language to English
description: How to get Visual Studio Code menus and commands back in English, from the Command Palette or from a settings file.
date: 2016-05-09 00:48:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: vscode-display-language
original: https://zenoahn.tistory.com/22
---

When VS Code added support for Korean, its menus and commands switched to Korean on my machine. That was welcome, but English menus are easier when you're following documentation or answers written in English.

## From the Command Palette

1. Open the Command Palette with `F1` or `Ctrl+Shift+P`.
2. Type **Configure Display Language**.
3. Select **English (en)** from the list and restart.

To go back to Korean, select Korean (`ko`) in the same place. If it isn't in the list, install the [Korean Language Pack](https://marketplace.visualstudio.com/items?itemName=MS-CEINTL.vscode-language-pack-ko) extension first.

## From a settings file

Run **Preferences: Configure Runtime Arguments** from the Command Palette to open `argv.json`. Change the `locale` value and restart.

```json
{
  "locale": "en"
}
```

To open VS Code in English just once, specify the language when you launch it.

```bash
code --locale=en
```

Reference: [VS Code documentation, Display Language](https://code.visualstudio.com/docs/configure/locales)

## Back in 2016

When I first wrote this in May 2016, an update had made it necessary to type even the commands in Korean. Instead of `ext install` I had to type the Korean name of the command, so I used to switch the language to English every time I installed an extension. The settings file was also `locale.json`, not `argv.json`. If you come across a guide that mentions that file, it describes the old method.

![VS Code in 2016 with a locale.json file whose locale value is en-US](/images/vscode-display-language/locale-json.webp){: width="814" height="142"}
*The settings file in 2016. Changing `en-US` to `en` here brought the English menus back.*
