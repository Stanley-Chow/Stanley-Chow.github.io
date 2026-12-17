---
title: "H&M Recommendations: Debugging a Ranker That Failed on Its Own Candidate Pool"
date: 2026-10-14
lang: en
kind: "Case study"
topic: "Recommendation"
feature_order: 1
project: hm-two-stage-personalized-recommendation-system
project_label: "H&M recommendations"
next_post: tiger-product-codes
summary: "My first ranker scored 0.002167 MAP@12. I traced the failure to how I sampled training negatives, then checked the rebuilt system on an untouched week."
published: true
---

My first H&M ranker had 500 items to choose from and room to recommend 12. When I checked where those 12 were coming from, **99.98%** of its picks came from positions 201–500 in the original retrieval order. A ranker should sometimes pull an item up from the bottom; doing it almost every time, with **0.002167 MAP@12**, was worth looking into.

I stopped tuning the trees and looked back at the rows I’d given them. I’d built the training examples one way and asked the model to rank a different mix of items at inference.

## The handoff between retrieval and ranking

The dataset contains 31.8 million purchase events. At any prediction cutoff, nine retrieval channels give me different recommendations: repeat purchases and popularity provide cheap baselines, while collaborative, learned, and content-based channels surface items those baselines miss. I merge the lists, keep each item's source and rank information, and compress the union to at most 500 items per customer. A LightGBM ranker then selects 12.

The two stages answer different questions. Retrieval is responsible for getting the next purchase into the candidate set. Ranking decides where to place it once it gets there. A purchase outside the set cannot be recovered by a better ranking objective, and a retrieval channel can add useful candidates without its source flag being a reliable ranking shortcut.

## What goes into one ranking row

For a customer at cutoff t, the input to the ranker is a set of candidate items and pre-cutoff features. The training label answers a different, forward-looking question: did that customer purchase this candidate in the next week? Here is a simplified trace, with invented IDs and no real customer records:

| Candidate | Retrieved by | Purchased next week? | Training treatment |
| :--- | :--- | :--- | :--- |
| A | Repurchase and ItemCF | Yes | Keep as a positive |
| B | Text similarity | No observed purchase | Eligible for negative sampling |
| C | Two-tower retrieval | No observed purchase | Eligible for negative sampling |
| D | Not in the 500-item pool | Yes | A retrieval miss; unavailable to the ranker |
{: .study-table }

For A, I keep both source signals on one row rather than scoring two copies. D is the important boundary: even a perfect model over the candidate pool cannot put it in the top 12. Development Recall@500 was about 0.324 in the recorded candidate experiment. I track that separately from MAP@12 so a ranking improvement does not get mistaken for better coverage.

## What the ranker was learning from

For each customer-week, I could replay the 500 candidates using pre-cutoff data and label the candidates purchased in the next week. The early sampler drew unpurchased candidates under rules tied to their retrieval sources. Balancing the number of negatives by source sounded reasonable, but it changed which kinds of candidates appeared as negatives compared with a complete inference list.

One example from the audit: the two-tower MMoE flag was present on about **48%** of the sampled training rows and **65%** of the full candidate pool. That gap alone doesn't prove the flag caused the failure. Together with the concentration of final picks in the retrieval tail, it gave me a reason to look at how often each source and rank band appeared among positives and negatives.

I rebuilt the training lists using the actual historical candidate pools. I kept purchases that retrieval had captured and drew negatives uniformly from the remaining candidates for that customer-week. An unpurchased item may have been relevant; it is a negative for this prediction task, not a statement about what the customer dislikes.

The recovery run kept retrieval, the base features, the binary objective and the tree parameters comparable. It reached **0.033679 development MAP@12**. The recovery setup also selected the checkpoint using customer-level MAP@12, so I wouldn't attribute the entire jump to the sampler in isolation. The distribution audit and the change in ranking behavior were what convinced me to keep the new sampling contract.

## What a move from tenth to second is worth

Say a customer buys one article that week. If the model puts it tenth, that customer's average precision at 12 is 1/10. If the model moves it to second, the score is 1/2. In both cases the same article made it into the top 12; the difference is how far the customer has to scroll. With multiple purchased articles, each hit contributes the precision at the rank where it appears, and the per-customer scores are averaged. That is why I checked the whole recommendation list rather than taking a better score on sampled rows as proof the ranking had improved.

## Improvements I kept, and ones I didn't

| Comparison | Development MAP@12 | Decision |
| :--- | ---: | :--- |
| Original full-pool ranker | 0.002167 | Investigate sampling and ranking behavior |
| Recovery configuration | 0.033679 | Keep sampling from historical inference pools |
| Add direct customer–item affinity features | 0.034375 | Keep |
| Add broader category-affinity features to that baseline | 0.033909 | Drop |
| Compare LambdaRank with the binary objective on the same candidate contract | 0.035475 vs 0.034375 | Keep LambdaRank |
| Final 100k customer-week configuration | 0.035894 | Freeze |
{: .study-table }

The feature tests mattered because a feature can influence the model without improving what customers see in the first 12 positions. I also kept text and image retrieval even after dropping the extra text and image features I tried in the ranker. Whether a channel brings useful items into the pool and whether one of its features helps order that pool are separate experiments.

## An untouched week and a disk limit

I chose features and settings on development data, then ran the frozen configuration once on September 9–15, 2020. The features came from before the cutoff; purchases in the evaluation week only supplied labels. That week scored **0.034479 MAP@12**, 3.94% below the final development score. One week tells me how this configuration held up in one later period. It doesn't establish that the result will hold across seasons.

The final competition run exposed a different bottleneck: the first attempt ran out of disk when it tried to materialize candidates for the entire population. I split the workload into 138 customer shards. Each shard built candidates, computed features, scored them, wrote the top 12, and discarded intermediates. The final batch produced recommendations for **1,371,980 customers**, including a popularity fallback for people without eligible history. Kaggle reported **0.03117 public / 0.03116 private**; those scores are separate from the offline development and frozen-week results.

If I were starting over, I’d put a simple report next to the training job: for each retrieval source and rank band, how often does it show up in training, in the full candidate lists and in the final 12? That’s the table I wish I’d had before the first model finished.

## Where to inspect the implementation

Start at the [sampler](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/ranking/sampling.py) to see how a candidate is admitted to training, then compare the [recorded ablations](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/results/hm/public_summary/ablation_summary.csv) with the [experiment summary](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/docs/hm/experiment_summary.md). That reproduces the logic of the comparison without rerunning the full dataset. The repo includes tests and aggregate artifacts; recreating the large run requires the licensed Kaggle data and the recorded compute workflow.

[Code and reproducibility notes](https://github.com/Stanley-Chow/hm-2stage-recommender) · [Experiment summary](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/docs/hm/experiment_summary.md)
