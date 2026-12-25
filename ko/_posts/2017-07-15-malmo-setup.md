---
title: Malmo 설치하고 첫 미션 실행하기
description: Windows에서 Malmo 0.21.0을 내려받아 필요한 프로그램을 설치하고, 마인크래프트를 띄워 예제 미션을 실행하는 과정.
date: 2017-07-15 01:30:00 +0900
updated: 2026-12-25
tags: [reinforcement-learning, python]
ref: malmo-setup
original: https://zenoahn.tistory.com/64
---

Malmo는 마인크래프트 안에서 AI를 실험하는 플랫폼이다. 어떤 것인지는 [마인크래프트로 AI 만들기](/malmo-introduction/)에 적었다. Windows에서 설치하는 과정을 정리했다.

> 2017년에 0.21.0 버전으로 쓴 글이다. Malmo는 개발이 멈췄고, 설치 스크립트가 내려받는 프로그램 중 일부가 사라져 그대로는 설치되지 않을 수 있다.
{: .note}

## 1. 내려받기

[릴리스 페이지](https://github.com/microsoft/malmo/releases)에서 운영체제에 맞는 파일을 받는다. 나는 `Malmo-0.21.0-Windows-64bit.zip`을 받아 사용자 폴더에 풀었다.

## 2. 필요한 프로그램 설치하기

Malmo를 실행하는 데 필요한 Java, Python 같은 프로그램(의존성)을 함께 들어 있는 스크립트로 설치한다. PowerShell을 열고 입력한다.

```powershell
Set-ExecutionPolicy -Scope CurrentUser Unrestricted
cd $HOME\Malmo-0.21.0-Windows-64bit\scripts
.\malmo_install.ps1
```

첫 줄은 내려받은 스크립트를 실행할 수 있게 허락하는 명령이다. 설치가 끝나면 다시 좁혀 두는 것이 안전하다.

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## 3. 마인크래프트 실행하기

Malmo 폴더 안의 `Minecraft` 폴더에서 실행한다. 마인크래프트를 돌릴 수 있는 컴퓨터여야 한다.

```powershell
cd $HOME\Malmo-0.21.0-Windows-64bit\Minecraft
.\launchClient.bat
```

처음에는 모드를 빌드하느라 오래 걸린다. 메인 메뉴가 나오면 준비가 끝난 것이다.

- **게임을 만들지 말고 메인 메뉴에서 기다린다.** 미션이 시작되면 Malmo가 월드를 만든다.
- 예제는 10000번 포트로 접속한다. 다른 프로그램이 이 포트를 쓰고 있지 않아야 한다.

## 4. 에이전트 실행하기

언어별 예제 폴더에 바로 실행할 수 있는 파일이 있다.

| 폴더 | 언어 |
| --- | --- |
| `Python_Examples` | Python |
| `Cpp_Examples` | C++ |
| `CSharp_Examples` | C# |
| `Java_Examples` | Java |

마인크래프트를 켜 둔 채 새 창에서 `Cpp_Examples`의 `run_mission.exe`를 실행하면, 게임이 시작되고 플레이어가 제자리에서 도는 모습을 볼 수 있다.

직접 움직여 보는 것은 [Malmo 튜토리얼](/malmo-tutorial/)로 이어진다.
