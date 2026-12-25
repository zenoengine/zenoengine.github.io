---
title: 텐서플로로 모델과 훈련 직접 만들기
description: 텐서와 변수, 사용자 정의 손실·지표·층·모델, 자동 미분, 직접 쓰는 훈련 반복, tf.function까지. 핸즈온 머신러닝 12장을 읽고 Keras 3에 맞춰 정리했다.
date: 2021-03-17 10:21:00 +0900
updated: 2026-12-25
tags: [deep-learning, python]
ref: tensorflow-custom-training
original: https://zenoahn.tistory.com/112
math: true
---

『핸즈온 머신러닝』 2판의 12장 「텐서플로를 사용한 사용자 정의 모델과 훈련」을 읽고 정리했다. 딥러닝 작업의 대부분은 케라스가 제공하는 것만으로 충분하다. 하지만 손실 함수나 층을 직접 만들거나 훈련 과정을 바꿔야 할 때가 있다.

> 책은 TensorFlow 2.x의 `tf.keras`를 기준으로 한다. 지금은 Keras 3로 바뀌면서 달라진 부분이 있어, 코드를 TensorFlow 2.22와 Keras 3.16에서 실행되도록 고쳐 썼다.
{: .note}

## 텐서

텐서플로는 GPU를 쓸 수 있는 NumPy라고 생각하면 이해하기 쉽다. 여기에 자동 미분과, 계산 과정을 그래프로 만들어 최적화하는 기능이 더해진다.

```python
import numpy as np
import tensorflow as tf

t = tf.constant([[1., 2., 3.], [4., 5., 6.]])
print(t.shape)                 # (2, 3)
print(t.dtype)                 # <dtype: 'float32'>
print(t[:, 1:].numpy())        # [[2. 3.] [5. 6.]]
print((t + 10).numpy())        # [[11. 12. 13.] [14. 15. 16.]]
print((t @ tf.transpose(t)).numpy())    # [[14. 32.] [32. 77.]]
```

NumPy와 서로 자유롭게 바꿀 수 있다. `t.numpy()`는 배열을, `tf.constant(array)`는 텐서를 만든다. 다른 점은 이렇다.

- NumPy의 기본은 64비트, 텐서플로는 32비트다. 배열에서 텐서를 만들 때는 `dtype=tf.float32`를 붙이는 것이 좋다.
- NumPy의 `t.T`는 같은 데이터를 다르게 보는 것이지만 `tf.transpose(t)`는 새 텐서를 만든다.
- `sum`과 `mean`이 `tf.reduce_sum`, `tf.reduce_mean`이다. GPU에서는 더하는 순서가 보장되지 않아 결과가 아주 조금 달라질 수 있다.

**자료형은 자동으로 바뀌지 않는다.** 몰래 바뀌면 느려져도 알아채기 어려워서, 아예 오류를 낸다.

```python
try:
    tf.constant(2.0) + tf.constant(40., dtype=tf.float64)
except tf.errors.InvalidArgumentError as error:
    print("자료형이 다르다")

t2 = tf.constant(40., dtype=tf.float64)
print((tf.constant(2.0) + tf.cast(t2, tf.float32)).numpy())    # 42.0
```

### 변수

텐서는 만들고 나면 바꿀 수 없다. 가중치처럼 바뀌는 값은 `tf.Variable`로 만들고 `assign`으로 바꾼다.

```python
v = tf.Variable([[1., 2., 3.], [4., 5., 6.]])
v.assign(2 * v)
v[0, 1].assign(42)
print(v.numpy())    # [[ 2. 42.  6.] [ 8. 10. 12.]]
```

## 손실 함수 만들기

평균 제곱 오차는 이상치에 너무 큰 벌점을 준다. 후버(Huber) 손실은 오차가 작을 때는 제곱, 클 때는 절댓값에 비례하게 해서 이상치에 덜 흔들린다.

