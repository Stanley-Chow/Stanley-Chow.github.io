---
layout: portfolio-page
portfolio_shell: true
lang: en
title: Early stopping and prediction stability
permalink: /research/sharpness-aware-optimization/
description: "Stanley Chow’s 2026 HKU capstone on early stopping and prediction stability compared gradient descent and unnormalized SAM in least squares."
author_profile: false
eyebrow: HKU capstone · MATH3999 · Completed in 2026
intro: "If I replace one observation and fit the model again, how much does its prediction change? I studied how the answer depends on when I stop training."
back_url: /research/
back_label: All research
header:
  image: research/sam-sensitivity.svg
---

<p class="project-status">Faculty of Science, The University of Hong Kong · Supervised by Prof. Lei, Yunwen</p>

In a least-squares experiment, I found two fits with the same prediction error. One was 6.3% less sensitive to replacing a training observation. It also took 102 gradient evaluations to reach that point, compared with 12 for the other fit.

The two methods were gradient descent (GD) and unnormalized sharpness-aware minimization (UNSAM). I wanted to understand where that difference came from and when it would disappear.

## Why stop early?

Starting from zero and using sufficiently small steps, both methods converge to the same least-squares fit. Along the way, they learn different parts of the signal at different speeds. Stopping early lets me compare how much noise each method has picked up by the time it reaches an accuracy target.

For the least-squares loss <var>L</var>, the gradient <var>g</var> = ∇<var>L</var>(<var>w</var>) is an affine function of the weights <var>w</var>. Its derivative, the Hessian <var>H</var>, is constant. GD takes a step using the gradient at the current weights. UNSAM first moves uphill by <var>ρg</var>, evaluates a second gradient there, and uses it to update the original weights.

<div class="sam-equation tex2jax_ignore">
  <math display="block" aria-label="The gradient at w plus rho g equals the identity plus rho H, multiplied by g, where g is the gradient at w.">
    <mo>∇</mo><mi>L</mi><mo>(</mo><mi>w</mi><mo>+</mo><mi>ρ</mi><mi>g</mi><mo>)</mo><mo>=</mo>
    <mo>(</mo><mi>I</mi><mo>+</mo><mi>ρ</mi><mi>H</mi><mo>)</mo><mi>g</mi>
  </math>
</div>

In a direction where <var>H</var> has eigenvalue <var>λ</var>, the second gradient multiplies that component by 1 + <var>ρλ</var>. Raising the learning rate in GD would multiply every component by the same amount. UNSAM gives a larger multiplier to directions with greater curvature.

## How I measured stability

I trained a predictor <var>f</var> on <var>n</var> observations, replaced one observation with an independent draw and trained <var>f</var>′ with the same settings. I evaluated both at the same fresh input <var>X</var>. My sensitivity measure averages over the training sample, replacement and test input.

<div class="sam-equation tex2jax_ignore">
  <math display="block" aria-label="S equals n over four times the expected squared difference between the predictions of the original and refitted models">
    <mi>S</mi><mo>=</mo><mfrac><mi>n</mi><mn>4</mn></mfrac>
    <mi mathvariant="double-struck">E</mi><mo>[</mo><msup><mrow><mo>(</mo><mi>f</mi><mo>(</mo><mi>X</mi><mo>)</mo><mo>−</mo><msup><mi>f</mi><mo>′</mo></msup><mo>(</mo><mi>X</mi><mo>)</mo><mo>)</mo></mrow><mn>2</mn></msup><mo>]</mo>
  </math>
</div>

A model that always predicts zero scores perfectly on stability. To make the comparison useful, I required both methods to meet the same limit on expected excess risk, the extra half-squared prediction loss above the true regression function. I tuned the learning rate and stopping time separately for each method, with a ceiling of 800 gradient evaluations per fit.

## What I found

I used 1,024 observations and eight features. In the example below, two directions have population curvature 1.2 and the other six have curvature 0.4. I kept total signal energy and noise fixed, then varied how much signal lay in the two steeper directions.

