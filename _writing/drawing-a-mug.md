---
title: "Text to SVG: Testing Transparency and Editability"
date: 2026-12-15 11:31:00 +0800
lang: en
kind: "Design sketch · Planned"
topic: "Software"
status: Planned
project: drawing-with-llms
project_label: "Drawing with LLMs"
next_post: docuquest-search-test
summary: "For my first text-to-SVG test, I want to change the color of a mug and see stripes through the handle."
published: false
---

If I ask for a red mug and later decide it should be blue, I want to change one part of the SVG and be done. A drawing can look right on screen and still be surprisingly hard to edit. I’d start with this prompt because it lets me test both appearance and structure.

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

I’d keep three files from the same run: the raster image, the SVG immediately after tracing, and the SVG after simplification. If the handle is already filled in on the raster, I need to investigate the generation or background mask. If the raster has a hole but the first SVG loses it, I need to look at the contour hierarchy or fill rule. If it only disappears in the final file, the simplification step is where I’d start. I don’t want to tweak a prompt to fix a vectorization problem.

## Acceptance checks for the first run

1. Render against light, dark and striped backgrounds. The same handle opening should stay transparent in all three.
2. Recolor the mug by changing a named fill or a small set of grouped paths. Leave the background and opening unchanged.
3. Record path count and byte size before and after simplification, and inspect whether the outer silhouette and internal hole survived. Use the unsimplified trace as a baseline.
4. Save the prompt, raster input, SVG pair and a description of any cleanup done by hand. A single attractive render doesn't show which stage produced the result.

This is a design note. The sketches above illustrate the tests, and no model result is reported here.
