---
layout: portfolio-page
portfolio_shell: true
lang: en
title: "Projects"
permalink: /projects/
redirect_from:
  - /blog/three-questions/
  - /blog/a-game-tick/
  - /blog/docuquest-search-test/
  - /blog/drawing-a-mug/
description: "Selected recommendation, machine-learning, information-retrieval, software-engineering, and applied-mathematics projects by Stanley Chow."
author_profile: false
eyebrow: Things I've built
intro: "I build systems that recommend products, search documents and make sense of data. Here’s how I tested them."
detail_type: projects
sections:
  - {id: recommendation--machine-learning, label: Recommendation & ML}
  - {id: information-retrieval--software-systems, label: Search & software}
  - {id: research--mathematical-computing, label: Mathematical computing}
  - {id: ongoing-projects, label: Ongoing projects}
---

## Recommendation & Machine Learning

<div class="portfolio-projects-grid" markdown="1">

<article class="project-entry project-entry--featured" id="hm-two-stage-personalized-recommendation-system" markdown="1">
### H&M personalized recommendations

<p class="home-eyebrow">Individual project · Python, PyTorch, LightGBM</p>

An offline recommender that narrows nine retrieval channels to 500 candidates per customer and ranks 12 items. The case study traces why the first ranker favored the tail of the candidate list and how I changed the training examples to match the lists it would score.

<div class="project-evidence" aria-label="Recommendation system results"><div><strong>0.034479</strong><span>MAP@12 on a later, untouched week</span></div><div><strong>1.37 million</strong><span>customers in the prediction run</span></div></div>

I chose settings using rolling development data, then ran the frozen model once on a later week. For the final Kaggle submission, I scored 138 customer shards and saved only the top picks instead of materializing every candidate at once.

