---
title: Previewing Markdown in VS Code
description: Shortcuts for previewing Markdown without installing an extension, and a few features worth using when you write documents.
date: 2017-01-17 17:12:00 +0900
updated: 2026-12-25
tags: [dev-tools]
ref: vscode-markdown
original: https://zenoahn.tistory.com/42
---

VS Code has a built-in Markdown preview, so you don't need an extension. Open a `.md` file and press one of these shortcuts.

| Shortcut | Action |
| --- | --- |
| `Ctrl+Shift+V` | Switch to the preview |
| `Ctrl+K` then `V` | Open the preview to the side |

On macOS, press `Cmd` instead of `Ctrl`. You can also press `F1` and type `markdown`.

![Command Palette with markdown typed in, listing Open Preview, Show Source, and Open Preview to the Side](/images/vscode-markdown/command-palette.webp){: width="609" height="114"}

With the two side by side, what you type on the left shows up on the right immediately, and the two scroll together.

![Markdown source on the left and a preview with headings, lists, and a table on the right](/images/vscode-markdown/side-by-side.webp){: width="900" height="482"}

## Other useful features

- Hold `Shift` while dragging an image file into the editor and drop it to insert the image syntax automatically.
- Math written between `$` or `$$` also shows up in the preview.
- If you turn on `markdown.validate.enabled` in the settings, links to missing files or headings are underlined. This is useful for finding broken links across many documents.
