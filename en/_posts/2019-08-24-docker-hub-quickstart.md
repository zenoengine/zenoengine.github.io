---
title: Pushing an image to Docker Hub
description: The shortest path from writing a Dockerfile to building it, pushing it to Docker Hub, and running it on another machine.
date: 2019-08-24 00:45:00 +0900
updated: 2026-12-25
tags: [docker]
ref: docker-hub-quickstart
original: https://zenoahn.tistory.com/107
---

This is the shortest way to get your own Docker image onto [Docker Hub](https://hub.docker.com/). Replace `<your_username>` below with your Docker Hub username.

## 1. Create a repository

Log in to Docker Hub and use **Create repository** to make `my-first-repo`.

## 2. Write a Dockerfile

Make an empty folder and create a `Dockerfile` in it.

```dockerfile
FROM ubuntu:24.04
CMD ["echo", "Hello world! This is my first Docker image."]
```

If you leave out the tag, as in `FROM ubuntu`, Docker uses `latest`, and a later rebuild may give you a different version. It's better to write the tag.

## 3. Build and run it

```bash
docker build -t <your_username>/my-first-repo .
docker run --rm <your_username>/my-first-repo
```

```text
Hello world! This is my first Docker image.
```

The username in front of the image name decides which repository the image is pushed to. If you built it under a different name, add the right one with `docker tag old-name <your_username>/my-first-repo`.

## 4. Push it

```bash
docker login
docker push <your_username>/my-first-repo
```

If you see `denied: requested access to the resource is denied`, either you are not logged in or the username in the image name is wrong.

## 5. Run it on another machine

If the image isn't there, `docker run` downloads it for you. A command added at the end runs instead of `CMD`. `-i` and `-t` connect your terminal so you can type into the container and see its output.

```bash
docker run --rm -it <your_username>/my-first-repo bash
```

> Repositories are public by default. Never put files with passwords or keys into an image. Even if you delete them on a later line, they stay in the earlier layer.
{: .warning}

Reference: [Docker Hub documentation](https://docs.docker.com/docker-hub/)
