---
title: 이미 푸시한 커밋 되돌리기
description: 기록을 남기고 되돌리는 git revert와, 기록에서 지우는 강제 푸시. 언제 무엇을 써야 하는지 정리했습니다.
date: 2017-03-05 00:20:00 +0900
updated: 2026-12-25
tags: [git]
ref: git-undo-pushed-commit
original: https://zenoahn.tistory.com/49
---

GitHub나 GitLab 같은 원격 저장소에 이미 푸시한 커밋을 되돌리는 방법은 두 가지입니다.

| | `git revert` | 강제 푸시 |
| --- | --- | --- |
| 방법 | 반대 내용의 커밋을 새로 추가한다 | 커밋을 기록에서 없앤다 |
| 기록 | 남는다 | 사라진다 |
| 쓰는 곳 | 다른 사람과 함께 쓰는 브랜치 | 혼자 쓰는 브랜치 |

아래처럼 커밋이 쌓여 있고 `test2`부터 뒤를 모두 되돌린다고 해 보겠습니다.

```text
test4   ← master, origin/master
test3
test2   ← 여기부터 되돌린다
test1
```

## 방법 1. git revert

다른 사람이 이미 받아 갔을 수 있는 브랜치라면 이 방법을 씁니다.

```bash
git revert --no-edit <test2의 SHA>^..HEAD
git push
```

`A^..HEAD`는 A부터 마지막 커밋까지를 뜻합니다. 최근 커밋부터 거꾸로, 커밋마다 되돌리는 커밋이 하나씩 생깁니다. 커밋 하나만 되돌리려면 `git revert <SHA>`면 됩니다.

## 방법 2. 기록에서 지우기

```bash
git reset --hard <test2의 SHA>^
git push --force-with-lease
```

`<SHA>^`는 그 커밋의 바로 앞(부모) 커밋입니다. 내 브랜치를 `test1`로 옮긴 다음 원격에도 똑같이 덮어씁니다. `--force-with-lease`는 그 사이 다른 사람이 새로 푸시했다면 덮어쓰지 않고 멈춰 주므로 `--force`보다 안전합니다.

제가 처음에 썼던 방법은 원격만 바로 바꾸는 한 줄짜리 명령입니다.

```bash
git push origin +<test2의 SHA>^:master
```

앞의 `+`가 강제로 덮어쓰라는 뜻이고, 콜론 왼쪽의 커밋을 원격 `master`로 만듭니다. 내 컴퓨터의 `master`에는 커밋이 그대로 남아 있어서, 그 상태로 다시 푸시하면 지운 커밋이 돌아옵니다.

> Windows의 `cmd`에서는 `^`가 특수 문자라 사라집니다. `<SHA>~1`로 적으면 같은 뜻이고 어디서나 됩니다.
{: .note}

## SHA 값 찾기

`git log --oneline`에서 앞쪽 7자리만 있어도 됩니다. Sourcetree에서는 커밋을 오른쪽 클릭하고 **Copy SHA to Clipboard**를 누릅니다.

![Sourcetree의 커밋 목록에서 test2를 오른쪽 클릭한 모습. test4가 master와 origin/master에 있다](/images/git-undo-pushed-commit/copy-sha.webp){: width="526" height="290"}

## 실수했을 때

`reset`으로 지운 커밋도 한동안은 내 컴퓨터에 남아 있습니다. `git reflog`에서 원래 위치를 찾아 되돌립니다.

```bash
git reflog
git reset --hard HEAD@{1}
```

> 비밀번호나 키를 올려 버린 경우라면 커밋을 지우는 것으로는 부족합니다. 이미 누군가 받아 갔을 수 있고 서버에도 한동안 남아 있으니, 그 키부터 폐기하고 새로 발급하세요.
{: .warning}
