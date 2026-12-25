---
title: "Paper review: WhisperX"
description: How WhisperX transcribes long audio quickly with accurate word timestamps. Speech detection, cut and merge, and phoneme alignment, with math and code.
date: 2025-04-09 00:40:00 +0900
updated: 2026-12-25
tags: [speech, ai]
ref: whisperx-review
original: https://zenoahn.tistory.com/132
math: true
---

[WhisperX](https://arxiv.org/abs/2303.00747) is a system built on Whisper, OpenAI's speech recognition model. It **transcribes long audio quickly and gives every word an accurate timestamp**.

Whisper has two problems.

- It can only process up to 30 seconds at a time. It works through long audio in order from the start, so if it predicts a time wrong early on, everything after it shifts too. It also repeats itself or makes up words that were never said.
- It only gives timestamps per sentence, and even those can be off by several seconds.

WhisperX solves this in four steps.

{% include fig/whisperx-pipeline.svg %}

## 1. Find the speech

Before transcribing, it picks out only the segments that contain speech (VAD, voice activity detection). Skipping the quiet parts means less computation, and the model makes up words in silent parts less often.

If the audio is split into short frames $$A = \{a_1, a_2, \ldots, a_T\}$$, the VAD model gives the probability of speech for each frame. These probabilities are smoothed and turned into a yes or no for each frame.

$$
y = \{y_1, y_2, \ldots, y_T\}, \qquad y_t \in \{0, 1\}
$$

Grouping the consecutive 1s gives a list of start and end times.

$$
s = \{(t_0^i, t_1^i)\}_{i=1}^{N}
$$

The trick is to use different thresholds for turning on and off. A segment starts when the probability goes above the high threshold, and ends only when it drops below the low one. With a single threshold, a probability that wavers around it would chop the speech into tiny segments.

## 2. Cut and merge

The segments are adjusted to a length that Whisper handles well.

- **Cut**: a segment longer than 30 seconds is cut at the point in its second half where **the probability of speech is lowest**. This is to avoid cutting in the middle of a word.
- **Merge**: segments that are too short lack context, so accuracy drops. Neighboring segments are merged as long as the result doesn't exceed 30 seconds.

I rewrote the pseudocode from the paper so that it runs. It also handles audio that ends before a segment does.

```python
import numpy as np


def find_segments(scores, max_duration, onset, offset, step):
    """scores: speech probability per frame, step: frame length in seconds"""
    max_len = int(max_duration / step)
    segments = []
    start = 0
    active = scores[0] > onset

    for i, score in enumerate(scores):
        if active:
            if i - start >= max_len:
                # cut at the quietest point in the second half
                low = start + max_len // 2
                cut = low + int(np.argmin(scores[low:i]))
                segments.append((start, cut))
                start = cut
            if score < offset:
                segments.append((start, i))
                active = False
        elif score > onset:
            start = i
            active = True

    if active:
        segments.append((start, len(scores)))
    return segments


def merge_segments(segments, max_duration, step):
    max_len = int(max_duration / step)
    merged = [segments[0]]
    for start, end in segments[1:]:
        if end - merged[-1][0] <= max_len:
            merged[-1] = (merged[-1][0], end)
        else:
            merged.append((start, end))
    return merged
```

## 3. Transcribe in batches

The segments are independent of each other, so several can be batched and processed on the GPU at once. There is no need to wait for earlier results, and an early mistake doesn't spread to what follows. The paper reports a speedup of up to 12 times from this.

## 4. Align each word

Next, the transcript is matched to the audio (forced alignment). Instead of Whisper, this uses **a small model that recognizes phonemes** (wav2vec 2.0). Models like this are worse at transcribing text, but they are accurate about which sound happened when.

1. Convert the transcript of the segment to a sequence of phonemes. Out of the set of all phonemes $$C$$, the ones that appear in this segment are called $$C_{T_i}$$.
2. Use the phoneme model to get the probability of each phoneme at each point in time, which gives a $$K \times T$$ table. $$K$$ is the number of phoneme classes and $$T$$ is time.
3. Use dynamic time warping (DTW) to find the path with the largest total probability that keeps the phonemes in order.
4. A word starts where its first phoneme starts and ends where its last phoneme ends.

Characters that aren't in the phoneme model's dictionary, such as digits and symbols, can't be timed, so they borrow the timing of the neighboring word. Another limitation is that each language needs its own phoneme model.

I explained what a phoneme is in [Phonemes vs. visemes](/en/phoneme-vs-viseme/).

## Evaluation

| Metric | Meaning |
| --- | --- |
| WER | Percentage of words that are wrong |
| IER | Percentage of inserted words that were never said. Measures hallucination |
| 5-gram duplicates | How many times the same five words are repeated |
| Precision, recall | Percentage of word timestamps that match the ground truth within 200 ms |

On long audio, WhisperX did better than Whisper in speed, accuracy and word timestamps.

## Try it

```bash
pip install whisperx
whisperx audio.wav --model large-v2 --language en --batch_size 8
```

If you run out of GPU memory, lower `--batch_size`. There is also a `--diarize` option that tells speakers apart. For current usage, see the [repository](https://github.com/m-bain/whisperX).

Whisper itself can now give word timestamps with `--word_timestamps True`. It estimates the times from the attention inside the model, and the paper reports that phoneme alignment is more accurate than this. For making subtitles, Whisper's own timestamps are enough. For work that needs accurate timing, such as lip sync, WhisperX is a better fit.
