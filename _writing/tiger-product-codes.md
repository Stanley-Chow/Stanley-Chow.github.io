---
title: "TIGER on Amazon Beauty: What a Larger Item Codebook Changed"
date: 2026-12-15 11:37:00 +0800
lang: en
kind: "Case study"
topic: "Recommendation"
feature_order: 2
project: amazon-beauty-tiger
project_label: "Amazon Beauty · TIGER"
next_post: hm-recommendation-system-writeup
summary: "A three-seed comparison of 16- and 32-entry codebooks, with a closer look at prefix collisions, ranking, and the limits of the result."
published: true
---

I had 12,068 products seen in training and only 4,096 possible three-token prefixes. Even if the tokenizer used every available prefix, some products would have to share one. I wanted to know whether the Transformer was still getting enough information to recommend the right item, and what would happen if I gave the tokenizer more room.

The idea comes from TIGER: give each product a short code derived from its description, then ask a Transformer to predict the code of the next product a user reviews.

## Why the first three tokens matter

I encode the product text as a vector. A residual quantizer chooses the closest code vector, subtracts it, and repeats on the remaining error. Three rounds give the product a prefix. If two products have the same prefix, a final token distinguishes them. The generator therefore still has a way to name either product; a shared prefix does not make the items identical.

With 16 entries per round, there are only 4,096 possible prefixes for 12,068 warm products. Some sharing is unavoidable. With 32 entries per round, there are 32,768 theoretical prefixes. That is enough in principle, but the quantizer is trained to represent product text, not to spread products evenly across every possible prefix.

## Follow a code through decoding

Suppose two products both quantize to the prefix [3, 9, 5]. Their full codes could still be [3, 9, 5, 1] and [3, 9, 5, 2]. This is an illustrative pair: the actual index is in the model artifacts. At decoding time, after [3, 9, 5], a catalog-aware search is allowed to continue along valid branches, and the suffix determines which item the generated code resolves to. A prefix collision is therefore a shared decision path, not a duplicate item ID. The model may learn useful similarity from sharing, but it still has to choose the right suffix.

That's why I looked at two outputs: how the codebook actually groups items, and whether held-out next items move up the ranked list. Counting free prefixes alone tells me very little about either.

## The paired comparison

I evaluated the two settings on the same 22,225 test users and used three paired training seeds. The evaluation excludes already-reviewed items. Recall@100 measures how often the held-out next item is in the first 100 generated recommendations; MAP@20 is more sensitive to whether the hit appears near the top.

| Codebook entries per stage | Recall@20 | Recall@100 | MAP@20 |
| :--- | ---: | ---: | ---: |
| 16 | 6.512% | 15.585% | 1.708% |
| 32 | 7.396% | 17.375% | 1.991% |
{: .study-table }

Here are the runs behind that average. Each row compares the two settings at the same seed.

| Seed | 16-entry Recall@100 | 32-entry Recall@100 | Gain |
| :--- | ---: | ---: | ---: |
| 42 | 15.469% | 17.449% | +1.980 pp |
| 43 | 15.654% | 17.530% | +1.876 pp |
| 44 | 15.631% | 17.147% | +1.516 pp |
{: .study-table }

The 32-entry setting improved Recall@100 by **1.79 percentage points** on average and did better in all three paired runs. The share of warm products sharing a prefix fell from roughly **94% to 63%**, even though only about 7,000 of the 32,768 possible prefixes were used. That combination is more interesting to me than the theoretical number of codes: most of the new space went unused, yet the codebook change still affected the downstream task.

## What I can conclude

This is an end-to-end comparison of the two codebook configurations under the recorded split and decoding setup. A larger codebook changes both how product vectors are represented and what the generator has to predict. The experiment doesn't isolate fewer collisions as the cause of the gain, or establish that 64 entries would help again.

The next time I look at a miss, I want to know whether the model could have returned the item at all. I’d count held-out items that the served code mapping can name, then measure how often the model actually brings those reachable items into the top 100. A miss in the first count points to catalog coverage; a miss in the second can still come from generation, decoding or ordering. Those call for different fixes.

## Where to inspect the implementation

Use the [CPU quick start](https://github.com/Stanley-Chow/tiger-recommendation#quick-start) to inspect how codes become returned product IDs. That demo uses synthetic data; it verifies the serving path and does not reproduce the Amazon benchmark. For the benchmark, the numeric tables below give the per-seed results and collision diagnostics. Start with those before rerunning training.

[Model design](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/model.md) · [Paired runs and diagnostic tables](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_numeric_tables.md)
