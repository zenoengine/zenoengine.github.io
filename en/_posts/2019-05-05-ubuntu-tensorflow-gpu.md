---
title: Installing TensorFlow with GPU support on Ubuntu
description: These days one pip command installs CUDA too. How to check that your GPU is detected, and what to watch out for with an older GPU.
date: 2019-05-05 19:57:00 +0900
updated: 2026-12-25
tags: [deep-learning, linux]
ref: ubuntu-tensorflow-gpu
original: https://zenoahn.tistory.com/103
---

When I installed TensorFlow with GPU support on my XPS laptop (Ubuntu 18.04, GeForce GTX 960M) in 2019, I had to match the CUDA and cuDNN versions by hand. It is much simpler now.

## 1. Install the NVIDIA driver

```bash
sudo ubuntu-drivers install
sudo reboot
```

After the reboot, run `nvidia-smi` and check that it shows your GPU name and driver version. If this command fails, TensorFlow can't use the GPU either, so fix that first. A common cause is Secure Boot being on and blocking the driver.

## 2. Install TensorFlow

```bash
python3 -m venv ~/tf
source ~/tf/bin/activate
pip install --upgrade pip
pip install "tensorflow[and-cuda]"
```

Adding `[and-cuda]` installs the matching versions of the CUDA and cuDNN libraries as well. You don't need to install CUDA on the system separately.

The old `tensorflow-gpu` package is gone. Trying to install it gives you an error.

## 3. Check

```bash
python -c "import tensorflow as tf; print(tf.config.list_physical_devices('GPU'))"
```

```text
[PhysicalDevice(name='/physical_device:GPU:0', device_type='GPU')]
```

An empty list, `[]`, means no GPU was found.

## If your GPU is old

Since TensorFlow 2.17, the prebuilt packages only support GPUs from **Pascal (GTX 10 series) onward**. My GTX 960M is a Maxwell card, one generation older, so it doesn't work with the latest version. It needs 2.16.

```bash
pip install "tensorflow[and-cuda]==2.16.*"
```

TensorFlow 2.16 supports Python 3.9 to 3.12, so you need a matching Python version too. You can look up your GPU in [NVIDIA's list](https://developer.nvidia.com/cuda-gpus). A Compute Capability of 6.0 or higher is fine.

## Other options

- You can install only the driver and leave the rest to a container, as in [Running TensorFlow with Docker](/en/tensorflow-docker/).
- On Windows, TensorFlow has had no native GPU support since 2.11. Install Ubuntu on WSL2 and follow the steps above.

> In 2019 I installed CUDA with apt from NVIDIA's repository. I ran into a dependency error while installing `libnvinfer-dev` and solved it with an answer on the NVIDIA forums. If you are following a guide that installs CUDA directly on the system like that, I recommend switching to the method above.
{: .note}
