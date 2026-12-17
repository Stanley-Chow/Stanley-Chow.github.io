---
title: "Heat Source Reconstruction: When the Outline Is More Reliable Than the Pixel Values"
date: 2026-10-01
lang: en
kind: "Case study"
summary: "A letter-A reconstruction shows why I measure boundary recovery and source-amplitude error separately in a heat inverse problem."
topic: "Applied maths"
feature_order: 3
project: parabolic-inverse-source-reconstruction
project_label: "Heat source reconstruction"
next_post: rounding-a-railway-bend
published: true
---

Look at the gap inside the A in the demo. If the solver fills that gap, it has changed the shape, even if the recovered temperature still looks plausible. It can also leave the gap intact and get the source intensity wrong. I wanted a way to tell those two errors apart without relying on how convincing the picture looked.

## What the temperature can tell me

In the forward problem, I start with a source and calculate how its heat spreads. In the inverse problem, I observe temperature at the final time and work backward. The heat equation smooths the signal, so the observation is much less sensitive to some fine source variations than to the broad location of the source. Inverting those weak components can also amplify noise.

I use regularization to control that sensitivity, and proper orthogonal decomposition (POD) to reduce the cost of solving the inverse problem. POD builds a compact basis from example solutions. That reduces the solve dimension, but the examples influence which patterns the smaller solver can express. It doesn't follow that a basis trained on circles is useless for another shape, or that it can express every detail of that shape.

## Follow the reconstruction through the solver

Write the experiment conceptually as y = S_T f + noise: f is the heat source and S_T maps it to the observed final temperature. For each candidate source, the inverse solver computes the temperature it would produce and compares that prediction with y. Regularization discourages changes in the source that barely improve the fit to y. The full and reduced solves use different representations of the candidate source; both still have to explain the same observation.

A useful diagnostic is to compare the three outputs in sequence: the reconstructed source, its forward-projected observation and its thresholded shape. They answer different questions, so I would not select a solver from a picture of any one of them.

## One letter, three reconstructions

I compared the same letter-A observation with a full numerical model, a POD model trained on letter examples, and a POD model trained on circles. In the selected demo the full model had roughly 92% shape overlap, the letter-trained reduced model 84%, and the circle-trained one 55%. The circle basis captured some of the structure without receiving letter examples, but it lost much more of the shape than the letter basis did. This is one test shape and one selected noise realization; it is not an average speed or accuracy claim.

<figure class="blog-visual">
  <a href="/research/parabolic-inverse-source/#heat-source-demo"><img src="/assets/media/srf-heat-demo/thumbnail.jpg" alt="Letter-A source, final temperature observation, and the full and reduced reconstructions" width="1920" height="1080" loading="lazy" decoding="async"></a>
  <figcaption>The same observation goes into each solver. Compare the outlines as well as the recovered intensities.</figcaption>
</figure>

| Representation | Shape overlap | Measured iterative solve |
| :--- | ---: | ---: |
| Full numerical model | about 92% | 5.56 s |
| Letter-trained POD | about 84% | 48 ms |
| Circle-trained POD | about 55% | 56 ms |
{: .study-table }

These are paired readings from the demo, excluding basis construction. A faster iterative solve is useful if the basis is already trained, but the table is not a comparison of end-to-end training and inference cost.

## What I measure now

I separate three questions. How wrong is the reconstructed source field? How different are the two fields after applying the smoothing operation? And how far did the thresholded boundary move? A source error and a contour error measure different things. Even a good match in the smoothed fields does not, by itself, certify a good contour.

Here’s the one-dimensional picture I use to think about it. Take a short line across the boundary and suppose the field rises by 0.2 units per millimetre along that line. A field error of 0.02 would move the threshold crossing about 0.1 mm if the slope stays roughly constant. On a gentler crossing of 0.02 units per millimetre, the same error could move it about 1 mm. These are illustrative numbers, not measurements from the A. The slope argument is local: it doesn’t tell me whether a whole closed contour survives, especially near corners, near the tips of the letter, or in a thin gap.

For another source, I would inspect several noise realizations and thresholds, report both field and contour errors, and keep solver timing separate from the geometry result. The [research overview and demo](/research/parabolic-inverse-source/#heat-source-demo) show the original comparison.
