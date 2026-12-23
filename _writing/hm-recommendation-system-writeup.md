---
title: "H&M Recommendations: Find! Then, Rank!"
date: 2026-10-14
lang: en
kind: "Case study"
topic: "Recommendation"
feature_order: 4
preview: hm
header:
  image: hm-store-new-york.jpg
  alt: "Red H&M signs on the corner of a New York storefront."
project: hm-two-stage-personalized-recommendation-system
project_label: "H&M recommendations"
next_post: tiger-product-codes
summary: "How I chose 12 items from a shortlist of 500, and why the training examples mattered more than I expected."
published: true
---

My first H&M ranker had 500 items to choose from and room to recommend 12. When I checked where those 12 were coming from, [99.98% of its picks](https://github.com/Stanley-Chow/hm-2stage-recommender#ranking-recovery) came from positions 201–500 in the original retrieval order. An occasional surprise made sense. Almost every pick coming from the bottom of the list, with a MAP@12 of 0.002167, called for a closer look.

I stopped tuning the trees and looked back at the rows I’d given them. I’d built the training examples one way and asked the model to rank a different mix of items at inference.

## The handoff between retrieval and ranking

I started with 31.8 million purchases. Nine methods suggest items for each customer. Some look for repeat purchases and bestsellers. Others use similar shopping histories, product descriptions or images. I merge the lists, keep each item's source and rank information, and compress the union to at most 500 items per customer. A LightGBM ranker then selects 12.

I use Recall@500 to check whether the shortlist contains what the customer buys next. Mean average precision at 12 (MAP@12) rewards the system for putting those items near the top of the final list.

## What goes into one ranking row

I give each customer and item one row. The features use the shopping history available at the end of the week. To label that row, I look at what the customer bought the following week.

| Item | How I found it | What happened next |
| :--- | :--- | :--- |
| A | Past purchases and similar items | Bought. Keep as a positive. |
| B | Text similarity | No purchase. Can sample as a negative. |
| C | Two-tower model | No purchase. Can sample as a negative. |
| D | Outside the shortlist | Bought, but the ranker never saw it. |
{: .study-table }

These are example items. I keep both signals for A on one row. D shows why I measure retrieval separately. No matter how well I rank the shortlist, I can’t recommend D from it. In the development run, about 32.4% of the next purchases made the shortlist.

## What the ranker was learning from

For each customer-week, I could replay the 500 candidates using pre-cutoff data and label the candidates purchased in the next week. The early sampler drew unpurchased candidates under rules tied to their retrieval sources. Balancing the number of negatives by source sounded reasonable, but it changed which kinds of candidates appeared as negatives compared with a complete inference list.

In the audit, I found that candidates from the two-tower model appeared less often in the training sample than in the full pool. I started counting how often each source and rank range appeared among purchases and non-purchases.

I rebuilt the training lists using the actual historical candidate pools. I kept purchases that retrieval had captured and drew negatives uniformly from the remaining candidates for that customer-week. An unpurchased item may have been relevant; it is a negative for this prediction task, not a statement about what the customer dislikes.

The rebuilt ranker reached 0.033679 MAP@12 on the development set. I also started choosing the checkpoint by scoring each customer’s full list, so the sampler alone can’t take credit for the entire gain.

## What a move from tenth to second is worth

Say a customer buys one article that week. If the model puts it tenth, that customer's average precision at 12 is 1/10. If the model moves it to second, the score is 1/2. In both cases the same article made it into the top 12; the difference is how far the customer has to scroll. With multiple purchased articles, each hit contributes the precision at the rank where it appears, and the per-customer scores are averaged. That is why I checked the whole recommendation list rather than taking a better score on sampled rows as proof the ranking had improved.

## Improvements I kept, and ones I didn't

| Comparison | Dev. MAP@12 | Decision |
| :--- | ---: | :--- |
| Original ranker | 0.002167 | Check sampling |
| Recovery configuration | 0.033679 | Sample from historical shortlists |
| Add direct customer–item affinity features | 0.034375 | Keep |
| Add broader category-affinity features to that baseline | 0.033909 | Drop |
| LambdaRank vs. binary ranking on the same lists | 0.035475 vs 0.034375 | Keep LambdaRank |
| Final 100k customer-week configuration | 0.035894 | Freeze |
{: .study-table }

The feature tests mattered because a feature can influence the model without improving what customers see in the first 12 positions. I also kept text and image retrieval even after dropping the extra text and image features I tried in the ranker. Whether a channel brings useful items into the pool and whether one of its features helps order that pool are separate experiments.

## An untouched week and a disk limit

I chose features and settings on development data, then ran the frozen configuration once on September 9–15, 2020. The features came from before the cutoff; purchases in the evaluation week only supplied labels. That week scored **0.034479 MAP@12**, 3.94% below the final development score. One week tells me how this configuration held up in one later period. It doesn't establish that the result will hold across seasons.

On my first attempt to score the whole population, I ran out of disk space while saving the candidate lists. I split the workload into 138 customer shards. Each shard built candidates, computed features, scored them, wrote the top 12, and discarded intermediates. Across those 138 batches, the system recommended 12 items to each of 1,371,980 customers. For 9,699 customers without enough history, I used recent bestsellers. Kaggle reported **0.03117 public / 0.03116 private**; those scores are separate from the offline development and frozen-week results.

If I were starting over, I’d log how often each source and rank range appeared in training, in the full shortlists and in the final 12. That’s the table I wish I’d had before the first model finished.

## Code and results

Start at the [sampler](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/ranking/sampling.py) to see how a candidate is admitted to training, then compare the [recorded ablations](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/results/hm/public_summary/ablation_summary.csv) with the [experiment summary](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/docs/hm/experiment_summary.md).

<p class="post-credit">Cover photograph of <a href="https://commons.wikimedia.org/wiki/File:H_%26_M_-_Store_%2851396227419%29.jpg">H&amp;M in New York</a> by ajay_suresh · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · Cropped for display</p>
