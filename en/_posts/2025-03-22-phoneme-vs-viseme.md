---
title: Phonemes vs. visemes
description: A phoneme is a unit of sound and a viseme is a unit of mouth shape. Why several phonemes map to one viseme, and how to use this for character lip sync.
date: 2025-03-22 12:55:00 +0900
updated: 2026-12-25
tags: [speech, ai]
ref: phoneme-vs-viseme
original: https://zenoahn.tistory.com/131
---

**A phoneme is a unit of sound you tell apart by ear. A viseme is a unit of mouth shape you tell apart by eye.**

| | Phoneme | Viseme |
| --- | --- | --- |
| Based on | Sound | Mouth shape |
| Count (English) | About 44 | Around 10 to 20, depending on how you define them |
| Used in | Speech recognition, speech synthesis | Lip reading, character lip sync |
| Relationship | Several phonemes | map to one viseme |

## Phonemes

A phoneme is the smallest sound that distinguishes meaning. The English word cat has three phonemes: [k], [æ] and [t]. Change [k] to [b] and you get bat, a different word.

The actual sound varies a little with the speaker, their dialect and how fast they talk. Speech recognition has to see past these differences and work out which phoneme, and which word, it is.

## Visemes

A viseme is the visible shape of the lips, tongue and jaw during speech. If the mouth looks the same, it is the same viseme, even if the sound is different.

[p], [b] and [m] are all made by pressing both lips together and releasing them. What differs is whether the vocal cords vibrate and whether air goes out through the nose, and you can't see either from outside. Try mouthing "ma", "ba" and "pa" silently in front of a mirror. They are hard to tell apart.

| Word | Phonemes | Visemes |
| --- | --- | --- |
| bat | [b] [æ] [t] | Lips together, mouth wide open, tongue tip on the upper gum |
| mat | [m] [æ] [t] | Lips together, mouth wide open, tongue tip on the upper gum |

bat and mat sound different, but the mouth shapes are almost the same. This is also why it is hard to understand speech from mouth shapes alone.

## Using them for character lip sync

When you animate a character's mouth in a game or an animation, you don't need a face for every phoneme. You only need as many as there are visemes.

1. Extract phonemes and their timing from the audio. Tools like [WhisperX](/en/whisperx-review/) can align words and phonemes in time.
2. Convert the phonemes to visemes. For example, [p], [b] and [m] all become `PP`.
3. Blend the matching mouth shapes along the timeline.

There is no right number of visemes. Meta's lip sync tool uses 15, and Microsoft's speech synthesis uses 22.

If you just switch exactly from one shape to the next, the mouth looks jerky. In real speech, neighboring sounds affect each other and their shapes blend. Make short sounds weaker, and overlap each shape smoothly with the ones before and after it. The one thing worth keeping strict is that the lips close on [p], [b] and [m]. If that is off, people notice right away.
