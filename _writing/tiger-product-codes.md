---
title: "TIGER on Amazon Beauty: What Fits in a Code?"
date: 2026-12-15 11:37:00 +0800
lang: en
kind: "Case study"
topic: "Recommendation"
feature_order: 5
preview: tiger
header:
  image: tiger-amazon-beauty.png
  alt: "A cartoon tiger looks into an Amazon box filled with skincare products."
project: amazon-beauty-tiger
project_label: "Amazon Beauty · TIGER"
next_post: learning-recommendation-systems-with-wang-shusen
summary: "How do you tell 12,068 products apart with just 4,096 prefixes? I tested what happens when you give TIGER more room."
published: true
---

I had 12,068 products seen in training and only 4,096 possible three-token prefixes. Even if the tokenizer used every available prefix, some products would have to share one. I wanted to know whether the Transformer was still getting enough information to recommend the right item, and what would happen if I gave the tokenizer more room.

Following [TIGER](https://arxiv.org/abs/2305.05065), I gave each product a short code based on its description and trained a Transformer to predict the code of the next product a user would review.

## Why the first three tokens matter

I encode the product text as a vector. A residual quantizer chooses the closest code vector, subtracts it, and repeats on the remaining error. Three rounds give the product a prefix. If two products have the same prefix, a final token distinguishes them. The generator therefore still has a way to name either product; a shared prefix does not make the items identical.

With 16 entries per round, there are only 4,096 possible prefixes for 12,068 warm products. Some sharing is unavoidable. With 32 entries per round, there are 32,768 theoretical prefixes. That is enough in principle, but the quantizer is trained to represent product text, not to spread products evenly across every possible prefix.

## Follow a code through decoding

<figure class="blog-visual"><div class="product-code"><div><span>Shampoo</span><span>3</span><span>9</span><span>5</span><span>1</span></div><div><span>Conditioner</span><span>3</span><span>9</span><span>5</span><span>2</span></div></div><figcaption>Two example products share the first three numbers. The last one tells them apart.</figcaption></figure>

Once the model has generated [3, 9, 5], it can only follow branches that lead to a real product. In this example it can finish with 1 for shampoo or 2 for conditioner. Sharing a prefix can be useful if similar products belong together. The model still has to pick the right bottle.

## The paired comparison

I used the 2014 Amazon Beauty reviews. For each of the 22,225 test users, the next product had appeared in training. I excluded products the user had already reviewed and kept the Transformer size and beam width (200) fixed across three paired runs. Recall@100 measures how often the held-out next item is in the first 100 generated recommendations; MAP@20 is more sensitive to whether the hit appears near the top.

| Entries | Recall@20 | Recall@100 | MAP@20 |
| :--- | ---: | ---: | ---: |
| 16 | 6.512% | 15.585% | 1.708% |
| 32 | 7.396% | 17.375% | 1.991% |
{: .study-table }

Each row below compares Recall@100 at the same random seed. Gains are in percentage points (pp).

| Seed | 16 entries | 32 entries | Gain |
| :--- | ---: | ---: | ---: |
| 42 | 15.469% | 17.449% | +1.980 pp |
| 43 | 15.654% | 17.530% | +1.876 pp |
| 44 | 15.631% | 17.147% | +1.516 pp |
{: .study-table }

The 32-entry setting improved Recall@100 by **1.79 percentage points** on average and did better in all three paired runs. The share of warm products sharing a prefix fell from roughly **94% to 63%**, even though only about 7,000 of the 32,768 possible prefixes were used. That combination is more interesting to me than the theoretical number of codes: most of the new space went unused, yet the codebook change still affected the downstream task.

## Where did the extra choices help?

I tried giving the model a head start. For 1,000 validation users, I supplied the correct three-token prefix and asked the model to predict just the final token. Accuracy rose from 36.5% to 65.0%. In a real recommendation, the model has to find the prefix too. Its first choice actually got harder with 32 entries.

The larger codebook changed both the way the products were grouped and the choices the model had to make. The paired runs tell me which configuration worked better overall. The last-token test helps explain where part of that gain might come from.

## Code and results

The [paired runs and diagnostic tables](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_numeric_tables.md) contain the Amazon Beauty results. The [CPU demo](https://github.com/Stanley-Chow/tiger-recommendation#quick-start) uses synthetic data so you can follow a generated code back to a product ID on a laptop.
