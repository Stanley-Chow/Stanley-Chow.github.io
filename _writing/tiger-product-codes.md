---
title: "12,068 products, 4,096 prefixes"
date: 2026-12-15 11:37:00 +0800
lang: en
kind: "Project write-up"
topic: "Recommendation"
art: tiger
project: amazon-beauty-tiger
project_label: "Amazon Beauty · TIGER"
next_post: hm-recommendation-system-writeup
summary: "Shampoo and conditioner can share the first three parts of a product code. I tried giving my recommender more room to tell them apart."
published: true
---

There’s a counting problem hiding inside my Amazon Beauty recommender. I have 12,068 products that appeared in training. I want to give each one three numbers, with 16 choices for each number.

That gives me 16 × 16 × 16 = 4,096 possible combinations. Whatever I do, some products have to share those first three numbers. I call that part of the code the prefix.

## Two bottles on the same shelf

Imagine a shampoo and a conditioner with nearly identical descriptions. It’s useful if the model learns that they go together. When someone reviews the conditioner, though, I want the system to know which bottle they picked.

<figure class="blog-visual">
  <div class="product-code">
    <div><span>Shampoo</span><span>3</span><span>9</span><span>5</span><span>1</span></div>
    <div><span>Conditioner</span><span>3</span><span>9</span><span>5</span><span>2</span></div>
  </div>
  <figcaption>Illustrative codes. The first three numbers put both products on the same shelf. The last number picks the bottle.</figcaption>
</figure>

In my version of [TIGER](https://arxiv.org/abs/2305.05065), I turn each product description into a vector. I choose the nearest entry in a small table, subtract it, then repeat with what’s left. Three rounds give me the first three numbers. A fourth number distinguishes products that ended up with the same three.

A Transformer reads the codes of products a person has reviewed and tries to generate the next one.

## What happens if I double the choices?

Going from 16 to 32 choices per round gives me eight times as many possible prefixes. Now I have room for every product. The interesting part is that the model still puts plenty of them together.

Across three runs, the share of products with a prefix in common fell from about 94% to 63%. I wanted to see whether that extra room helped with the actual recommendation.

| Training run | 16 choices | 32 choices |
| :--- | ---: | ---: |
| 1 | 15.47% | 17.45% |
| 2 | 15.65% | 17.53% |
| 3 | 15.63% | 17.15% |
{: .study-table }

I tested this on 22,225 people from the 2014 Amazon Beauty dataset. I left out items each person had reviewed before, then checked whether their next review was for a product in my top 100. The version with 32 choices did better in all three runs. The average rose from 15.585% to 17.375%.

The surprise for me is how much sharing remained. With 32,768 possible prefixes, the model used only about 7,000. The next question I’d ask is which products benefit from being grouped together.

Here are the [code design](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/model.md) and the [three paired runs](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_numeric_tables.md).