```python
import keras
from keras import ops


def huber(y_true, y_pred):
    error = ops.abs(y_true - y_pred)
    return ops.where(error < 1, error**2 / 2, error - 0.5)
```

이 함수를 `model.compile(loss=huber)`에 넘기면 된다. `ops.where(조건, a, b)`는 원소마다 조건이 참이면 `a`, 거짓이면 `b`를 고른다.

기준값처럼 모델과 함께 저장할 설정이 있다면 클래스로 만든다.

```python
@keras.saving.register_keras_serializable()
class HuberLoss(keras.losses.Loss):
    def __init__(self, threshold=1.0, **kwargs):
        super().__init__(**kwargs)
        self.threshold = threshold

    def call(self, y_true, y_pred):
        error = ops.abs(y_true - y_pred)
        squared = error**2 / 2
        linear = self.threshold * error - self.threshold**2 / 2
        return ops.where(error < self.threshold, squared, linear)

    def get_config(self):
        return {**super().get_config(), "threshold": self.threshold}
```

- `get_config`가 돌려준 값이 모델 파일에 함께 저장된다.
- `register_keras_serializable`을 붙이면 모델을 불러올 때 케라스가 이 클래스를 알아서 찾는다. 붙이지 않으면 `load_model`에 `custom_objects`로 알려 줘야 한다.

```python
X = np.random.rand(2000, 8).astype("float32")
y = X.sum(axis=1, keepdims=True)

model = keras.Sequential([
    keras.Input((8,)),
    keras.layers.Dense(30, activation="relu"),
    keras.layers.Dense(1),
])
model.compile(loss=HuberLoss(2.0), optimizer="nadam", metrics=["mae"])
model.fit(X, y, epochs=5, verbose=0)

model.save("model.keras")
loaded = keras.saving.load_model("model.keras")
print(loaded.loss.threshold)    # 2.0
```

활성화 함수, 초기화, 규제, 제약도 같은 방법으로 만든다. 단순하면 함수로, 저장할 설정이 있으면 `keras.regularizers.Regularizer`, `keras.initializers.Initializer`, `keras.constraints.Constraint`를 상속해 클래스로 만든다.

## 지표 만들기

손실과 지표는 쓰임이 다르다.

| | 손실 | 지표 |
| --- | --- | --- |
| 쓰임 | 모델을 학습시킨다 | 사람이 모델을 평가한다 |
| 미분 | 할 수 있어야 한다 | 못 해도 된다 |
| 읽기 쉬운가 | 몰라도 된다 | 쉬워야 한다 |

지표는 배치마다 계산해 평균 내면 틀릴 수 있다. 첫 배치에서 양성이라고 한 5개 중 4개가 맞고(80%), 다음 배치에서 3개 중 0개가 맞았다면(0%), 두 정밀도의 평균은 40%지만 전체 정밀도는 4/8 = 50%다. 그래서 개수를 쌓아 두고 마지막에 계산하는 객체를 쓴다.

```python
precision = keras.metrics.Precision()
precision.update_state([0, 1, 1, 1, 0, 1, 0, 1], [1, 1, 0, 1, 0, 1, 0, 1])    # 4/5
precision.update_state([0, 1, 0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 0, 0, 0, 0])    # 0/3
print(float(precision.result()))    # 0.5
```

직접 만들 때도 같은 구조다. 쌓을 값을 `add_weight`로 만들고, `update_state`에서 더하고, `result`에서 계산한다.

```python
@keras.saving.register_keras_serializable()
class HuberMetric(keras.metrics.Metric):
    def __init__(self, threshold=1.0, name="huber", **kwargs):
        super().__init__(name=name, **kwargs)
        self.threshold = threshold
        self.loss = HuberLoss(threshold, reduction="sum")
        self.total = self.add_weight(name="total", initializer="zeros")
        self.count = self.add_weight(name="count", initializer="zeros")

    def update_state(self, y_true, y_pred, sample_weight=None):
        self.total.assign_add(self.loss(y_true, y_pred))
        self.count.assign_add(ops.cast(ops.size(y_true), "float32"))

    def result(self):
        return self.total / self.count

    def get_config(self):
        return {**super().get_config(), "threshold": self.threshold}
```

