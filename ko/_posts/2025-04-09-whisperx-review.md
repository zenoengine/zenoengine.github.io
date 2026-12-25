---
title: WhisperX 논문 리뷰
description: 긴 오디오를 빠르게 받아쓰고 단어마다 정확한 시간을 붙이는 WhisperX의 방법. 음성 구간 찾기, 자르고 합치기, 음소 정렬을 수식과 코드로 정리했다.
date: 2025-04-09 00:40:00 +0900
updated: 2026-12-25
tags: [speech, ai]
ref: whisperx-review
original: https://zenoahn.tistory.com/132
math: true
---

[WhisperX](https://arxiv.org/abs/2303.00747)는 OpenAI의 음성 인식 모델 Whisper를 바탕으로, **긴 오디오를 빠르게 받아쓰고 단어마다 정확한 시간을 붙이는** 시스템이다.

Whisper에는 두 가지 문제가 있다.

- 한 번에 30초까지만 처리한다. 긴 오디오는 앞에서부터 차례로 나아가는데, 앞에서 시간을 잘못 예측하면 뒤도 함께 어긋난다. 같은 말을 되풀이하거나 없는 말을 지어내기도 한다.
- 문장 단위의 시간만 알려 주고, 그마저 몇 초씩 틀린다.

WhisperX는 이것을 네 단계로 해결한다.

{% include fig/whisperx-pipeline.svg %}

## 1. 말하는 구간 찾기

받아쓰기 전에 음성이 있는 구간만 골라낸다(VAD, voice activity detection). 조용한 곳을 건너뛰어 계산이 줄고, 말이 없는 곳에서 말을 지어내는 일도 줄어든다.

오디오를 짧은 프레임으로 나눈 것을 $$A = \{a_1, a_2, \ldots, a_T\}$$라고 하면, VAD 모델은 프레임마다 음성일 확률을 낸다. 이 확률을 다듬어 음성인지 아닌지를 정한다.

$$
y = \{y_1, y_2, \ldots, y_T\}, \qquad y_t \in \{0, 1\}
$$

1이 이어지는 부분을 묶으면 시작과 끝 시간의 목록이 된다.

$$
s = \{(t_0^i, t_1^i)\}_{i=1}^{N}
$$

켜고 끄는 기준을 다르게 두는 것이 요령이다. 확률이 높은 기준을 넘으면 시작하고, 낮은 기준 아래로 떨어져야 끝낸다. 기준이 하나면 그 근처에서 흔들릴 때 구간이 잘게 쪼개진다.

## 2. 자르고 합치기

찾은 구간을 Whisper가 처리하기 좋은 길이로 맞춘다.

- **자르기**: 30초보다 긴 구간은 뒤쪽 절반에서 **음성일 확률이 가장 낮은 곳**을 찾아 자른다. 단어의 중간이 잘리지 않게 하려는 것이다.
- **합치기**: 너무 짧은 구간은 앞뒤 문맥이 없어 정확도가 떨어진다. 이웃한 구간을 30초를 넘지 않는 만큼 합친다.

논문에 실린 의사 코드를 실행할 수 있게 다시 썼다. 구간이 끝나기 전에 오디오가 끝나는 경우도 처리한다.

```python
import numpy as np


def find_segments(scores, max_duration, onset, offset, step):
    """scores: 프레임마다 음성일 확률, step: 프레임의 길이(초)"""
    max_len = int(max_duration / step)
    segments = []
    start = 0
    active = scores[0] > onset

    for i, score in enumerate(scores):
        if active:
            if i - start >= max_len:
                # 뒤쪽 절반에서 가장 조용한 곳을 자른다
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

## 3. 한꺼번에 받아쓰기

구간이 서로 독립적이므로 여러 개를 묶어 GPU에서 한꺼번에 처리한다. 앞의 결과를 기다리지 않아도 되고, 앞에서 틀린 것이 뒤로 번지지도 않는다. 논문은 이 방법으로 최대 12배 빨라졌다고 보고한다.

## 4. 단어마다 시간 맞추기

받아쓴 글을 오디오에 맞춘다(forced alignment). Whisper 대신 **음소를 알아듣는 작은 모델**(wav2vec 2.0)을 쓴다. 이런 모델은 글을 받아쓰는 능력은 떨어지지만, 어떤 소리가 언제 났는지는 정확하다.

1. 받아쓴 구간의 글을 음소의 나열로 바꾼다. 음소 전체의 집합 $$C$$ 중 이 구간에 나오는 것을 $$C_{T_i}$$라고 한다.
2. 음소 모델로 시간마다 각 음소일 확률을 구해, 크기가 $$K \times T$$인 표를 만든다. $$K$$는 음소의 종류, $$T$$는 시간이다.
3. 동적 시간 워핑(DTW)으로 음소의 순서를 지키면서 확률의 합이 가장 커지는 경로를 찾는다.
4. 단어의 시작은 첫 음소의 시작, 끝은 마지막 음소의 끝이 된다.

숫자나 기호처럼 음소 모델의 사전에 없는 글자는 시간을 구할 수 없어 옆 단어의 시간을 빌려 온다. 언어마다 음소 모델이 따로 필요하다는 것도 한계다.

음소가 무엇인지는 [음소와 비짐의 차이](/phoneme-vs-viseme/)에 정리했다.

## 평가

| 지표 | 뜻 |
| --- | --- |
| WER | 틀린 단어의 비율 |
| IER | 없는 말을 끼워 넣은 비율. 지어내기를 잰다 |
| 5-그램 중복 | 같은 다섯 단어가 되풀이된 횟수 |
| 정밀도, 재현율 | 단어의 시간이 정답과 200ms 안에서 맞은 비율 |

긴 오디오에서 속도와 정확도, 단어 시간 모두 Whisper보다 좋은 결과를 보였다.

## 써 보기

```bash
pip install whisperx
whisperx audio.wav --model large-v2 --language ko --batch_size 8
```

GPU 메모리가 부족하면 `--batch_size`를 줄인다. 말한 사람을 구분하는 `--diarize` 옵션도 있다. 최신 사용법은 [저장소](https://github.com/m-bain/whisperX)에 있다.

지금은 Whisper도 `--word_timestamps True`로 단어의 시간을 알려 준다. 모델 안의 어텐션에서 시간을 추정하는 방법인데, 논문은 음소 정렬이 이보다 정확하다고 보고한다. 자막을 만드는 정도라면 이것으로 충분하고, 립싱크처럼 시간이 정확해야 하는 일에는 WhisperX가 어울린다.
