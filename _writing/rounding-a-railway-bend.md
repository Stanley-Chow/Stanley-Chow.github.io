---
title: "How much room does a bend need?"
date: 2026-12-15 11:34:00 +0800
lang: en
kind: "Research notes"
topic: "Applied maths"
art: rail
project: urban-rail-network-optimization
project_label: "Urban rail optimization"
next_post: finding-a-shape-after-heat-has-spread
summary: "Bends at opposite ends of a straight can each fit on their own. Put them together and you can run out of track."
published: true
---

Draw three stations on a piece of paper. Put one directly above the second and the third off to its right. Connect them with two straight lines.

Now try to get a train around that corner.

A pencil can turn on the spot. A train needs room to turn, and some of that room comes out of the straight sections on either side. This was the part of my 2023 rail project I found easiest to explain with a drawing.

## A corner uses up two straights

Take a simpler example with two right-angle bends. I’ll round each one with a quarter circle. For this sketch, the two corners are 100 metres apart.

<figure class="blog-visual">
  <svg class="rail-sketch" viewBox="0 0 360 198" role="img" aria-label="Two right-angle bends 100 metres apart. The two curves use 30 metres each, leaving 40 metres of straight track between them.">
    <path d="M48 156V66H312V156" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="M48 156V145.2A79.2 79.2 0 0 1 127.2 66M232.8 66A79.2 79.2 0 0 1 312 145.2V156" fill="none" stroke="var(--home-accent)" stroke-linecap="round" stroke-width="5"/>
    <path d="M127.2 66H232.8" fill="none" stroke="currentColor" stroke-width="5"/>
    <path d="M48 45H312M48 40V50M312 40V50M127.2 56V79M232.8 56V79" fill="none" stroke="currentColor" stroke-width="1"/>
    <g text-anchor="middle" fill="currentColor" font-size="13"><text x="180" y="32">100 m between corners</text><text x="180" y="93">40 m left</text><text x="96" y="135">30 m</text><text x="264" y="135">30 m</text></g>
  </svg>
  <figcaption>A toy example with a 30 m radius at each end. The dashed line is the original route. The dimensions are for the sketch only.</figcaption>
</figure>

A quarter circle of radius 30 metres starts turning 30 metres before the corner and finishes 30 metres beyond it. On the middle section that leaves 100 − 30 − 30 = 40 metres of straight track.

Make both radii 50 metres and the two curves meet. At 60 metres the curves would need an extra 20 metres between them. Assuming the approach tracks extend beyond the sketch, either bend alone would fit on that 100-metre section.

## From a sketch to a route

In the project, I used geometry to work through simple layouts by hand. Once I had several intersections, moving one could change which bends would fit elsewhere. I used particle swarm optimization to search across candidate routes, checking the geometric constraints and comparing construction costs.

I like the 100-metre example because it tells me exactly where to look when a route seems perfectly reasonable on a map. I’d measure the short stretch between the turns.

I’ve put the [research overview and a Hong Kong network map](/research/urban-rail-optimization/) together on the research page.
