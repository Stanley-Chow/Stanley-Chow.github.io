---
layout: portfolio-page
portfolio_shell: true
lang: en
title: Early stopping and prediction stability
permalink: /research/sharpness-aware-optimization/
description: "Stanley Chow’s 2026 HKU capstone on early stopping and prediction stability compared gradient descent and unnormalized SAM in least squares."
author_profile: false
eyebrow: HKU capstone · MATH3999 · Completed in 2026
intro: "Two methods can reach the same solution. If I stop them early, which one is less sensitive to a change in the training data?"
back_url: /research/
back_label: All research
---

<p class="project-status">HKU Mathematics Capstone · Faculty of Science, The University of Hong Kong · 2026<br>Supervisor: Prof. Lei Yunwen</p>

Suppose I fit a line to a cloud of points. I replace one point with a new one and fit the line again. At a fixed input, how much does my prediction change?

In my capstone, I explored this question for least squares. I compared gradient descent with a version of sharpness-aware minimization called unnormalized SAM.

## Why stop early?

With both methods starting at zero and taking small enough steps, they eventually give me the same fit. What interests me is how they get there. A model can learn most of the pattern in the data before it starts fitting much of the noise.

Gradient descent uses the slope where it stands. Unnormalized SAM first looks a little way uphill. The steeper the slope, the farther it looks. It then uses the slope it finds there to take a step downhill from the original point.

In least squares, this gives more weight to directions where the loss has greater curvature. If those directions carry most of the signal, can I learn it before fitting too much noise?

## What I found

I set up a regression problem with 1,024 observations and eight features. The loss had three times as much curvature along two feature directions as it did along the other six. I varied how much of the signal those two directions carried.

I measured how much a prediction changed when I replaced one training example. When the two steeper directions carried 97% of the signal, the average squared change was 6.3% smaller with unnormalized SAM than with gradient descent. Both met the same prediction error target. When the two groups shared the signal equally, the difference was less than half a percent.

<figure class="research-topic-figure sam-sensitivity">
  <a href="{{ '/images/research/sam-sensitivity.svg' | relative_url }}" aria-label="Open the full-size sensitivity plot">
    <img src="{{ '/images/research/sam-sensitivity.svg' | relative_url }}" alt="As the two steeper directions carry more of the signal, the reduction in sensitivity rises from nearly zero at 93% of the signal to 6.3% at 97%, then levels off near 8%." width="800" height="450">
  </a>
  <figcaption>The plot zooms in on the range from 90% to 100% of the signal. Each point compares the best settings I found at the same error target. Above zero, unnormalized SAM is less sensitive. Below zero, gradient descent is.</figcaption>
</figure>

I tuned the step size and stopping time separately for each method, allowing up to 800 gradient calculations each. At the 97% setting, gradient descent used 12 calculations and unnormalized SAM used 102.

## How I measured stability

I fitted a model <var>f</var>, replaced one observation with an independent draw, then fitted a second model <var>g</var> using the same settings. I compared their predictions at the same new input <var>X</var>. The expectation below averages the squared difference over the training data, the replacement and the new input.

<div class="sam-equation tex2jax_ignore">
  <math xmlns="http://www.w3.org/1998/Math/MathML" display="block" aria-label="S equals n over four times the expected value of the squared difference between f of X and g of X">
    <mi>S</mi><mo>=</mo><mfrac><mi>n</mi><mn>4</mn></mfrac>
    <mi mathvariant="double-struck">E</mi><mo>[</mo><mo>(</mo><mi>f</mi><mo>(</mo><mi>X</mi><mo>)</mo><mo>−</mo><mi>g</mi><mo>(</mo><mi>X</mi><mo>)</mo><msup><mo>)</mo><mn>2</mn></msup><mo>]</mo>
  </math>
</div>

Here <var>n</var> is the number of training examples. A smaller <var>S</var> means a more stable prediction. I used the factor <var>n</var>/4 to compare sensitivity with the contribution of prediction variance to the error under half-squared loss.

## What does sharpness look like?

Sharpness describes how fast the loss rises when I move the model’s parameters. In the sketch, a small step out of the narrow valley on the left costs much more than the same step in the broad valley on the right.

<figure class="research-topic-figure">
  <a href="{{ '/images/research/sam-landscape-comparison.svg' | relative_url }}" aria-label="Open the full-size SGD and SAM diagram">
    <img src="{{ '/images/research/sam-landscape-comparison.svg' | relative_url }}" alt="Illustrative SGD and SAM solutions on an uneven loss curve: a sharp minimum versus a broad basin, with equal-size parameter neighborhoods." width="800" height="450">
  </a>
  <figcaption>This sketch illustrates the intuition behind <a href="https://arxiv.org/abs/2010.01412">SAM (Foret et al., 2021)</a>. In the least-squares experiment above, both methods approach the same minimum.</figcaption>
</figure>
