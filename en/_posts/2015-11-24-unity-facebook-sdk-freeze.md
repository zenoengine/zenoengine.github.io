---
title: Unity freezes when you open the Facebook SDK settings
description: "The Unity editor froze on Facebook > Edit Settings. The cause was the version of OpenSSL installed on the computer."
date: 2015-11-24 22:32:00 +0900
updated: 2026-12-25
tags: [unity]
ref: unity-facebook-sdk-freeze
original: https://zenoahn.tistory.com/17
---

After I imported the Facebook SDK into Unity, clicking **Facebook > Edit Settings** froze the editor. The cause was the **version of OpenSSL** installed on my computer, and uninstalling OpenSSL fixed it.

## Why OpenSSL?

To register an Android app with Facebook, you need the hash of the app's signing key. The SDK's settings window runs `keytool` and `openssl` to show you this value. It looks like an incompatible `openssl` never exits, and the editor, which is waiting for the result, freezes with it.

## Solution

1. If you don't use OpenSSL, uninstall it and restart Unity.
2. If you can't uninstall it, temporarily remove the OpenSSL folder from the `PATH` environment variable and start Unity. The SDK looks for `openssl` in `PATH`, so it doesn't run it if it can't find it.

You can check which `openssl` gets run from the command prompt.

```bat
where openssl
```

> This happened to me in 2015, and many answers at the time recommended using the old version 0.9.8. That version no longer gets security updates, so don't use it for anything else. If you hit the same problem with a recent SDK, try updating to the [latest version](https://github.com/facebook/facebook-sdk-for-unity/releases) first.
{: .note}

Reference: [Facebook Unity SDK setting crash in editor](https://stackoverflow.com/questions/30994605/facebook-unity-sdk-setting-crash-in-editor)
