---
title: "Drawing with LLMs"
date: 2026-12-28
permalink: /blog/drawing-with-llms/
kind: "Interactive experiment"
summary: "I gave a language model and a diffusion model the same 12 prompts. Each drawing had to fit in a 10,000-byte SVG. Which details survived?"
description: "Compare Qwen and SD-Turbo on twelve prompts. Switch between scene planning, direct SVG generation and three tracing methods, then inspect the files."
preview: drawing
feature_order: 1.75
project: drawing-with-llms
project_label: Drawing with LLMs
next_post: concurrency
drawing_comparison: true
published: true
---

{% include drawing-comparison.html %}

## What counts as a good drawing?

When I asked for [a red fox curled up asleep](?prompt=11#compare), I liked the fur on the right. Then I read my prompt again. Both foxes have their eyes closed, but the one on the right is sitting up. The simpler drawing got the pose right.

That distinction kept coming up in [Kaggle’s Drawing with LLMs](https://www.kaggle.com/competitions/drawing-with-llms). An SVG is a text file that tells a browser how to draw shapes. A circle takes a few numbers. An outline that follows every tuft of fur can take hundreds. With only 10,000 bytes per drawing, I wanted to see what I gained by spending those bytes on detail.

## Who decides where the lines go?

**Qwen can plan a scene.** I asked Qwen2.5-Coder, a small language model, to describe the subject, colours, setting and layout. My code reads that plan alongside the original prompt and draws from a library of shapes. If the plan calls for a fox, the renderer already knows how to draw one. That makes the file small, but it also limits what the model can invent.

**Qwen can also write SVG directly.** Try [the bicycle](?prompt=10&llm=direct#compare). In *Direct SVG* mode the model chooses coordinates and shapes within rules I set. Switch back to *Scene plan* and look at the handlebars. The basket of flowers comes back. Part of what looks like better language understanding is a drawing routine I wrote for bicycles.

**SD-Turbo starts with pixels.** This diffusion model produces an ordinary image. I then have to describe it with shapes. Try [the lighthouse](?prompt=01#compare) and change the tracing method on the right. All three traces use the same 384 × 384 image. Any change you see comes from the conversion step.

- **Contours** follow the boundaries between regions of colour.
- **Primitives** approximate the image by layering simple shapes.
- **Refined trace** tries different palettes and levels of simplification, then adjusts the colours to better match the original pixels.

## A test you can do by eye

Try [three yellow triangles on a black background](?prompt=08#compare). Count the triangles before you look at the file sizes. Now switch Qwen to *Direct SVG*. The triangles move from a column to a row. I never specified the arrangement, so I’d accept either one.

The word *three* is different. My scoring model could pick the right caption out of twelve by recognising yellow triangles on a dark background, even if the drawing had the wrong count. For a prompt like this I’d check the count separately. For the fox, I’d check the pose.

## How I ran the comparison

I saved the twelve examples from one development run. I used the same Qwen checkpoint for both language-model settings. For each diffusion example I used four steps and seed 42, then ran all three tracers. The bars measure the size of the final SVG file. They say nothing about the time it took to draw it.

{% if site.drawing_api %}Try a subject I didn’t draw by hand. Under *Your prompt*, ask for a violin and look at the subject Qwen picks. The planner has to choose from a short list, so it may give you an entirely different object. SD-Turbo can draw a wider range of things, but the tracer may lose details like the strings.{% endif %}

I used these prompts while developing the drawing rules, so they show how the methods behave on familiar examples. The [experiment notes](https://github.com/Stanley-Chow/drawing-with-llm/blob/main/results/v2/README.md) explain the limits of the comparison. You can also check the [measurements for each drawing](https://github.com/Stanley-Chow/drawing-with-llm/blob/main/results/v2/benchmark.csv) or [run the project locally](https://github.com/Stanley-Chow/drawing-with-llm).
