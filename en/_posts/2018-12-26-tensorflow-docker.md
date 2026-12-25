---
title: Running TensorFlow with Docker
description: How to try TensorFlow without touching your Python setup, including mounted folders, Jupyter, GPUs, and saving an image.
date: 2018-12-26 17:13:00 +0900
updated: 2026-12-25
tags: [docker, deep-learning]
ref: tensorflow-docker
original: https://zenoahn.tistory.com/95
---

If you pull TensorFlow as a Docker image, you can try it right away without worrying about Python versions or conflicting libraries. I installed Docker Desktop on Windows and ran everything from PowerShell.

## Pull and run

The official images are on Docker Hub at [tensorflow/tensorflow](https://hub.docker.com/r/tensorflow/tensorflow/).

```bash
docker pull tensorflow/tensorflow
docker run -it --rm tensorflow/tensorflow
```

- `-it`: lets you type directly into the container's shell.
- `--rm`: deletes the container when you exit.

When I first used it, non-ASCII text was garbled in the shell and I had to add `-e LANG=C.UTF-8`. Current images already set this, so you don't need it.

Check the version from inside the container.

```bash
python -c "import tensorflow as tf; print(tf.__version__)"
```

## Mount your own folder

Files created inside a container disappear along with it. If you mount a folder from your computer as a volume, your source and results stay. Write the container-side path in Linux format.

```powershell
docker run -it --rm -v C:\MyFolder:/work -w /work tensorflow/tensorflow
```

## Use it with Jupyter

Images with `jupyter` in the tag start a notebook server. Open the address printed in the terminal in your browser.

```bash
docker run -it --rm -p 8888:8888 tensorflow/tensorflow:latest-jupyter
```

## Use it with a GPU

```bash
docker run -it --rm --gpus all tensorflow/tensorflow:latest-gpu
```

On Linux you need the NVIDIA driver and the NVIDIA Container Toolkit. On Windows you need Docker Desktop running on WSL 2. CUDA is included in the image, so there is no need to install it separately. For an installation without Docker, see [Installing TensorFlow with GPU support on Ubuntu](/en/ubuntu-tensorflow-gpu/).

## Save your changes as an image

If you add libraries with `pip install` inside a container, you can keep them in an image with `docker commit`. For this, run the container without `--rm` so that it is still there after you exit.

```bash
docker ps -a
docker commit <CONTAINER_ID> <name>:<tag>
```

This is simple, but it leaves no record of what you changed. For an environment you plan to keep using, it's better to write a Dockerfile.

```dockerfile
FROM tensorflow/tensorflow:latest
RUN pip install --no-cache-dir pandas matplotlib
WORKDIR /work
```
