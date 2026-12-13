---
layout: portfolio-page
portfolio_shell: true
lang: en
title: Sharpness-aware optimization
permalink: /research/sharpness-aware-optimization/
description: "Stanley Chow’s HKU capstone studies how replacing one training example affects predictions under sharpness-aware minimization and gradient descent."
author_profile: false
eyebrow: HKU capstone · MATH3999 · In progress
intro: "If I replace one training example and train the model again, how much will its predictions change?"
back_url: /research/
back_label: All research
---

Imagine training a model to predict airfares. You replace one fare in the training data and start over. The average error across thousands of flights might barely change. But what happens to the price the model predicts for your flight home?

That’s the kind of change I measure in my capstone. I’m interested in whether the way we train a model can make its predictions more stable while keeping them accurate.

## What does sharpness have to do with it?

In the sketch below, the narrow valley on the left has the lowest training error. Move a little to either side and the error climbs quickly. In the wider valley on the right, the same small move barely changes the error.

<figure class="research-topic-figure">
  <a href="{{ '/images/research/sam-landscape-comparison.svg' | relative_url }}" aria-label="Open the full-size SGD and SAM diagram">
    <img src="{{ '/images/research/sam-landscape-comparison.svg' | relative_url }}" alt="Illustrative SGD and SAM solutions on an uneven loss curve: a sharp minimum versus a broad basin, with equal-size parameter neighborhoods." width="800" height="450">
  </a>
  <figcaption>The shaded bands show equal shifts in the model’s parameters. Select the sketch to enlarge it. Based on <a href="https://arxiv.org/abs/2010.01412">Foret et al. (2021)</a>.</figcaption>
</figure>

Sharpness-aware minimization (SAM) looks for a region where the loss stays low even if the model’s parameters shift a little. My question is whether that also helps when the change comes from the training data.

## How I test stability

I train two copies of a model on datasets that differ by one example. Then I give both copies the same new inputs and measure how far apart their predictions are. I start with linear regression, where I can study the effect mathematically, and run the same test on small neural networks.

How do I make the comparison fair? Ordinary gradient descent calculates a gradient once per step. The version of SAM I study, called unnormalized SAM, does it twice. I give both methods the same budget of gradient calculations and compare models with similar prediction errors.
