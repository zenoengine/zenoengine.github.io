---
title: 언리얼 프로젝트의 .gitignore
description: 언리얼 엔진 프로젝트를 Git으로 관리할 때 올려야 할 폴더와 빼도 되는 폴더, 그리고 큰 에셋을 위한 Git LFS 설정.
date: 2016-12-22 13:38:00 +0900
updated: 2026-12-25
tags: [unreal-engine, git]
ref: ue4-gitignore
original: https://zenoahn.tistory.com/33
---

언리얼 엔진 프로젝트를 Git에 올릴 때 어떤 파일이 필요 없을까요?

StarterContent를 포함해 새 프로젝트를 만든 뒤, 엔진이 다시 만들어 주는 폴더를 지워 보니 800MB가량이 줄었습니다. 남은 632MB도 거의 StarterContent였습니다.

## 올릴 것과 뺄 것

| 폴더, 파일 | 내용 | Git에 |
| --- | --- | --- |
| `Config/` | 프로젝트 설정 | 올린다 |
| `Content/` | 에셋 | 올린다 |
| `Source/` | C++ 코드 | 올린다 |
| `Plugins/` | 프로젝트에 넣은 플러그인 | 올린다 |
| `*.uproject` | 프로젝트 파일 | 올린다 |
| `Binaries/` | 빌드 결과 | 뺀다 |
| `Intermediate/` | 빌드 중간 파일 | 뺀다 |
| `DerivedDataCache/` | 에셋을 변환해 둔 캐시 | 뺀다 |
| `Saved/` | 로그, 자동 저장, 개인 설정 | 뺀다 |
| `.vs/`, `*.sln` | Visual Studio 파일 | 뺀다 |

## .gitignore

```text
# 엔진이 다시 만드는 폴더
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

# StarterContent를 관리하지 않는다면
# Content/StarterContent/
```

앞에 `/`를 붙이지 않았으므로 `Plugins/내플러그인/Binaries/`처럼 안쪽에 있는 폴더에도 적용됩니다.

예전에는 `Build/`도 함께 뺐는데, 여기에는 패키징에 쓰는 아이콘처럼 직접 넣은 파일이 들어 있을 수 있습니다. 확인한 다음 정하세요.

[gitignore.io](https://www.toptal.com/developers/gitignore)에서 Unreal Engine과 Visual Studio를 골라 만들 수도 있습니다. 다만 결과가 수백 줄이고 `*.lib`, `*.dll`, `*.png`까지 빼는 규칙이 있어서, 외부 라이브러리나 원본 이미지를 올렸다고 생각했는데 빠져 있는 일이 생길 수 있습니다.

> 이미 올린 폴더는 `.gitignore`에 적어도 빠지지 않습니다. `git rm -r --cached Binaries Intermediate Saved`로 관리 대상에서 뺀 뒤 커밋합니다. 내 컴퓨터의 파일은 그대로 남습니다.
{: .note}

## 다시 받은 뒤 프로젝트 열기

새로 받은 프로젝트에는 `.sln`이 없습니다. `.uproject`를 오른쪽 클릭하고 **Generate Visual Studio project files**를 누르면 만들어집니다. C++ 코드가 있다면 빌드한 다음 에디터를 엽니다.

## 에셋은 Git LFS로

`.uasset`과 `.umap`은 이진 파일이라 조금만 고쳐도 파일 전체가 새로 저장됩니다. Git은 모든 버전을 받아 오므로 저장소가 금방 커집니다. [Git LFS](https://git-lfs.com/)를 쓰면 큰 파일은 서버에 따로 두고 필요한 버전만 받습니다. 에셋을 처음 올리기 **전에** 설정하는 것이 좋습니다.

```bash
git lfs install
git lfs track "*.uasset" "*.umap"
git add .gitattributes
```
