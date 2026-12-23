---
layout: portfolio-page
portfolio_shell: true
lang: en
title: "Research"
permalink: /research/
description: "Stanley Chow’s research on model stability, sharpness-aware optimization, heat source reconstruction and mathematical modeling."
author_profile: false
detail_type: research-index
sections:
  - {id: current-research, label: Research at HKU}
  - {id: previous-research, label: Earlier work}
---

<section id="current-research" class="works">
  <h2>Research at HKU</h2>
  {% include research-cards.html items=site.data.research.current %}
</section>

<section id="previous-research" class="works">
  <h2>Earlier work</h2>
  {% include research-cards.html items=site.data.research.earlier %}
</section>
