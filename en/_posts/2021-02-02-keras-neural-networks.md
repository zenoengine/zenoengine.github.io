---
title: "Neural network basics: from the perceptron to multilayer networks"
description: "What one neuron can and can't do, why we stack layers, backpropagation, activation functions and hyperparameters. Notes on chapter 10 of Hands-On ML."
date: 2021-02-02 01:38:00 +0900
updated: 2026-12-25
tags: [deep-learning, python]
ref: keras-neural-networks
original: https://zenoahn.tistory.com/111
math: true
---

These are my notes on chapter 10, "Introduction to Artificial Neural Networks with Keras", of *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow*, 2nd edition.

Birds inspired airplanes, but airplanes don't flap their wings. Artificial neural networks were likewise inspired by the brain, but they keep drifting further from biological neurons.

## Computing logic with neurons

In 1943, McCulloch and Pitts proposed a very simplified model of a neuron. Its inputs and output are only 0 or 1, and the output turns on when at least a certain number of inputs are on.

If a neuron needs at least two active inputs to fire, you can compute the following.

| Computation | Connections |
| --- | --- |
| A itself | Two connections from A |
| A and B | One connection each from A and B |
| A or B | Two connections each from A and B |

They showed that even simple neurons can compute any logical expression once you connect them.

## The perceptron

The perceptron, proposed by Rosenblatt in 1957, uses a neuron called a TLU (threshold logic unit). Its inputs are numbers rather than 0s and 1s, and each connection has a weight.

{% include fig/threshold-unit.svg %}

$$
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b, \qquad \hat{y} = \text{step}(z)
$$

It multiplies the inputs by their weights, adds everything up, adds the bias $$b$$, and outputs 1 if the result is greater than 0 and 0 otherwise. A single TLU can split data into two classes. With two inputs, that is the same as drawing one straight line on a plane.

Training means adjusting the weights a little whenever the answer is wrong.

$$
w_i \leftarrow w_i + \eta \, (y - \hat{y}) \, x_i
$$

If the label $$y$$ and the prediction $$\hat{y}$$ are the same, nothing changes. $$\eta$$ is the learning rate, which sets how much to adjust at a time.

Let's use scikit-learn to predict whether an iris is of the setosa species, using only the petal length and width.

```python
from sklearn.datasets import load_iris
from sklearn.linear_model import Perceptron

iris = load_iris()
X = iris.data[:, (2, 3)]    # petal length, petal width
y = (iris.target == 0).astype(int)

model = Perceptron(max_iter=100, random_state=42)
model.fit(X, y)

print(model.predict([[2, 0.5]]))    # [1]
print(model.score(X, y))            # 1.0
```

If you put several TLUs in one layer, you can distinguish several classes at once. A layer connected to every neuron in the previous layer is called a fully connected layer, or a dense layer.

## Why stack layers

A perceptron can't solve problems that a single straight line can't separate. The classic example is XOR, which is 1 when exactly one of its two inputs is 1.

{% include fig/xor-problem.svg %}

Stacking layers solves this. Two neurons in the first layer each draw a line, and the next layer combines their results to pick out only the area between the two lines.

{% include fig/multilayer-perceptron.svg %}

The layers between the input layer and the output layer are called hidden layers, and a network with many hidden layers is called a deep neural network (DNN).

## Backpropagation

People knew that stacking layers helped, but for a long time nobody worked out how to train them. The breakthrough was backpropagation, published by Rumelhart, Hinton and Williams in 1986.

1. Split the data into small groups (mini-batches) and process them one at a time. One pass over the whole data set is called an epoch.
2. **Forward pass**: compute from the input layer to the output layer, saving the intermediate results.
3. Measure the difference between the output and the label (the loss).
4. **Backward pass**: go backward from the output layer and use the chain rule to find how much each weight contributed to the loss (the gradient).
5. Adjust the weights a little in the direction that reduces the loss.

Working from the back lets you reuse the values you have already computed. Even with millions of weights, two passes, one forward and one backward, give you every gradient.

## Activation functions

The step function is flat, so its gradient is 0 everywhere. There is no way to tell which direction to adjust in, so backpropagation doesn't work. That is why it was replaced with functions that have a gradient.

{% include fig/activation-functions.svg %}

```python
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def relu(z):
    return np.maximum(0, z)
```

Without activation functions, there is no point in stacking layers either, because chaining straight lines only gives you another straight line. If you chain $$f(x) = 2x + 3$$ and $$g(x) = 5x - 1$$, you get

$$
f(g(x)) = 2(5x - 1) + 3 = 10x + 1
$$

Two layers end up the same as one. You need a nonlinear function in between to make complex shapes. It is known that a large enough layer can approximate any continuous function as closely as you want.

## Choosing the output layer

| Problem | Output neurons | Activation function | Loss |
| --- | --- | --- | --- |
| Predict one value (regression) | 1 | None | Mean squared error |
| Predict several values (an object's position, for example) | 1 per value | None | Mean squared error |
| Pick one of two | 1 | Sigmoid | Binary cross-entropy |
| Pick one of many | 1 per class | Softmax | Cross-entropy |

Softmax puts every output between 0 and 1 and makes them add up to 1, so you can read them as probabilities.

## Building it with Keras

This network classifies images of digits.

```python
import keras
from keras import layers

(X_train, y_train), (X_test, y_test) = keras.datasets.mnist.load_data()

model = keras.Sequential([
    keras.Input((28, 28)),
    layers.Rescaling(1 / 255),
    layers.Flatten(),
    layers.Dense(128, activation="relu"),
    layers.Dense(64, activation="relu"),
    layers.Dense(10, activation="softmax"),
])

model.compile(
    loss="sparse_categorical_crossentropy",
    optimizer="adam",
    metrics=["accuracy"],
)

model.fit(
    X_train, y_train,
    epochs=30,
    validation_split=0.1,
    callbacks=[keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True)],
)
model.evaluate(X_test, y_test)
```

## Choosing hyperparameters

**Number of layers**: with enough neurons, a single hidden layer can model complex functions, but a deep network does the same job with far fewer parameters. Lower layers learn simple features such as lines and dots, and upper layers learn complex features built from them, such as faces. You can also reuse the lower layers for a different problem (transfer learning).

**Number of neurons**: networks used to be funnel-shaped, with fewer neurons in each higher layer, but using the same size everywhere works about as well or better. It is simpler to make the network bigger than you need and stop before it overfits. It's like buying large stretch pants instead of hunting for a pair that fits exactly.

**Learning rate**: this is the most important one. Start from a very small value, increase it gradually over a few hundred training steps, and pick a value a little lower than the point where the loss starts to climb again.

**Batch size**: large batches make good use of the GPU and are fast, but training can be unstable at the start. Some argue that small batches produce better models, others that large batches are fine if you tune the learning rate well. Start large, and go smaller if the results aren't good.

**Activation function**: start with ReLU in the hidden layers. For the output layer, choose by problem as in the table above.

**Number of epochs**: set it generously and leave the rest to early stopping.

For writing your own loss functions and layers, continue with [Custom models and training in TensorFlow](/en/tensorflow-custom-training/).
