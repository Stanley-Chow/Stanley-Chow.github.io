---
title: "Heat Source Reconstruction: Can You Still See the A?"
date: 2026-10-01
lang: en
kind: "HKU SRF · Research brief"
summary: "Heat blurs the outline of its source. In my HKU summer research, I tested how much of that outline a smaller model could recover from one noisy image."
topic: "Applied maths"
feature_order: 3
preview: heat
brief: true
project: parabolic-inverse-source-reconstruction
project_label: "Heat source reconstruction"
next_post: numerical-zoo
published: true
jumps:
  - [inverse, Inverse problem]
  - [geometry, Measuring shape]
  - [demo-results, Demo results]
---

Watch the gap between the two legs of the A. In one reconstruction they stay apart. In another they join up, turning the letter into something closer to a ring. Both models saw exactly the same temperature readings.

{% include heat-film.html %}

The letter gave me a simple way to test a question that comes up when looking for a hidden heat source. Imagine trying to locate a hot patch inside a device from a temperature map taken a little later. Heat has spread by then. Two hot spots close together can look like one. If you’re deciding where to look for a fault, the gap between them matters.

## Working backwards
{: #inverse }

In the forward problem I choose a source, <var>f</var>, and calculate how the temperature, <var>u</var>, changes. Here is the heat equation in a simple form, with diffusivity <var>κ</var>.

<div class="heat-math">
  <math display="block" aria-label="The time derivative of temperature minus diffusivity times the Laplacian of temperature equals the source"><msub><mo>∂</mo><mi>t</mi></msub><mi>u</mi><mo>−</mo><mi>κ</mi><mi>Δ</mi><mi>u</mi><mo>=</mo><mi>f</mi></math>
</div>

In the inverse problem I get one noisy temperature map at the end of the experiment. Call it <var>y</var>. If <var>S</var><sub>T</sub> takes a proposed source to its final temperature map, I can score each proposal with two terms.

<div class="heat-math">
  <math display="block" aria-label="J of f equals the squared norm of S sub T of f minus y, plus lambda times the squared norm of f"><mi>J</mi><mo>(</mo><mi>f</mi><mo>)</mo><mo>=</mo><msup><mrow><mo>‖</mo><msub><mi>S</mi><mi>T</mi></msub><mi>f</mi><mo>−</mo><mi>y</mi><mo>‖</mo></mrow><mn>2</mn></msup><mo>+</mo><mi>λ</mi><msup><mrow><mo>‖</mo><mi>f</mi><mo>‖</mo></mrow><mn>2</mn></msup></math>
</div>

The first term measures how far the simulated temperatures are from the readings. On its own it rewards fitting even the noise. The second discourages large source values. Turning up <var>λ</var> increases that penalty. I look for the source with the lowest combined score.

## Why two good fits can disagree

Think of the source as a sum of spatial patterns, from broad patches to tightly spaced ripples. Each pattern has an eigenvalue <var>μ</var> of the diffusion operator <var>L</var> = −<var>κ</var>Δ. Suppose the source stays fixed in time, the plate starts at zero and its boundary stays at zero. The final temperature map contains each pattern multiplied by

<div class="heat-math">
  <math display="block" aria-label="s sub T of mu equals one minus e to the negative T mu divided by mu"><msub><mi>s</mi><mi>T</mi></msub><mo>(</mo><mi>μ</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mn>1</mn><mo>−</mo><msup><mi>e</mi><mrow><mo>−</mo><mi>T</mi><mi>μ</mi></mrow></msup></mrow><mi>μ</mi></mfrac></math>
</div>

The finer the pattern, the larger its eigenvalue. When <var>Tμ</var> is large, the multiplier is roughly 1/<var>μ</var>. To undo the heat flow I’d have to multiply a tiny measurement by roughly <var>μ</var>. Any noise in that measurement gets the same treatment.

For a single pattern, minimising the two-term score above changes the multiplier I apply to the data from 1/<var>s</var> to <var>s</var>/(<var>s</var>² + <var>λ</var>), where <var>s</var> is the forward multiplier. With <var>λ</var> = 10<sup>−6</sup> and <var>s</var> = 10<sup>−4</sup>, direct inversion multiplies the reading by 10,000. The regularised fit multiplies it by about 99. The price of suppressing that noise is losing much of the detail along an edge.

## What the outline can tell us
{: #geometry }

I wanted to know whether I could still locate that edge. In a separate experiment on the [public poster, figure 2](/files/research/srf/Stanley_Chow_SRF_A11_Poster.pdf), I took a sharply drawn A, kept 72 spatial modes and used exact data. This isolates the effect of dropping fine patterns.

I chose a length scale <var>ℓ</var> = 0.04 and smoothed both the true and reconstructed sources at that scale. In symbols the smoothing operator is <var>H</var><sub>ℓ</sub> = exp(−<var>ℓ</var>²<var>L</var>), where <var>L</var> is the positive diffusion operator. A missing mode with eigenvalue <var>μ</var> now carries weight exp(−<var>ℓ</var>²<var>μ</var>). That weight falls very quickly as the patterns get finer.

The relative error in the original field was 41.7%. Comparing the two smoothed fields brought it down to 4.0%. Neither figure tells me how far the outline moved. A large error near the letter’s crossbar could close the opening yet barely affect an average over the whole square.

I drew the outline where each smoothed field crossed 0.5. Imagine walking across that boundary. If the field rises steeply, a little vertical error shifts the crossing a short distance. A shallow slope lets the same error move it much farther.

<figure class="news-figure">
  <h3>How far could the crossing move?</h3>
  <p>Exact-data illustration, 192 × 192 grid · distances in domain units</p>
  <table aria-label="Boundary displacement diagnostic from figure 2 of the poster">
    <tbody>
      <tr><th>Largest sampled field discrepancy, ε</th><td>0.051</td></tr>
      <tr><th>Estimated minimum crossing slope, m</th><td>3.09</td></tr>
      <tr><th>Displacement scale, ε / m</th><td>≈ 0.0165</td></tr>
      <tr><th>Largest sampled boundary gap</th><td>≈ 0.0082</td></tr>
    </tbody>
  </table>
  <figcaption>The ratio uses the rounded values above. The poster gives 0.0166 using the underlying values. These are numerical checks on a grid. A rigorous bound also needs a well-separated boundary and a slope bounded away from zero in a neighbourhood of the crossing.</figcaption>
</figure>

## Back to the noisy A
{: #demo-results }

The video uses a different experiment. Instead of keeping the first 72 spatial modes, I asked how much I could save by learning the patterns from examples.


The full model could adjust 961 values. To speed up repeated calculations, I used proper orthogonal decomposition (POD) to extract a small set of patterns from examples. One set came from letters, the other from circles. The smaller models could mix those patterns in different proportions.

<figure class="blog-visual heat-brief">
  <div class="heat-cards">
    {% for model in site.data.heat_brief %}
    <div>
      <strong>{{ model.name }}</strong>
      <div class="heat-pair"><i class="heat-tile heat-tile--{{ model.id }}" aria-hidden="true"></i><i class="heat-tile outline-tile heat-tile--{{ model.id }}" aria-hidden="true"></i></div>
      <span>{{ model.size }} coefficients</span>
      <b>{{ model.overlap }} overlap</b>
      <span>{{ model.time }} to solve</span>
    </div>
    {% endfor %}
  </div>
  <figcaption>Each pair shows the recovered source and its outline against the true boundary (dashed). I smoothed both shapes at the same scale and divided their shared area by the area covered by either one.</figcaption>
</figure>

For the letter model, the raw relative error was 41.2%. At the demo’s chosen scale of 0.08/π, the smoothed relative error was 25.3%. The 84.3% overlap answers a different question. Once I’ve drawn both outlines, how much territory do they have in common? There’s no reason the overlap and the field error should add up to 100%.

The full model gave the closest outline. The letter model took 48 milliseconds and kept the opening and both legs. The circle model had just one fewer coefficient, yet it closed the gap. Which shapes the model had seen mattered more here than the small difference in size.

The A was among the training examples. This run shows what the smaller model could recover when it had seen the shape before. The times are medians of five iterative solves per model using one noise sample, excluding training. For this linear problem I could also factor the system once and reuse that work. The full [cached direct solve](/research/parabolic-inverse-source/#heat-source-demo) then took 10.60 ms, faster than even the letter model’s iterative solve. That changes what I’d compare if I needed to answer many queries on the same grid.

My supervisor for HKU’s Summer Research Fellowship was Prof. Zhang, Zhiwen. We’re writing the manuscript and aim to have it ready by May 2027.

[View the research poster](/files/research/srf/Stanley_Chow_SRF_A11_Poster.pdf) · [Download the measurements (CSV)](/assets/media/srf-heat-demo/metrics.csv)
