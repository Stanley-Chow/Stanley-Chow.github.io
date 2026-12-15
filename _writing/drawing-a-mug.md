---
title: "A mug with a hole in the handle"
date: 2026-12-15 11:31:00 +0800
lang: en
kind: "Design sketch · Planned"
topic: "Software"
art: mug
project: drawing-with-llms
project_label: "Drawing with LLMs"
next_post: docuquest-search-test
summary: "My first test for a text-to-SVG idea will be a red mug. Can I change its color and still see the background through the handle?"
published: true
---

Here’s the prompt I want to start with.

> Draw a red mug with a round handle on the right. Leave the background transparent.

I picked a mug because the handle gives me an easy way to check the result. If I put the drawing on a striped background, I should see the stripes through the hole.

## A white patch can fool me

<figure class="blog-visual">
  <div class="mug-pair">
    {% for version in (1..2) %}
    <div>
      <svg viewBox="0 0 160 116" aria-hidden="true">
        <path d="M94 30H113A26 26 0 0 1 113 82H94Z" fill="{% if version == 1 %}white{% else %}none{% endif %}" stroke="#c44035" stroke-width="12"/>
        <path d="M24 16H104V78Q104 100 82 100H46Q24 100 24 78Z" fill="#dc5145"/>
        <path d="M31 25H97" stroke="#fc9c90" stroke-width="4" stroke-linecap="round"/>
      </svg>
      <span>{% if version == 1 %}White fill{% else %}Open handle{% endif %}</span>
    </div>
    {% endfor %}
  </div>
  <figcaption>These two sketches illustrate the test. The stripes show through the second handle. Neither is a model output.</figcaption>
</figure>

On a white page the two drawings would look almost identical. Once I move them onto another background, the first mug carries a little piece of the old page with it.

There’s a second check I’d like to try. Can I make the mug blue without hunting through dozens of tiny red shapes? A clean outline matters to me because I want to be able to edit the result afterwards.

## What I’d try first

I’d use a language model to turn the prompt into a short checklist. Does the mug have a red body? Is the handle on the right? Is the opening transparent?

Then I’d try generating a flat image, grouping similar colors and tracing their outlines into SVG paths. As I simplify the paths to bring down the file size, I’d keep checking the handle. If the hole disappears, I’ve simplified too far.

This is a plan for winter break. The first thing I want to save from that experiment is a pair of drawings of the same mug, one before simplification and one after.
