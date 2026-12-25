---
title: Undoing a commit you already pushed
description: git revert keeps the history, and a force push removes the commit from it. Here is when to use which.
date: 2017-03-05 00:20:00 +0900
updated: 2026-12-25
tags: [git]
ref: git-undo-pushed-commit
original: https://zenoahn.tistory.com/49
---

There are two ways to undo a commit you have already pushed to a remote such as GitHub or GitLab.

| | `git revert` | Force push |
| --- | --- | --- |
| How | Adds a new commit with the opposite changes | Removes the commit from the history |
| History | Kept | Gone |
| Use it on | Branches you share with others | Branches only you use |

Say your commits look like this, and you want to undo `test2` and everything after it.

```text
test4   ← master, origin/master
test3
test2   ← undo from here
test1
```

## Method 1. git revert

Use this if other people may already have pulled the branch.

```bash
git revert --no-edit <SHA of test2>^..HEAD
git push
```

`A^..HEAD` means everything from A to the last commit. Git works backwards from the newest commit and creates one revert commit for each. To undo a single commit, `git revert <SHA>` is enough.

## Method 2. Remove it from the history

```bash
git reset --hard <SHA of test2>^
git push --force-with-lease
```

`<SHA>^` is the commit right before that one (its parent). This moves your branch to `test1`, then overwrites the remote to match. If someone else has pushed in the meantime, `--force-with-lease` stops instead of overwriting their work, so it is safer than `--force`.

What I first used was a one-line command that changes only the remote.

```bash
git push origin +<SHA of test2>^:master
```

The leading `+` means force the overwrite, and the commit to the left of the colon becomes `master` on the remote. The commits are still in `master` on your own machine, so if you push again from there, the removed commits come back.

> In the Windows `cmd`, `^` is a special character and disappears. `<SHA>~1` means the same thing and works everywhere.
{: .note}

## Finding the SHA

The first 7 characters shown by `git log --oneline` are enough. In Sourcetree, right-click the commit and choose **Copy SHA to Clipboard**.

![Right-clicking test2 in the Sourcetree commit list, with master and origin/master at test4](/images/git-undo-pushed-commit/copy-sha.webp){: width="526" height="290"}

## If you make a mistake

Commits removed with `reset` stay on your machine for a while. Find the old position in `git reflog` and go back to it.

```bash
git reflog
git reset --hard HEAD@{1}
```

> If you pushed a password or a key, removing the commit is not enough. Someone may already have pulled it, and it stays on the server for a while. Revoke the key first and issue a new one.
{: .warning}