에포크가 끝날 때마다 `reset_state`가 불려 0으로 돌아간다.

## 층 만들기

가중치가 없는 층은 `keras.layers.Lambda(lambda x: ops.exp(x))`처럼 함수를 감싸면 된다. 가중치가 있으면 `Layer`를 상속한다.

```python
@keras.saving.register_keras_serializable()
class MyDense(keras.layers.Layer):
    def __init__(self, units, activation=None, **kwargs):
        super().__init__(**kwargs)
        self.units = units
        self.activation = keras.activations.get(activation)

    def build(self, input_shape):
        self.kernel = self.add_weight(
            name="kernel",
            shape=(input_shape[-1], self.units),
            initializer="glorot_normal",
        )
        self.bias = self.add_weight(
            name="bias", shape=(self.units,), initializer="zeros"
        )

    def call(self, x):
        return self.activation(ops.matmul(x, self.kernel) + self.bias)

    def get_config(self):
        return {
            **super().get_config(),
            "units": self.units,
            "activation": keras.activations.serialize(self.activation),
        }
```

- `__init__`에서는 설정만 저장한다.
- `build`는 처음 데이터를 받을 때 한 번 불린다. 입력의 크기를 이때 알게 되므로 가중치를 여기서 만든다.
- `call`에서 실제 계산을 한다. 입력이 여러 개면 튜플로 받고, 출력이 여러 개면 튜플로 돌려준다.

훈련할 때만 다르게 동작하는 층은 `training` 인자를 쓴다. 훈련 중에만 잡음을 더해 과대적합을 줄이는 층이다.

```python
class AddGaussianNoise(keras.layers.Layer):
    def __init__(self, stddev, **kwargs):
        super().__init__(**kwargs)
        self.stddev = stddev
        self.seed_generator = keras.random.SeedGenerator()

    def call(self, x, training=False):
        if training:
            return x + keras.random.normal(
                ops.shape(x), stddev=self.stddev, seed=self.seed_generator
            )
        return x
```

## 모델 만들기

순서대로 쌓는 것만으로 만들 수 없는 모델은 `Model`을 상속한다. 입력을 건너뛰어 더하는 잔차 블록이 들어간 모델을 만들어 보자.

{% include fig/residual-model.svg %}

```python
class ResidualBlock(keras.layers.Layer):
    def __init__(self, n_layers, n_neurons, **kwargs):
        super().__init__(**kwargs)
        self.hidden = [
            keras.layers.Dense(n_neurons, activation="elu", kernel_initializer="he_normal")
            for _ in range(n_layers)
        ]

    def call(self, inputs):
        x = inputs
        for layer in self.hidden:
            x = layer(x)
        return inputs + x


class ResidualRegressor(keras.Model):
    def __init__(self, output_dim, **kwargs):
        super().__init__(**kwargs)
        self.hidden1 = keras.layers.Dense(30, activation="elu", kernel_initializer="he_normal")
        self.block1 = ResidualBlock(2, 30)
        self.block2 = ResidualBlock(2, 30)
        self.out = keras.layers.Dense(output_dim)

    def call(self, inputs):
        x = self.hidden1(inputs)
        for _ in range(4):
            x = self.block1(x)    # 같은 블록을 네 번 지난다
        x = self.block2(x)
        return self.out(x)
```

생성자에서 층을 만들어 속성에 넣으면 그 가중치를 케라스가 알아서 찾는다. `compile`과 `fit`은 보통 모델과 똑같이 쓴다.

### 모델 안쪽의 값으로 손실 더하기

