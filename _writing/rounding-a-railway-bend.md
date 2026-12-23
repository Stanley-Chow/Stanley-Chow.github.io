---
title: "Urban Rail Optimization: Feasibility of Adjacent Curves"
date: 2026-12-15 11:34:00 +0800
lang: en
kind: "Research notes"
topic: "Applied maths"
project: urban-rail-network-optimization
project_label: "Urban rail optimization"
next_post: finding-a-shape-after-heat-has-spread
summary: "Two curves can each fit on their own and still run out of room when you put them together."
published: false
---

The most revealing part of this route is the bit that looks easiest to draw: the straight line between two bends. Each bend borrows length from that same line. If I check the bends one at a time, both can pass even though there isn't enough room to build them together.

I use two right-angle bends below to show exactly where the overlap appears. The numbers are for the geometry example, not a recommendation for a real alignment.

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

## Turn the drawing into a feasibility check

For an ideal circular fillet with radius R and a heading change θ, the tangent point is R × tan(θ/2) away from the corner along each adjoining straight. If two corners share a segment of length L, subtract their two tangent distances from L. A negative remainder means those idealized bends overlap. A real design can require an additional minimum straight length and transition curves; this check models neither.

| Radii at the two right-angle bends | Shared straight left | Result in this sketch |
| :--- | ---: | :--- |
| 30 m and 30 m | 40 m | Both fit |
| 50 m and 50 m | 0 m | Tangent points meet |
| 60 m and 60 m | −20 m | Infeasible |
{: .study-table }

That gives the optimizer something concrete to check before it compares costs. It also makes a good test case: a route evaluator that accepts the last row is checking corners in isolation.

## From a sketch to a route

In the project, I used geometry to work through simple layouts by hand. Once I had several intersections, moving one could change which bends would fit elsewhere. I used particle swarm optimization to search across candidate routes, checking the geometric constraints and comparing construction costs.

Before comparing costs, I’d want the route evaluator to tell me which segment fails and by how much. A route that misses the requirement by 20 metres gives me something to investigate: which tangent points are using that space, and does changing a corner merely move the problem to the next segment?

I’ve put the [research overview and a Hong Kong network map](/research/urban-rail-optimization/) together on the research page.