[Read the project write-up](/blog/hm-recommendation-system-writeup/) [View repository](https://github.com/Stanley-Chow/hm-2stage-recommender)
{: .project-link }
</article>

<article class="project-entry" id="behavioral-personality-analytics" markdown="1">
### Behavioral personality analytics
{: #behavioral-personality-analytics-title }

<p class="home-eyebrow">Individual project · Python, scikit-learn</p>

I evaluated all 127 nonempty feature subsets across three model families on generated data. A three-feature model came within 0.00006 validation ROC-AUC of the best four-feature model and scored 0.9651 on the separate holdout. The experiment is about feature selection, not measuring real personality.

[View repository](https://github.com/Stanley-Chow/behavioral-personality-analytics)
{: .project-link }
</article>

<article class="project-entry" id="flight-price-prediction" markdown="1">
### Flight prices and pricing patterns

<p class="home-eyebrow">Team project · Python, XGBoost</p>

Our team studied 300,153 domestic flight listings in India. I wrote the first two experiments and used partial dependence to compare fares as departure approached, keeping the mix of flights fixed within each group.

The model estimated a last-minute premium of about 157% for Economy and 23% for Business, comparing the final three days before departure with booking 20–30 days ahead.

[Read the analysis](/blog/last-minute-fares/) [View repository](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis)
{: .project-link }
</article>

</div>

## Search & software
{: #information-retrieval--software-systems }

<div class="portfolio-projects-grid" markdown="1">

<article class="project-entry" id="docuquest-agent" markdown="1">
### DocuQuest Agent
{: #docuquest-agent-title }

<p class="home-eyebrow">Individual project · C++17, CMake</p>

A C++ retrieval engine behind a document question-answering tool. I use an inverted index to intersect terms within a search group and combine the matching documents across groups. I test the full path from the index to the answer prompt offline, using a stand-in for the language model.

[View repository](https://github.com/Stanley-Chow/docuquest-agent)
{: .project-link }
</article>

<article class="project-entry" id="lemmings-game-engine" markdown="1">
### Lemmings game engine
{: #lemmings-game-engine-title }

<p class="home-eyebrow">Course project · C++17</p>

I implemented the actor and world logic for a tick-based 2D game. Each update coordinates movement, terrain, hazards, goals and player-assigned skills on a 20 × 20 grid.

I wrote the actor classes that decide what each character does on a turn. I also wrote the StudentWorld component that applies the game rules and keeps track of which objects enter or leave the grid. The course provided the framework and artwork.
</article>

</div>

## Mathematical computing
{: #research--mathematical-computing }

<div class="portfolio-projects-grid" markdown="1">

<article class="project-entry" id="parabolic-inverse-source-reconstruction" markdown="1">
### Reconstructing a hidden heat source

<p class="home-eyebrow">Ongoing research · HKU Summer Research Fellowship</p>

I use final-time temperature measurements to reconstruct an unknown heat source. I tested how much of the letter A each model could recover and timed the three iterative solves on the same temperature data.

[Research brief](/blog/finding-a-shape-after-heat-has-spread/) [Watch the demo](/research/parabolic-inverse-source/#heat-source-demo)
{: .project-link }
</article>

<article class="project-entry" id="urban-rail-network-optimization" markdown="1">
### Urban rail network optimization
{: #urban-rail-network-optimization-title }

<p class="home-eyebrow">Independent research · 2023 · Supervisor: Prof. Zhou Wei</p>

I modeled rail routes with curvature, geometric and construction-cost constraints. I checked whether adjacent curves could fit on a shared stretch of track, then used analytical optimization for simpler layouts and particle swarm optimization for larger ones. The work was recognized in the S.-T. Yau High School Science Award.

[Research overview](/research/urban-rail-optimization/)
{: .project-link }
</article>
</div>

## Ongoing projects
{: #ongoing-projects }

<span id="planned-learning"></span>

<div class="portfolio-projects-grid portfolio-ongoing-grid" markdown="1">

<article class="project-entry" id="amazon-beauty-tiger" markdown="1">
### Amazon Beauty: TIGER-style recommendations

<p class="home-eyebrow">Ongoing · Working research prototype · Python, PyTorch</p>

<div class="tiger-study" markdown="1">
<div class="tiger-study__copy" markdown="1">
I built a recommender inspired by [TIGER](https://arxiv.org/abs/2305.05065). It turns each product description into a short code. A Transformer reads the codes of products someone has reviewed and predicts which product they’ll review next.

Would more detailed codes help? I doubled the number of choices for each of the first three parts of the code. I checked how often the next product someone reviewed made the model’s top 100. The longer list of choices helped in all three runs.

I also [tested the model on 2023 reviews](https://github.com/Stanley-Chow/tiger-recommendation#temporal-evaluation-on-amazon-2023) against SASRec and a list of popular products.
</div>

<figure class="tiger-comparison" aria-labelledby="tiger-metric">
  <figcaption id="tiger-metric">Recall@100 <span>Amazon Beauty 2014</span></figcaption>
  <div class="tiger-comparison__row">
    <span>16 choices</span><span aria-hidden="true">15.585%</span>
    <meter min="0" max="20" value="15.585" aria-label="16 choices, Recall at 100" aria-valuetext="15.585 percent"></meter>
  </div>
  <div class="tiger-comparison__row">
    <span>32 choices</span><span aria-hidden="true">17.375%</span>
    <meter min="0" max="20" value="17.375" aria-label="32 choices, Recall at 100" aria-valuetext="17.375 percent"></meter>
  </div>
  <div class="tiger-comparison__scale" aria-hidden="true"><span>0%</span><span>10%</span><span>20%</span></div>
  <a href="https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_results.md">22,225 test users · Mean of 3 runs</a>
</figure>
</div>

The CPU demo runs on synthetic data. I measured recommendation quality separately using Amazon Beauty reviews.

[Read the project write-up](/blog/tiger-product-codes/) [Run the CPU demo](https://github.com/Stanley-Chow/tiger-recommendation#quick-start) [View repository](https://github.com/Stanley-Chow/tiger-recommendation)
{: .project-link }
</article>

<aside class="portfolio-learning-plan" id="drawing-with-llms" aria-labelledby="drawing-plan-title" markdown="1">
### Drawing with LLMs: text to SVG
{: #drawing-plan-title }

<p class="home-eyebrow">Winter vacation · Planned exploration</p>

The idea is to turn a written description into an editable SVG drawing. A language model could help shape the prompt and check whether the drawing matches what was asked for.

The proposed pipeline uses SDXL Lightning with a vector-style LoRA to generate an image, then OpenCV to group colors, trace contours and simplify them into SVG paths. The aim is a recognizable drawing that stays within a file-size budget.

<p class="learning-plan__status">Planned · Not yet implemented</p>
</aside>

</div>
