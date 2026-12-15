---
title: "Would you ask a fourth question?"
date: 2026-12-15 11:35:00 +0800
lang: en
kind: "Project write-up"
topic: "Data"
art: features
project: behavioral-personality-analytics
project_label: "Behavioral personality analytics"
next_post: last-minute-fares
summary: "I tried 381 combinations of models and inputs. One extra question improved the score by 0.00006. Was it worth asking?"
published: true
---

Imagine a short questionnaire. It asks how much time you spend alone, how often you go to social events and how often you go outside. There’s room for one more question.

How many close friends do you have?

In my experiment, adding that question gave me the highest score. I left it out.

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

## One last check

I’d set aside a fifth of the rows before trying any combinations. Once I had chosen the three questions, I ran that model on the untouched rows. It scored 0.9651.

I’d be careful about taking a personality quiz from this model. The labels come from a generated dataset. What I’d use again is the selection rule. It gave me a concrete answer when I had to decide whether to collect one more piece of information.

You can see the [381 comparisons](https://github.com/Stanley-Chow/behavioral-personality-analytics/blob/main/results/feature_subset_results.csv) and the [final check](https://github.com/Stanley-Chow/behavioral-personality-analytics/blob/main/results/metrics.json).
