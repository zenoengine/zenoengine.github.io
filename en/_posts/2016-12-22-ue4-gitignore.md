---
title: A .gitignore for Unreal projects
description: Which folders of an Unreal Engine project to commit to Git and which to leave out, plus a Git LFS setup for large assets.
date: 2016-12-22 13:38:00 +0900
updated: 2026-12-25
tags: [unreal-engine, git]
ref: ue4-gitignore
original: https://zenoahn.tistory.com/33
---

When you put an Unreal Engine project in Git, which files can you leave out?

I created a new project with StarterContent and deleted the folders the engine can regenerate. That saved about 800 MB. Most of the remaining 632 MB was StarterContent too.

## What to commit and what to ignore

| Folder or file | Contents | In Git |
| --- | --- | --- |
| `Config/` | Project settings | Commit |
| `Content/` | Assets | Commit |
| `Source/` | C++ code | Commit |
| `Plugins/` | Plugins added to the project | Commit |
| `*.uproject` | Project file | Commit |
| `Binaries/` | Build output | Ignore |
| `Intermediate/` | Intermediate build files | Ignore |
| `DerivedDataCache/` | Cache of converted assets | Ignore |
| `Saved/` | Logs, autosaves, personal settings | Ignore |
| `.vs/`, `*.sln` | Visual Studio files | Ignore |

## .gitignore

```text
# folders the engine regenerates
Binaries/
Intermediate/
DerivedDataCache/
Saved/

# Visual Studio, Rider
.vs/
.idea/
*.sln
*.suo
*.VC.db
*.VC.opendb

# if you don't want StarterContent under version control
# Content/StarterContent/
```

The patterns don't start with `/`, so they also apply to nested folders such as `Plugins/MyPlugin/Binaries/`.

I used to ignore `Build/` as well, but it can contain files you added yourself, such as the icons used for packaging. Check what's in there before you decide.

You can also generate a file at [gitignore.io](https://www.toptal.com/developers/gitignore) by selecting Unreal Engine and Visual Studio. The result is hundreds of lines long, though, and it has rules that ignore even `*.lib`, `*.dll` and `*.png`. You may think you committed an external library or a source image, only to find it missing.

> Adding a folder to `.gitignore` doesn't remove it if it's already committed. Run `git rm -r --cached Binaries Intermediate Saved` to stop tracking the folders, then commit. The files on your computer stay where they are.
{: .note}

## Opening the project after a fresh clone

A freshly cloned project has no `.sln`. Right-click the `.uproject` and click **Generate Visual Studio project files** to create it. If the project has C++ code, build it before you open the editor.

## Use Git LFS for assets

`.uasset` and `.umap` are binary files, so even a small change stores the whole file again. Git downloads every version, so the repository grows quickly. With [Git LFS](https://git-lfs.com/), large files are kept separately on the server and you download only the versions you need. It's best to set it up **before** you commit your first asset.

```bash
git lfs install
git lfs track "*.uasset" "*.umap"
git add .gitattributes
```
