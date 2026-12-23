---
title: "Personality Analytics: Testing Feature Value on Generated Data"
date: 2026-12-15 11:35:00 +0800
lang: en
kind: "Technical note"
topic: "Data"
project: behavioral-personality-analytics
project_label: "Behavioral personality analytics"
next_post: last-minute-fares
summary: "I tested 381 combinations of models and inputs. Asking about friends improved the score by just 0.00006."
published: false
---

The best model in my validation sweep asked how many close friends a person had. Dropping that question cost 0.00006 in validation ROC-AUC, and I chose to drop it. The decision was less about which line of the table came first and more about whether the difference was large enough to collect another input.

## How close is close enough?

I was working with 18,524 rows of generated data from a Kaggle exercise. Each row has seven behavioral features and a personality label. My question was how few features I could use while still predicting the label well.

Seven is a convenient number. There are only 127 ways to pick at least one of those features. With three kinds of model, I could try all 381 combinations.

I used ROC-AUC to compare them. Pick one row labeled “extrovert” and one labeled “introvert”. How often does the model give the first row a higher extrovert score? A tie counts as half a win.

My rule was to keep the smallest set of inputs within 0.002 of the highest validation score.

<figure class="blog-visual">
  <div class="feature-fit">
    <div><span>2 questions</span><span>0.969762</span><small>Outside the cutoff</small></div>
    <div class="feature-fit__choice"><span>3 questions</span><span>0.972317</span><small>My choice</small></div>
    <div><span>4 questions</span><span>0.972377</span><small>Highest score</small></div>
  </div>
  <figcaption>Best validation ROC-AUC at each of these sizes. My cutoff was 0.970377, within 0.002 of the highest score.</figcaption>
</figure>

The best pair fell short of the cutoff. Three features cleared it. A fourth improved the score by about 0.00006. The three- and four-question models both used gradient boosting. The only extra input was the size of the person’s circle of friends.

## Follow the decision rule

Think of the feature search as producing one row per model family and nonempty subset. The inputs to selection are the subset size and validation ROC-AUC. My comparison can be summarized as:

~~~text
best validation score = 0.972377
minimum acceptable    = 0.972377 - 0.002 = 0.970377

best two-feature score   0.969762  below cutoff
best three-feature score 0.972317  above cutoff
best four-feature score  0.972377  above cutoff
~~~

The rule selects three features because that is the smallest qualifying size. A stricter tolerance of 0.00005 would have rejected it, using the rounded scores shown here. So the choice only makes sense alongside the tolerance; the table alone does not tell me what a new question is worth. It does not say that the fourth feature has exactly zero predictive value. The difference is much smaller than my chosen tolerance, and searching 381 configurations makes the winning validation value easy to overinterpret.

## One last check

I’d set aside a fifth of the rows before trying any combinations. Once I had chosen the three questions, I ran that model on the untouched rows. It scored 0.9651.

I’d be careful about taking a personality quiz from this model. The labels come from a generated dataset. What I’d use again is the selection rule. It gave me a concrete answer when I had to decide whether to collect one more piece of information.

You can see the [381 comparisons](https://github.com/Stanley-Chow/behavioral-personality-analytics/blob/main/results/feature_subset_results.csv) and the [final check](https://github.com/Stanley-Chow/behavioral-personality-analytics/blob/main/results/metrics.json).