At a 50–50 split between the groups, GD was slightly more stable. By the time the two steeper directions carried 97% of the signal, UNSAM had the advantage.

<figure class="research-topic-figure sam-sensitivity">
  <a href="{{ '/images/research/sam-sensitivity.svg' | relative_url }}" aria-label="Open the full-size sensitivity plot">
    <img src="{{ '/images/research/sam-sensitivity.svg' | relative_url }}" alt="As the two steeper directions carry more of the signal, the reduction in sensitivity rises from nearly zero at 93% of the signal to 6.3% at 97%, then levels off near 8%." width="800" height="450">
  </a>
  <figcaption>The plot zooms in on the range from 90% to 100% of the signal. Each point compares the best settings I found at the same error target. Above zero, unnormalized SAM is less sensitive. Below zero, gradient descent is.</figcaption>
</figure>

<figure class="sam-results">
  <table>
    <caption>When the two steeper directions carry 97% of the signal</caption>
    <thead><tr><th scope="col">Measure</th><th scope="col">GD</th><th scope="col">UNSAM</th></tr></thead>
    <tbody>
      <tr><th scope="row">Squared bias contribution</th><td>0.001380</td><td>0.001467</td></tr>
      <tr><th scope="row">Variance contribution</th><td>0.001370</td><td>0.001283</td></tr>
      <tr><th scope="row">Excess risk</th><td>0.002750</td><td>0.002750</td></tr>
      <tr><th scope="row">Sensitivity <var>S</var></th><td>0.001375</td><td>0.001289</td></tr>
      <tr><th scope="row">Updates</th><td>12</td><td>51</td></tr>
      <tr><th scope="row">Gradient evaluations</th><td>12</td><td>102</td></tr>
    </tbody>
  </table>
  <figcaption>Both fits reached the excess risk cap of 0.00275. Each UNSAM update uses two gradients. I used ρ = 0.5 and calculated the percentage change before rounding.</figcaption>
</figure>

UNSAM recovered more of the signal in the steeper directions and less in the other six. That left a little more bias, but it also kept the model from fitting as much noise. The drop in variance offset the increase in squared bias. The two fits ended up with the same excess risk.

The factor <var>n</var>/4 puts sensitivity on the same scale as the variance contribution under half-squared loss. The two rows differ slightly because replacing one observation also picks up interactions between training examples. For these fits, sensitivity tracked variance closely.

## Where the advantage disappeared

I tested 141 signal allocations and 51 curvature ratios. Keeping the signal share at 97% and raising the curvature ratio from 3 to 6 reversed the result. Both methods already recovered nearly all of the signal in the steeper directions. To meet the error target, both still had to fit enough of the weaker group. That left little room for UNSAM to reduce the noise it learned there.

In a separate experiment with a shallow neural network, I set the excess risk cap to 0.003304. My first search gave UNSAM a 4.56% reduction in sensitivity. After I refined the learning rates and stopping times for both methods, the estimated gain fell to 0.24%, with a 95% bootstrap interval from −0.53% to 1.07% across 8,192 fresh replacement pairs. At that error target the comparison was inconclusive.

## What does sharpness look like?

The sketch below illustrates the idea behind [sharpness-aware minimization](https://arxiv.org/abs/2010.01412). A small displacement in a narrow valley raises the loss more than the same displacement in a broad valley. In my least-squares example there is just one quadratic surface. The effect comes from how quickly the model learns along each direction on that surface.

<figure class="research-topic-figure">
  <a href="{{ '/images/research/sam-landscape-comparison.svg' | relative_url }}" aria-label="Open the full-size SGD and SAM diagram">
    <img src="{{ '/images/research/sam-landscape-comparison.svg' | relative_url }}" alt="Illustrative SGD and SAM solutions on an uneven loss curve: a sharp minimum versus a broad basin, with equal-size parameter neighborhoods." width="800" height="450">
  </a>
  <figcaption>Conceptual illustration of the fixed-radius neighbourhoods in Foret et al. (2021). In the unnormalized variant I studied, the displacement shrinks as the gradient gets smaller.</figcaption>
</figure>
