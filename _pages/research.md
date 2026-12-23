---
layout: portfolio-page
portfolio_shell: true
lang: en
title: "Research"
permalink: /research/
description: "Stanley Chow’s research on model stability, sharpness-aware optimization, heat source reconstruction and mathematical modeling."
author_profile: false
eyebrow: Selected work
intro: "How much does a prediction change if we replace one training example? Can we recover the shape of a heat source after the heat has spread? These questions guided my research at HKU."
detail_type: research-index
sections:
  - {id: current-research, label: Research at HKU}
  - {id: previous-research, label: Earlier work}
---

## Research at HKU
{: #current-research }

{% include research-cards.html items=site.data.research.current %}

## Previous research
{: #previous-research }

{% include research-cards.html items=site.data.research.earlier %}