정답과 예측만 비교하는 손실로는 부족할 때가 있다. 마지막 은닉층에서 입력을 다시 만들어 보게 하고 그 오차를 손실에 더하면, 은닉층이 입력의 정보를 더 많이 남기게 된다. `add_loss`를 부르면 된다.

```python
class ReconstructingRegressor(keras.Model):
    def __init__(self, output_dim, **kwargs):
        super().__init__(**kwargs)
        self.hidden = [keras.layers.Dense(30, activation="relu") for _ in range(5)]
        self.out = keras.layers.Dense(output_dim)
        self.reconstruction_mean = keras.metrics.Mean(name="reconstruction_error")

    def build(self, input_shape):
        self.reconstruct = keras.layers.Dense(input_shape[-1])

    def call(self, inputs, training=False):
        x = inputs
        for layer in self.hidden:
            x = layer(x)

        error = ops.mean(ops.square(self.reconstruct(x) - inputs))
        self.add_loss(0.05 * error)
        if training:
            self.reconstruction_mean.update_state(error)
        return self.out(x)
```

책을 읽을 당시에는 `build`와 `add_loss`를 함께 쓰면 오류가 나는 버그가 있어 `train_step`을 직접 고쳐야 했는데, 지금은 이대로 동작한다.

## 자동 미분

`GradientTape` 안에서 한 계산은 모두 기록되고, `gradient`를 부르면 거꾸로 따라가며 기울기를 구한다.

```python
def f(w1, w2):
    return 3 * w1**2 + 2 * w1 * w2


w1, w2 = tf.Variable(5.), tf.Variable(3.)
with tf.GradientTape() as tape:
    z = f(w1, w2)

print([g.numpy() for g in tape.gradient(z, [w1, w2])])    # 36.0, 10.0
```

손으로 미분하면 $$6 w_1 + 2 w_2 = 36$$과 $$2 w_1 = 10$$이니 맞는다.

- 테이프는 **한 번만** 쓸 수 있다. 여러 번 쓰려면 `GradientTape(persistent=True)`로 만들고, 다 쓰면 `del tape`로 지운다.
- 변수가 아닌 텐서는 기록하지 않는다. 필요하면 `tape.watch(텐서)`를 부른다.
- `tf.stop_gradient(x)`를 거친 값으로는 기울기가 전달되지 않는다.
- 메모리를 아끼려면 테이프 안에는 꼭 필요한 계산만 넣는다.

### 기울기가 NaN이 될 때

소프트플러스 $$\log(e^z + 1)$$을 그대로 쓰면 값이 클 때 문제가 생긴다.

```python
x = tf.Variable(100.)
with tf.GradientTape() as tape:
    z = tf.math.log(tf.exp(x) + 1.)
print(z.numpy(), tape.gradient(z, x).numpy())    # inf nan
```

$$e^{100}$$이 32비트 실수의 범위를 넘어 무한대가 되고, 무한대를 무한대로 나누어 NaN이 된다. 수학적으로 정리한 도함수를 직접 알려 주면 해결된다. 소프트플러스를 미분하면 시그모이드다.

```python
@tf.custom_gradient
def softplus(z):
    def gradient(upstream):
        return upstream * tf.sigmoid(z)
    return tf.math.softplus(z), gradient


with tf.GradientTape() as tape:
    z = softplus(x)
print(z.numpy(), tape.gradient(z, x).numpy())    # 100.0 1.0
```

## 훈련 반복 직접 쓰기

`fit`으로 할 수 없는 일이 있다면 반복문을 직접 쓴다. 코드가 길어지고 실수하기 쉬우니, 정말 필요할 때만 쓰는 것이 좋다.

