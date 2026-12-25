---
title: "Fixing \"access denied\" on git clone"
description: When old saved login details cause git clone or push to be refused, clear the stored credentials and log in again.
date: 2016-12-01 03:54:00 +0900
updated: 2026-12-25
tags: [git, windows]
ref: git-access-denied
original: https://zenoahn.tistory.com/25
---

Sometimes `git clone` or `git push` fails with `access denied` or `403` without even asking for a password. Git is trying to log in automatically with credentials saved a while ago. Clear them and log in again.

## Clear the credentials for one site

Pass the address to `git credential reject` and only the credentials for that site are removed. Run it in Git Bash. It works the same whichever credential storage you use.

```bash
printf 'protocol=https\nhost=github.com\n\n' | git credential reject
```

The login window will appear again the next time you `clone` or `push`.

### Clear them by hand on Windows

You can also remove the `git:https://github.com` entry in **Control Panel > Credential Manager > Windows Credentials**.

## Turn off credential storage

At first I solved it with this command.

```bash
git config --global --unset credential.helper
```

This doesn't delete the saved credentials. It removes the setting that tells Git which program (the helper) to use for saving and loading them. As a result, you may have to type your password every time from then on. Git for Windows sometimes keeps this setting in `--system` rather than `--global`, so the command may change nothing. This shows where it is set.

```bash
git config --show-origin --get-all credential.helper
```

## If logging in again doesn't help

- Since August 2021, GitHub no longer accepts your account password for `push`. Enter a personal access token in place of the password, or use an SSH key.
- If you use two accounts on one computer, put the username in the address to tell them apart.

```bash
git clone https://<username>@github.com/<owner>/<repository>.git
```

- A wrong address gives the same error. For a private repository you don't have access to, you may also see `Repository not found`.
