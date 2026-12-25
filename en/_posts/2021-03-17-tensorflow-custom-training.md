---
title: Custom models and training in TensorFlow
description: Tensors, custom losses, metrics, layers and models, autodiff, training loops and tf.function. Notes on chapter 12 of Hands-On ML, updated for Keras 3.
date: 2021-03-17 10:21:00 +0900
updated: 2026-12-25
tags: [deep-learning, python]
ref: tensorflow-custom-training
original: https://zenoahn.tistory.com/112
math: true
---

These are my notes on chapter 12, "Custom Models and Training with TensorFlow", of *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow*, 2nd edition. For most deep learning work, what Keras provides is enough. But sometimes you need to write your own loss function or layer, or change the training process.

> The book is based on `tf.keras` in TensorFlow 2.x. Some things have changed with the move to Keras 3, so I rewrote the code to run on TensorFlow 2.22 and Keras 3.16.
{: .note}

## Tensors

TensorFlow is easiest to understand if you think of it as NumPy that can use a GPU. On top of that, it adds automatic differentiation and the ability to turn computations into a graph and optimize them.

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

You can convert freely to and from NumPy. `t.numpy()` gives you an array, and `tf.constant(array)` gives you a tensor. These are the differences.

- NumPy defaults to 64-bit and TensorFlow to 32-bit. When you create a tensor from an array, it's a good idea to add `dtype=tf.float32`.
- In NumPy, `t.T` is another view of the same data, but `tf.transpose(t)` creates a new tensor.
- `sum` and `mean` are `tf.reduce_sum` and `tf.reduce_mean`. On a GPU the order of addition isn't guaranteed, so results can differ very slightly.

**Types are never converted automatically.** A silent conversion could slow things down without you noticing, so TensorFlow raises an error instead.

```python
try:
    tf.constant(2.0) + tf.constant(40., dtype=tf.float64)
except tf.errors.InvalidArgumentError as error:
    print("different dtypes")

t2 = tf.constant(40., dtype=tf.float64)
print((tf.constant(2.0) + tf.cast(t2, tf.float32)).numpy())    # 42.0
```

### Variables

You can't change a tensor once it is created. For values that change, such as weights, create a `tf.Variable` and update it with `assign`.

```python
v = tf.Variable([[1., 2., 3.], [4., 5., 6.]])
v.assign(2 * v)
v[0, 1].assign(42)
print(v.numpy())    # [[ 2. 42.  6.] [ 8. 10. 12.]]
```

## Writing a loss function

Mean squared error penalizes outliers too heavily. The Huber loss is quadratic when the error is small and proportional to the absolute error when it is large, so outliers affect it less.

```python
import keras
from keras import ops


def huber(y_true, y_pred):
    error = ops.abs(y_true - y_pred)
    return ops.where(error < 1, error**2 / 2, error - 0.5)
```

Pass this function to `model.compile(loss=huber)`. `ops.where(condition, a, b)` picks `a` for each element where the condition is true and `b` where it is false.

If there is a setting to save with the model, such as the threshold, write a class.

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

- The values returned by `get_config` are saved in the model file.
- With `register_keras_serializable`, Keras finds this class by itself when it loads the model. Without it, you have to pass the class to `load_model` through `custom_objects`.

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

Activation functions, initializers, regularizers and constraints work the same way. If it's simple, write a function. If it has settings to save, write a class that inherits from `keras.regularizers.Regularizer`, `keras.initializers.Initializer` or `keras.constraints.Constraint`.

## Writing a metric

Losses and metrics have different uses.

| | Loss | Metric |
| --- | --- | --- |
| Use | Trains the model | Lets people evaluate the model |
| Differentiable | Must be | Doesn't have to be |
| Easy to read | Doesn't matter | Should be |

Computing a metric per batch and averaging the results can give the wrong answer. Say 4 out of 5 positive predictions are right in the first batch (80%), and 0 out of 3 in the next (0%). The average of the two precisions is 40%, but the overall precision is 4/8 = 50%. So you use an object that accumulates the counts and computes the result at the end.

```python
precision = keras.metrics.Precision()
precision.update_state([0, 1, 1, 1, 0, 1, 0, 1], [1, 1, 0, 1, 0, 1, 0, 1])    # 4/5
precision.update_state([0, 1, 0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 0, 0, 0, 0])    # 0/3
print(float(precision.result()))    # 0.5
```

Your own metric has the same structure. Create the accumulated values with `add_weight`, add to them in `update_state`, and compute the result in `result`.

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

At the end of each epoch, `reset_state` is called and the values go back to 0.

## Writing a layer

