---
title: Docker로 TensorFlow 실행하기
description: 파이썬 환경을 건드리지 않고 TensorFlow를 써 보는 방법. 폴더 연결, Jupyter, GPU, 이미지 저장까지.
date: 2018-12-26 17:13:00 +0900
updated: 2026-12-25
tags: [docker, deep-learning]
ref: tensorflow-docker
original: https://zenoahn.tistory.com/95
---

TensorFlow를 도커 이미지로 받으면 파이썬 버전이나 라이브러리가 꼬일 걱정 없이 바로 써 볼 수 있습니다. Windows에서 Docker Desktop을 설치하고 PowerShell로 실행했습니다.

## 받아서 실행하기

공식 이미지는 Docker Hub의 [tensorflow/tensorflow](https://hub.docker.com/r/tensorflow/tensorflow/)에 있습니다.

```bash
docker pull tensorflow/tensorflow
docker run -it --rm tensorflow/tensorflow
```

- `-it`: 컨테이너의 셸에서 직접 입력합니다.
- `--rm`: 나가면 컨테이너를 지웁니다.

처음 썼을 때는 셸에서 한글이 깨져서 `-e LANG=C.UTF-8`을 붙여야 했습니다. 요즘 이미지에는 이미 설정되어 있어 필요 없습니다.

안에서 버전을 확인해 봅니다.

```bash
python -c "import tensorflow as tf; print(tf.__version__)"
```

## 내 폴더 연결하기

컨테이너 안에서 만든 파일은 컨테이너와 함께 사라집니다. 내 컴퓨터의 폴더를 연결(volume mount)해 두면 소스와 결과가 남습니다. 컨테이너 쪽 경로는 리눅스 형식으로 적습니다.

```powershell
docker run -it --rm -v C:\MyFolder:/work -w /work tensorflow/tensorflow
```

## Jupyter로 쓰기

태그에 `jupyter`가 붙은 이미지는 노트북 서버를 띄웁니다. 터미널에 나오는 주소를 브라우저로 열면 됩니다.

```bash
docker run -it --rm -p 8888:8888 tensorflow/tensorflow:latest-jupyter
```

## GPU로 쓰기

```bash
docker run -it --rm --gpus all tensorflow/tensorflow:latest-gpu
```

리눅스에서는 NVIDIA 드라이버와 NVIDIA Container Toolkit이, Windows에서는 WSL 2를 쓰는 Docker Desktop이 필요합니다. CUDA는 이미지 안에 들어 있어서 따로 설치하지 않아도 됩니다. 도커 없이 설치하는 방법은 [Ubuntu에 GPU용 TensorFlow 설치하기](/ubuntu-tensorflow-gpu/)에 적어 두었습니다.

## 바꾼 내용을 이미지로 남기기

컨테이너 안에서 `pip install`로 추가한 라이브러리는 `docker commit`으로 이미지에 남길 수 있습니다. 이때는 `--rm` 없이 실행해야 컨테이너가 남아 있습니다.

```bash
docker ps -a
docker commit <CONTAINER_ID> <이름>:<태그>
```

간단하지만 무엇을 바꿨는지 기록이 남지 않습니다. 계속 쓸 환경이라면 Dockerfile로 적어 두는 편이 낫습니다.

```dockerfile
FROM tensorflow/tensorflow:latest
RUN pip install --no-cache-dir pandas matplotlib
WORKDIR /work
```
