---
title: git clone에서 access denied가 날 때
description: 예전에 저장된 로그인 정보가 남아 있어 git clone이나 push가 거부될 때, 저장된 자격 증명을 지우는 방법.
date: 2016-12-01 03:54:00 +0900
updated: 2026-12-25
tags: [git, windows]
ref: git-access-denied
original: https://zenoahn.tistory.com/25
---

`git clone`이나 `git push`를 했는데 비밀번호를 묻지도 않고 `access denied`나 `403`이 나올 때가 있습니다. 예전에 저장된 로그인 정보로 자동 로그인을 시도하기 때문입니다. 저장된 정보를 지우고 다시 로그인하면 됩니다.

## 해당 사이트의 정보만 지우기

`git credential reject`에 주소를 넣어 주면 그 사이트의 정보만 지워집니다. Git Bash에서 실행하면 되고, 어떤 저장 방식을 쓰고 있든 똑같이 동작합니다.

```bash
printf 'protocol=https\nhost=github.com\n\n' | git credential reject
```

다음에 `clone`이나 `push`를 하면 로그인 창이 다시 뜹니다.

### Windows에서 직접 지우기

**제어판 > 자격 증명 관리자 > Windows 자격 증명**에서 `git:https://github.com` 항목을 제거해도 됩니다.

## 저장 기능을 끄기

처음에는 아래 명령으로 해결했습니다.

```bash
git config --global --unset credential.helper
```

이 명령은 저장된 정보를 지우는 것이 아니라, 저장하고 불러오는 프로그램(helper)을 쓰지 않도록 설정을 없애는 것입니다. 그래서 앞으로 매번 비밀번호를 입력하게 될 수 있습니다. Windows용 Git은 이 설정을 `--global`이 아닌 `--system`에 두기도 해서, 실행해도 달라지지 않는 경우가 있습니다. 어디에 설정되어 있는지는 이렇게 봅니다.

```bash
git config --show-origin --get-all credential.helper
```

## 다시 로그인해도 안 된다면

- GitHub는 2021년 8월부터 계정 비밀번호로 `push`할 수 없습니다. 비밀번호 자리에 개인 액세스 토큰을 넣거나 SSH 키를 씁니다.
- 한 컴퓨터에서 계정을 두 개 쓴다면 주소에 아이디를 넣어 구분합니다.

```bash
git clone https://<아이디>@github.com/<주인>/<저장소>.git
```

- 주소를 잘못 적어도 같은 오류가 납니다. 비공개 저장소는 권한이 없으면 `Repository not found`로 나오기도 합니다.