For a layer without weights, just wrap a function, as in `keras.layers.Lambda(lambda x: ops.exp(x))`. If it has weights, inherit from `Layer`.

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

- `__init__` only stores the settings.
- `build` is called once, when the layer first receives data. This is when the input size becomes known, so create the weights here.
- `call` does the actual computation. Multiple inputs come in as a tuple, and multiple outputs are returned as a tuple.

A layer that behaves differently during training uses the `training` argument. This one adds noise only during training to reduce overfitting.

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

## Writing a model

When you can't build a model by just stacking layers in order, inherit from `Model`. Let's build one with residual blocks, which add their input back to their output.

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
            x = self.block1(x)    # go through the same block four times
        x = self.block2(x)
        return self.out(x)
```

If you create layers in the constructor and assign them to attributes, Keras finds their weights by itself. You use `compile` and `fit` exactly as with a regular model.

### Adding a loss from inside the model

Sometimes a loss that only compares labels with predictions isn't enough. If you have the last hidden layer reconstruct the input and add that error to the loss, the hidden layers keep more information about the input. You do this by calling `add_loss`.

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

When I read the book, a bug caused an error if you used `build` and `add_loss` together, and I had to modify `train_step` myself. Now the code works as is.

## Automatic differentiation

Every computation inside a `GradientTape` is recorded, and calling `gradient` walks back through the record to compute the gradients.

```python
def f(w1, w2):
    return 3 * w1**2 + 2 * w1 * w2


w1, w2 = tf.Variable(5.), tf.Variable(3.)
with tf.GradientTape() as tape:
    z = f(w1, w2)

print([g.numpy() for g in tape.gradient(z, [w1, w2])])    # 36.0, 10.0
```

Differentiating by hand gives $$6 w_1 + 2 w_2 = 36$$ and $$2 w_1 = 10$$, so the result is right.

- You can use a tape **only once**. To use it several times, create it with `GradientTape(persistent=True)` and delete it with `del tape` when you're done.
- Tensors that aren't variables aren't recorded. If you need one, call `tape.watch(tensor)`.
- Gradients don't flow through a value that has passed through `tf.stop_gradient(x)`.
- To save memory, put only the computations you need inside the tape.

### When the gradient becomes NaN

If you write softplus, $$\log(e^z + 1)$$, as is, large values cause trouble.

```python
x = tf.Variable(100.)
with tf.GradientTape() as tape:
    z = tf.math.log(tf.exp(x) + 1.)
print(z.numpy(), tape.gradient(z, x).numpy())    # inf nan
```

$$e^{100}$$ is out of range for a 32-bit float and becomes infinity, and dividing infinity by infinity gives NaN. The fix is to supply the simplified derivative yourself. The derivative of softplus is the sigmoid.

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

## Writing the training loop yourself

If there is something `fit` can't do, write the loop yourself. The code gets longer and mistakes are easy to make, so do it only when you really need to.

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

`model.losses` holds the regularization losses and the losses added with `add_loss`. If you leave it out, regularization isn't applied.

If you want to keep using `fit` and change only a single step, you can also inherit from `Model` and override just the `train_step` method.

## tf.function

When you add `@tf.function` to a Python function, TensorFlow turns it into a computation graph. It can drop unused computations and run things in parallel, so the more complex the function, the more it speeds up.

This happens in two stages.

1. **AutoGraph**: reads the source code and turns `for`, `while` and `if` into TensorFlow operations.
2. **Tracing**: runs the function once with symbolic tensors, which have a dtype and shape but no value, and builds the graph.

```python
@tf.function
def cube(x):
    print("building the graph")
    return x**3


cube(tf.constant(2.0))           # building the graph
cube(tf.constant(3.0))           # same dtype and shape, so the graph is reused
cube(tf.constant([1.0, 2.0]))    # different shape, so a new graph is built
```

The key point is that `print` runs only twice. **Python code runs only while the graph is being built.** Several rules follow from this.

- **Use TensorFlow's random numbers.** `np.random.rand()` is drawn only once, when the graph is built, so every call gives the same value. Use `tf.random.uniform([])`.
- **Log with `tf.print`.** As you saw above, a regular `print` only shows up now and then.
- **Pass arguments as tensors.** If you pass Python numbers, as in `cube(2)` and `cube(3)`, a new graph is built for each value.
- **Create variables outside the function.** Creating them inside on every call raises an error. To change a value, use `assign`, not `=`.
- **Use `tf.range` for loops over tensors.** `for i in range(10)` unrolls the same computation into the graph ten times. `for i in tf.range(10)` goes in as a single loop.
- **Avoid loops where you can.** Computing on the whole tensor at once is the fastest.
