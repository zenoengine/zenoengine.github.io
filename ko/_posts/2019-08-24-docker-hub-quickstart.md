---
title: Docker Hub에 이미지 올리기
description: Dockerfile을 만들어 빌드하고, Docker Hub에 올리고, 다른 컴퓨터에서 받아 실행하는 가장 짧은 과정.
date: 2019-08-24 00:45:00 +0900
updated: 2026-12-25
tags: [docker]
ref: docker-hub-quickstart
original: https://zenoahn.tistory.com/107
---

내가 만든 도커 이미지를 [Docker Hub](https://hub.docker.com/)에 올리는 가장 짧은 과정입니다. 아래에서 `<your_username>`은 Docker Hub 아이디로 바꿉니다.

## 1. 저장소 만들기

Docker Hub에 로그인하고 **Create repository**로 `my-first-repo`를 만듭니다.

## 2. Dockerfile 작성

빈 폴더를 하나 만들고 그 안에 `Dockerfile`을 만듭니다.

```dockerfile
FROM ubuntu:24.04
CMD ["echo", "Hello world! This is my first Docker image."]
```

`FROM ubuntu`처럼 태그를 생략하면 `latest`가 쓰여, 나중에 다시 빌드했을 때 다른 버전이 될 수 있습니다. 태그를 적어 두는 편이 좋습니다.

## 3. 빌드하고 실행해 보기

```bash
docker build -t <your_username>/my-first-repo .
docker run --rm <your_username>/my-first-repo
```

```text
Hello world! This is my first Docker image.
```

이미지 이름 앞에 아이디를 붙이는 것은 어느 저장소로 올릴지 정하는 규칙입니다. 이름을 다르게 빌드했다면 `docker tag 기존이름 <your_username>/my-first-repo`로 붙여 줍니다.

## 4. 올리기

```bash
docker login
docker push <your_username>/my-first-repo
```

`denied: requested access to the resource is denied`가 나오면 로그인을 하지 않았거나 이름의 아이디가 틀린 경우입니다.

## 5. 다른 컴퓨터에서 실행

이미지가 없으면 `docker run`이 알아서 받아 옵니다. 뒤에 명령을 붙이면 `CMD` 대신 그 명령이 실행됩니다. `-i`와 `-t`는 터미널로 입력을 주고받겠다는 뜻입니다.

```bash
docker run --rm -it <your_username>/my-first-repo bash
```

> 저장소는 기본이 공개입니다. 비밀번호나 키가 들어간 파일은 이미지에 넣지 말아야 합니다. 다음 줄에서 지워도 이전 레이어에 그대로 남습니다.
{: .warning}

참고: [Docker Hub 문서](https://docs.docker.com/docker-hub/)
