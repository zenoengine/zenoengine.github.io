---
title: Ubuntu에 GPU용 TensorFlow 설치하기
description: 요즘은 pip 한 줄로 CUDA까지 함께 설치됩니다. GPU가 인식되는지 확인하는 방법과 오래된 GPU를 쓸 때의 주의점.
date: 2019-05-05 19:57:00 +0900
updated: 2026-12-25
tags: [deep-learning, linux]
ref: ubuntu-tensorflow-gpu
original: https://zenoahn.tistory.com/103
---

2019년에 XPS 노트북(Ubuntu 18.04, GeForce GTX 960M)에 GPU용 TensorFlow를 설치했을 때는 CUDA와 cuDNN의 버전을 하나하나 맞춰야 했습니다. 지금은 훨씬 간단합니다.

## 1. NVIDIA 드라이버 설치

```bash
sudo ubuntu-drivers install
sudo reboot
```

다시 켠 뒤 `nvidia-smi`로 GPU 이름과 드라이버 버전이 나오는지 확인합니다. 이 명령이 실패하면 TensorFlow도 GPU를 쓸 수 없으니 여기서 먼저 해결합니다. 보안 부팅(Secure Boot)이 켜져 있어 드라이버가 막히는 경우가 많습니다.

## 2. TensorFlow 설치

```bash
python3 -m venv ~/tf
source ~/tf/bin/activate
pip install --upgrade pip
pip install "tensorflow[and-cuda]"
```

`[and-cuda]`를 붙이면 버전이 맞는 CUDA와 cuDNN 라이브러리가 함께 설치됩니다. 시스템에 CUDA를 따로 설치할 필요가 없습니다.

예전에 쓰던 `tensorflow-gpu` 패키지는 없어졌습니다. 설치하려고 하면 오류가 납니다.

## 3. 확인

```bash
python -c "import tensorflow as tf; print(tf.config.list_physical_devices('GPU'))"
```

```text
[PhysicalDevice(name='/physical_device:GPU:0', device_type='GPU')]
```

빈 목록 `[]`이 나오면 GPU를 찾지 못한 것입니다.

## GPU가 오래됐다면

TensorFlow 2.17부터 미리 빌드된 패키지는 **Pascal(GTX 10 시리즈) 이후**의 GPU만 지원합니다. 제가 쓴 GTX 960M은 그 전 세대인 Maxwell이라 최신 버전에서는 쓸 수 없고, 2.16을 설치해야 합니다.

```bash
pip install "tensorflow[and-cuda]==2.16.*"
```

TensorFlow 2.16은 Python 3.9부터 3.12까지 지원하므로 Python 버전도 맞춰야 합니다. 내 GPU의 세대는 [NVIDIA의 목록](https://developer.nvidia.com/cuda-gpus)에서 확인할 수 있습니다. Compute Capability가 6.0 이상이면 됩니다.

## 다른 방법

- 드라이버만 설치하고 나머지는 [Docker로 TensorFlow 실행하기](/tensorflow-docker/)처럼 컨테이너에 맡길 수도 있습니다.
- Windows에서는 2.11부터 GPU를 직접 지원하지 않습니다. WSL2에 Ubuntu를 설치하고 위의 방법을 따릅니다.

> 2019년에는 NVIDIA 저장소에서 CUDA를 apt로 설치했습니다. `libnvinfer-dev`를 설치하다가 의존성 오류가 났고, NVIDIA 포럼의 답변을 보고 해결했습니다. 그때처럼 시스템에 CUDA를 직접 설치하는 글을 따라 하고 있다면 위의 방법으로 바꾸는 것을 권합니다.
{: .note}
