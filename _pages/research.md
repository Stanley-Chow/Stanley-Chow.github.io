---
layout: portfolio-page
portfolio_shell: true
lang: en
title: "Research"
permalink: /research/
description: "Stanley Chow’s research on model stability, sharpness-aware optimization, heat source reconstruction and mathematical modeling."
author_profile: false
eyebrow: Questions I'm working on
intro: "How much can one training example change a prediction? Can we recover the shape of a heat source after the heat has spread? These are the two questions I’m working on at HKU."
detail_type: research-index
sections:
  - {id: current-research, label: Current work}
  - {id: previous-research, label: Earlier work}
---

## Current research

{% include research-cards.html items=site.data.research.current %}

## Previous research
{: #previous-research }

{% include research-cards.html items=site.data.research.earlier %}