```python
model = keras.Sequential([
    keras.Input((8,)),
    keras.layers.Dense(30, activation="elu", kernel_regularizer=keras.regularizers.L2(1e-4)),
    keras.layers.Dense(1),
])
optimizer = keras.optimizers.Nadam(learning_rate=0.01)
loss_fn = keras.losses.MeanSquaredError()
mean_loss = keras.metrics.Mean()
mae = keras.metrics.MeanAbsoluteError()

dataset = tf.data.Dataset.from_tensor_slices((X, y)).shuffle(len(X)).batch(32)


@tf.function
def train_step(x_batch, y_batch):
    with tf.GradientTape() as tape:
        prediction = model(x_batch, training=True)
        loss = tf.add_n([loss_fn(y_batch, prediction)] + model.losses)

    gradients = tape.gradient(loss, model.trainable_variables)
    optimizer.apply_gradients(zip(gradients, model.trainable_variables))
    mean_loss.update_state(loss)
    mae.update_state(y_batch, prediction)


for epoch in range(5):
    mean_loss.reset_state()
    mae.reset_state()
    for x_batch, y_batch in dataset:
        train_step(x_batch, y_batch)
    print(f"{epoch + 1}: loss={mean_loss.result():.4f}, mae={mae.result():.4f}")
```

`model.losses`에는 규제 손실과 `add_loss`로 더한 손실이 들어 있다. 빠뜨리면 규제가 적용되지 않는다.

`fit`은 그대로 쓰고 한 단계만 바꾸고 싶다면, `Model`을 상속해 `train_step` 메서드만 다시 만드는 방법도 있다.

## tf.function

파이썬 함수에 `@tf.function`을 붙이면 텐서플로가 계산 그래프로 바꾼다. 쓰지 않는 계산을 빼고 병렬로 실행할 수 있어 복잡한 함수일수록 빨라진다.

두 단계를 거친다.

1. **오토그래프**: 소스 코드를 읽어 `for`, `while`, `if`를 텐서플로 연산으로 바꾼다.
2. **트레이싱**: 값 대신 자료형과 크기만 있는 심볼릭 텐서를 넣어 함수를 한 번 실행하며 그래프를 만든다.

```python
@tf.function
def cube(x):
    print("그래프를 만든다")
    return x**3


cube(tf.constant(2.0))           # 그래프를 만든다
cube(tf.constant(3.0))           # 같은 자료형과 크기이므로 다시 쓴다
cube(tf.constant([1.0, 2.0]))    # 크기가 달라 새로 만든다
```

`print`가 두 번만 실행되는 것이 핵심이다. **파이썬 코드는 그래프를 만들 때만 실행된다.** 여기서 여러 규칙이 나온다.

- **난수는 텐서플로 것을 쓴다.** `np.random.rand()`는 그래프를 만들 때 한 번만 뽑혀, 부를 때마다 같은 값이 나온다. `tf.random.uniform([])`을 쓴다.
- **로그는 `tf.print`로 남긴다.** 보통 `print`는 위에서 본 것처럼 가끔만 나온다.
- **인자는 텐서로 넘긴다.** `cube(2)`, `cube(3)`처럼 파이썬 숫자를 넘기면 값마다 그래프를 새로 만든다.
- **변수는 함수 밖에서 만든다.** 함수 안에서 부를 때마다 만들면 오류가 난다. 값을 바꿀 때는 `=`가 아니라 `assign`을 쓴다.
- **텐서를 도는 반복은 `tf.range`로 쓴다.** `for i in range(10)`은 그래프에 똑같은 계산을 열 번 펼쳐 넣는다. `for i in tf.range(10)`은 반복 하나로 들어간다.
- **되도록 반복문 없이 쓴다.** 텐서 전체를 한 번에 계산하는 편이 가장 빠르다.

안에서 부르는 다른 함수에는 `@tf.function`을 붙이지 않아도 된다. 원래 파이썬 함수가 필요하면 `cube.python_function`으로 꺼낸다.

신경망의 기본 개념은 [인공 신경망 기초](/keras-neural-networks/)에 정리했다.
