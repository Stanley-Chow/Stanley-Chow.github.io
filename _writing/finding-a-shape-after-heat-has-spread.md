---
title: "Heat Source Reconstruction: Recovering the Letter A"
date: 2026-10-01
lang: en
kind: "HKU SRF · Research brief"
summary: "A model with 14 coefficients recovered the outline of a hidden heat source in 48 ms, with 84.3% shape overlap."
topic: "Applied maths"
feature_order: 3
preview: heat
brief: true
project: parabolic-inverse-source-reconstruction
project_label: "Heat source reconstruction"
next_post: numerical-zoo
published: true
---

I reconstructed the letter A from one noisy temperature field. The full model adjusted 961 coefficients. I used proper orthogonal decomposition (POD) to build two smaller models from examples of letters or circles.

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
  <figcaption>Each pair shows the recovered source (left) and its outline against the true shape (right, dashed). Overlap is the intersection area divided by the union area after smoothing both shapes at the same scale.</figcaption>
</figure>

The letter model kept the opening in the A and traced both legs. The circle model had nearly as many coefficients, yet it joined the legs and recovered a ring.

<p class="brief-note">One noise sample. The letter set included A. Times are medians of five iterative solves with the same stopping rule, excluding training. The <a href="/research/parabolic-inverse-source/#heat-source-demo">full benchmark</a> also reports faster direct solves.</p>

[Watch the reconstruction](/research/parabolic-inverse-source/#heat-source-demo) · [SRF poster (PDF)](/files/research/srf/Stanley_Chow_SRF_A11_Poster.pdf) · [Measurements (CSV)](/assets/media/srf-heat-demo/metrics.csv)
