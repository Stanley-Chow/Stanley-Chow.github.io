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
summary: "My first model picked almost everything from the bottom of the shortlist. To find out why, I went back to the examples I’d left out of training."
published: true
jumps:
  - [retrieval, Retrieval]
  - [sampling, Sampling]
  - [ranking, Ranking]
  - [inference, Memory and storage]
---

A customer buys a white T-shirt. A week later, would you show them another one? It sounds like a poor recommendation until you consider how often people buy a second copy of something that fits.

The [H&M competition](https://www.kaggle.com/competitions/h-and-m-personalized-fashion-recommendations) asked for 12 articles each customer might buy in the next seven days. I had two years of sales, nearly 32 million purchases in all. Yet among customers who bought anything, the median was nine purchases. The catalogue held over 105,000 different items.

That left an awful lot of blanks. For roughly one in every 5,300 possible pairs of customers and articles, I could point to a sale. For the rest, I couldn’t tell whether the shopper had passed over the item or never seen it.

## Getting onto the shortlist
{: #retrieval }

Scoring every possible shopper and article would mean about 145 billion pairs. I could afford to ask an expensive question about 500 shirts and trousers per person if I could first decide which 500 deserved the time.

I gave the T-shirt several ways in. A list of past purchases might bring back the same shirt. A search by image might find a similar cut. Customers with similar baskets might suggest a pair of trousers. If several methods picked the same shirt, I kept one copy and recorded who had suggested it and how high it came.

<figure class="news-figure hm-flow" aria-labelledby="hm-flow-title">
  <h3 id="hm-flow-title">From the whole shop to one customer’s list</h3>
  <ol>
    <li><b>105,542</b>articles in the catalogue</li>
    <li><b>Up to 500</b>candidates from nine searches</li>
    <li><b>12</b>picks after ranking</li>
  </ol>
  <figcaption>Each search contributes suggestions. After removing duplicates, I pass the shortlist and its clues about each item to a LightGBM ranker.</figcaption>
</figure>

I kept the searches on a budget. The [initial allocation](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/experiments/crossfit_ranking_candidates.py#L53-L78) reserved 300 places for a two-tower model that matched shoppers with clothes, 130 for items often bought together, 40 for repeat purchases and five apiece for the other six searches. Popularity over seven days and over fourteen days counted as separate searches. A burst of interest this weekend can get lost in a longer average.

When two searches suggest the same shirt, a place opens up. To [fill those places](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/retrieval/compression.py#L295-L378) I gave each item a vote of 1/(60 + rank) from each search that found it. That let me combine signals measured in quite different units. Take three searches with five reserved places each. A shirt ranked tenth in two of them gets 2/70. A jacket ranked sixth in the other gets 1/66. Neither has a reserved place, but the two votes put the shirt first in line for a spare one.

I replayed the process one week at a time. Every search and every feature stopped at the cut-off. The next seven days supplied the labels. On the development data, the shortlists captured 32.4% of the next week’s purchases by the Recall@500 measure. That number set a ceiling on the next stage. Even a perfect ranker couldn’t put a missing shirt in the top 12.

## The strange appeal of the bottom 300
{: #sampling }

The first time I looked at the final lists, 99.98% of the picks came from positions 201 to 500 in the original order. I wanted a model that could spot promising items buried down the list. I hadn’t expected it to dismiss almost everything near the top.

The clue was in how I’d made the training data. For each past week I could reconstruct a shortlist, mark the items bought the following week and draw a sample from the hundreds left over. Those unpurchased items gave the model examples of what to pass over.

I’d tried to balance that sample across the nine searches. When I checked the rows, items suggested only by the two-tower model were scarce among the misses. Items found by several searches were overrepresented. The ranker knew which searches had picked an item. I’d accidentally given it a good reason to trust the wrong one.

<figure class="news-figure">
  <h3>How sampling can reverse the order</h3>
  <p>A worked example with two searches and 100 suggestions apiece</p>
  <table aria-label="An illustration of uneven negative sampling">
    <thead><tr><th>Search</th><th>Sales</th><th>Misses kept</th><th>Original rate</th><th>Sample rate</th></tr></thead>
    <tbody><tr><th>A</th><td>1</td><td>9 of 99</td><td>1%</td><td>10%</td></tr>
    <tr><th>B</th><td>4</td><td>76 of 96</td><td>4%</td><td>5%</td></tr></tbody>
  </table>
  <figcaption>Illustrative counts. Keep every sale but very different fractions of the misses, and the weaker search appears twice as good.</figcaption>
</figure>

I rewrote the [sampler](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/ranking/sampling.py) to keep every captured purchase and draw up to 100 of the remaining items uniformly from each shopper’s historical shortlist. This still raises the proportion of purchases in training. But within a shortlist a miss from one search is just as likely to survive as a miss from another.

I held the candidate lists, features, tree settings and training size fixed. I also chose the stopping point by checking the complete shortlists. The improvement below reflects the sampling and validation changes together.

<figure class="news-figure hm-results">
  <h3>What changed the first 12 picks</h3>
  <p>Development MAP@12, higher is better</p>
  <div class="score-lines">
    <div><span>First ranker</span><i style="--bar:5.4175%"></i><b>0.002167</b></div>
    <div><span>Rebuilt sample and validation</span><i style="--bar:84.1975%"></i><b>0.033679</b></div>
    <div><span>Added customer–item history</span><i style="--bar:85.9375%"></i><b>0.034375</b></div>
    <div><span>Switched to LambdaRank</span><i style="--bar:88.6875%"></i><b>0.035475</b></div>
    <div><span>Trained on 100,000 shopper-weeks</span><i style="--bar:89.735%"></i><b>0.035894</b></div>
  </div>
  <figcaption>Source · <a href="https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/results/hm/public_summary/ablation_summary.csv">H&amp;M development runs</a>. Bars start at zero. Each row carries forward the changes above it.</figcaption>
</figure>

Mean average precision at 12 (MAP@12) rewards a good guess near the top. If the shopper buys only the T-shirt, putting it second earns ½ for that shopper. Tenth earns ⅒. MAP@12 averages the scores across shoppers.

## Which changes earned their place?
{: #ranking }

I first asked the model a question about the exact article. How much of this shopper’s basket had it accounted for in the previous 30 or 90 days? Six [purchase-history features](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/ranking/r3_features.py) lifted the development score from 0.033679 to 0.034375. Broadening the idea to whole categories seemed a natural next step. It brought the score down to 0.033909.

Image and text similarity gave me a second surprise. I used both to find candidates. Adding their similarity scores to the ranker as extra features took the score to 0.033310 in a separate test. A picture that finds a new shirt can be useful even if it tells me very little about where to put that shirt among 499 alternatives. I kept the searches and dropped the extra ranking features.

The next comparison used identical inputs. My binary model treated each row as its own purchase prediction. LambdaRank grouped all the items for one shopper and week together. It learnt from pairs that were in the wrong order, giving more weight to swaps that mattered near the top. That change moved the score to 0.035475. I still selected the model on MAP@12, the measure I actually cared about.

I also tried a larger training set. With 120,000 shopper-weeks the score was 0.035801, fractionally below 0.035894 with 100,000. I kept the cheaper run. Then I froze the settings and tried them on a week I’d saved for the end, September 9–15, 2020. The score was 0.034479.

## When the disk filled up
{: #inference }

For the competition submission I needed a list for each of 1,371,980 customers. At 500 candidates apiece that meant up to 686 million rows, before adding a single column of shopping history. My first attempt filled the Kaggle disk with intermediate files.

I split the customers into 138 batches of at most 10,000. That put a ceiling of five million rows on any one compressed shortlist table. Even then, adding features made each row much wider. Within each batch I used a hash of the customer ID to split scoring into another 16 groups. Splitting by customer kept all of one person’s candidates together, so I could pick their best 12 immediately.

I wrote those 12 IDs per person to compressed Parquet files and discarded the working tables. During [training](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/experiments/final_v2_training.py#L388-L429) the expensive moment was different. LightGBM builds its own dataset, so I released the original table once the model had its copy.

The [completed prediction run](https://github.com/Stanley-Chow/hm-2stage-recommender#7-scalable-final-inference) peaked at 18.5 GiB of RAM. I used recent bestsellers for 9,699 customers who needed a fallback. The submission scored 0.03117 on Kaggle’s public leaderboard and 0.03116 on the private one.

If I ran the project again, the first report I’d print would be a count. For each search, how often did its suggestions appear on the shortlist, in the training sample and in the final 12? I’d check those counts before touching the model.

[Explore the code](https://github.com/Stanley-Chow/hm-2stage-recommender) · [Read the sampler](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/src/recsys/hm/ranking/sampling.py) · [Inspect the purchase data](https://github.com/Stanley-Chow/hm-2stage-recommender/blob/main/notebooks/hm/01_eda.ipynb)

<p class="post-credit">Cover photograph of <a href="https://commons.wikimedia.org/wiki/File:H_%26_M_-_Store_%2851396227419%29.jpg">H&amp;M in New York</a> by ajay_suresh · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · Cropped for display</p>
