---
title: "TIGER on Amazon Beauty: What Fits in a Code?"
date: 2026-12-15 11:37:00 +0800
lang: en
kind: "Case study"
topic: "Recommendation"
feature_order: 5
preview: tiger
jumps:
  - [model, How TIGER works]
  - [controls, Testing the codes]
  - [time-split, SASRec comparison]
  - [new-items, New products]
header:
  image: tiger-amazon-beauty.png
  alt: "A cartoon tiger looks into an Amazon box filled with skincare products."
project: amazon-beauty-tiger
project_label: "Amazon Beauty · TIGER"
next_post: learning-recommendation-systems-with-wang-shusen
summary: "Three recommenders, the same three product IDs, and three different answers. I wanted to know when generating a product code helps and when it gets in the way."
published: true
---

I sent a short review history to [the recommendation service I built](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/examples/m5_inference.json). A search by product description put a liquid eyeliner first. A model trained on sequences of product IDs chose grapefruit body lotion. My version of TIGER suggested a Maybelline concealer.

I’d made up the history to check the service, so there was no customer to tell me who was right. But there was a telling detail in the response. The search by description recognised all three products. The two trained models recognised only two. I wanted to know what a model could do with a product it had never seen in training.

## How do you ask for a product?
{: #model }

In [my H&M system](/blog/hm-recommendation-system-writeup/), nine searches put clothes on a shortlist. A second model ranked them. If a shirt missed the cut, the ranker had no way to bring it back.

I wanted to see whether a model could learn to do the search itself. In Amazon Beauty, I had a sequence of products someone had reviewed. The task was to find the next one. [TIGER](https://arxiv.org/abs/2305.05065) offers an unusual way to answer. It generates a short code, one number at a time, and looks up the product at the end.

Why bother when every product already has an ID? Suppose two conditioners each have a handful of reviews. Their Amazon IDs give the model no reason to connect them. Give them codes with a common beginning and a review of either bottle can teach the model when to predict that beginning. The risk is that it may learn the right beginning very well and still struggle to tell the bottles apart.

## Building the dictionary

I adapted the paper’s approach for a smaller experiment. A frozen MiniLM encoder turns each product’s title, brand, categories and description into 384 numbers. It never reads the customer’s review or star rating. A second encoder compresses that vector to 32 numbers, which I call <var>z</var>.

The next step is much like making change. Find the closest vector in a learned dictionary, subtract it, then use a second dictionary to describe what’s left. Do that three times. The three dictionary positions form the prefix.

<figure class="news-figure">
  <h3>What the second lookup sees</h3>
  <p>A two-dimensional illustration of residual quantization</p>
  <table aria-label="Example of a three-stage residual quantizer">
    <thead><tr><th>Step</th><th>Input</th><th>Closest vector</th><th>Remainder</th></tr></thead>
    <tbody>
      <tr><th>1</th><td>(7, 5)</td><td>(6, 3)</td><td>(1, 2)</td></tr>
      <tr><th>2</th><td>(1, 2)</td><td>(1, 1)</td><td>(0, 1)</td></tr>
      <tr><th>3</th><td>(0, 1)</td><td>(0, 1)</td><td>(0, 0)</td></tr>
    </tbody>
  </table>
  <figcaption>In this example the three vectors add up to the input exactly. In the trained model the remainder can be nonzero. The code stores the position of each vector in its own dictionary.</figcaption>
</figure>

The [quantizer](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/src/beautyrec/rqvae.py) learns to reconstruct the original product description vector from the sum of those three choices. Picking the nearest neighbour is a discrete operation. During training I pass the reconstruction gradient back through that choice as if it were an identity map. Separate loss terms pull the selected vectors towards their inputs and discourage the encoder from drifting too far away.

Two products can still land on the same three numbers. A fourth token gives each product its own address.

<figure class="news-figure code-example">
  <h3>Two bottles, one prefix</h3>
  <div class="code-fork">
    <span>Shared prefix</span><span>Last token</span><span>Product</span>
    <b>3 · 9 · 5</b><i>1</i><strong>Shampoo</strong>
    <i>2</i><strong>Conditioner</strong>
  </div>
  <figcaption>Illustrative codes. The first three positions come from the product text. The last one breaks a tie.</figcaption>
</figure>

## Finding the right ending

I freeze the codes before training the recommender. The Transformer reads the latest 20 supported products in order. With four tokens per product and two boundary markers, that’s at most 82 input tokens.

During training, I give the decoder the correct beginning and ask for the next token. For the conditioner above, after seeing 3, 9 and 5, it should predict 2. A causal mask hides later tokens. The loss is the average cross-entropy across the four decisions and an end marker. A better reconstruction of the product text doesn’t automatically make any of those guesses easier.

At recommendation time there’s nobody to supply the beginning. Taking the likeliest number at every step is tempting. Imagine two possible starts with probabilities 0.6 and 0.4. If their best endings have conditional probabilities 0.3 and 0.8, the best complete scores are 0.18 and 0.32. The weaker start wins.

My [beam search](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/src/beautyrec/batched_decoding.py) keeps up to 200 unfinished paths. A tree of catalogue codes, called a trie, tells it which extensions exist. Before pruning, I remove branches where every remaining product has already been reviewed, even if that review is older than the 20 the model reads.

I add up log probabilities along the path, including the end marker. There’s a small trap here. If a branch has only one legal ending and I rescale its probability to one, I give that branch a free pass. I compute probabilities over the full vocabulary first, then discard the illegal moves.

## Were the codes doing any work?
{: #controls }

My first control was to shuffle complete codes among products and retrain. Every product still had a unique code. What disappeared was the connection between a product’s description and its neighbours on the tree.

In the [2014 Beauty experiment](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m3_results.md), I held back each user’s last review for testing and the preceding one for validation. Among 22,225 eligible test users, the actual next product appeared in the first 100 results about 16.2% of the time with the learned codes and 6.26% with shuffled codes. A simpler set of codes made by repeatedly clustering the descriptions scored 16.54%.

Shuffling also changes how often the model sees each token, so it’s an imperfect control. Even so, I’d have found it hard to argue for a more elaborate quantizer on those figures. The much larger difference was between keeping and breaking the link to product text.

## Giving the model more room

With 16 choices at each of three steps, 12,068 products had to share 4,096 possible prefixes. In a [separate paired experiment](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_numeric_tables.md) I doubled the choices at each step. I reserved the same vocabulary size for both Transformers so that each had 704,931 parameters.

<figure class="news-figure">
  <h3>A harder start and an easier finish</h3>
  <p>Amazon Beauty 2014 · averages across three paired runs</p>
  <table aria-label="Comparison of the two codebooks">
    <thead><tr><th>Measure</th><th>16 choices</th><th>32 choices</th></tr></thead>
    <tbody>
      <tr><th>Products sharing a prefix</th><td>93.9%</td><td>62.5%</td></tr>
      <tr><th>First token correct</th><td>30.0%</td><td>22.9%</td></tr>
      <tr><th>Last token correct, given prefix</th><td>36.5%</td><td>65.0%</td></tr>
      <tr><th>Test Recall@100</th>{% for row in site.data.tiger_recall offset:1 %}<td>{{ row.percent }}%</td>{% endfor %}</tr>
    </tbody>
  </table>
  <figcaption>The middle rows are diagnostics on 1,000 validation examples per run. The last row measures complete recommendations on the 22,225 test users. <a href="https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_results.json">Unrounded results</a></figcaption>
</figure>

The larger dictionary found the right item for about 18 more people per thousand, a gain of 1.79 percentage points before rounding. It won all three pairs. It also trained longer, reaching 20 rounds each time, while the smaller version stopped after 14 to 18. Fewer ties are a plausible part of the explanation. They weren’t the only thing that changed.

I also checked whether the search was throwing away good answers. In one run I found 22 cases out of 1,000 where a missed target actually scored above the product in 200th place. [Doubling the beam](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_results.md#approximate-search) removed all 22 detected errors. It added just one hit in the top 100. Recovering a product that belongs in 150th place improves the search without changing the number I was watching.

## A different test for 2023
{: #time-split }

A last-review split gives each person a different cut-off date. An online shop has to train on the past and make recommendations for everyone on the same day. I switched to the [2023 Beauty and Personal Care data](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m5_data_card.md), built the training set from reviews before 2022 and chose model settings on 2022 activity. I selected 50,000 people who had each left at least five reviews in the training catalogue before 2022.

I froze their histories on 1 January 2023. For each person, I took the first product they reviewed through September that they hadn’t reviewed before. That gave me 5,371 people to make predictions for. Only then did I check whether the product was in the catalogue.

A lipstick can be new to one reviewer and have years of reviews from other people. In 2,252 cases the product was new to the reviewer but already in the training catalogue.

Another 200 were new to the catalogue too. I’d added them to the index because their first review anywhere in the data appeared in 2022. I used that date as a rough guide to availability. The descriptions come from a 2023 snapshot, so I can’t tell exactly what a shopper would have read at the time.

The remaining 2,919 targets fell outside even that expanded index. Skipping ahead to the next product I could recommend would have hidden over half the problem.

I compared the generator with SASRec on the 2,252 targets both could reach. Both use review histories. SASRec learns an embedding for each product ID and scores the entire training catalogue with one matrix multiplication. My generator searches for codes one step at a time.

<figure class="news-figure">
  <h3>Three ways to pick the next product</h3>
  <p>First new review per person · Amazon 2023, familiar products only</p>
  <table aria-label="2023 recommendation methods on the same 2252 targets">
    <thead><tr><th>Method</th><th>Recall@20</th><th>Recall@100</th><th>MAP@20</th></tr></thead>
    <tbody>
      <tr><th>Popularity</th><td>2.00%</td><td>5.37%</td><td><strong>0.99%</strong></td></tr>
      <tr><th>TIGER-style</th><td><strong>2.92%</strong></td><td>6.85%</td><td>0.92%</td></tr>
      <tr><th>SASRec</th><td>2.87%</td><td><strong>7.99%</strong></td><td>0.72%</td></tr>
    </tbody>
  </table>
  <figcaption>Mean scores across three seeds. All three methods searched the same catalogue of 38,336 products, excluding earlier reviews. <a href="https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m5_results.md">Results and paired comparisons</a></figcaption>
</figure>

For a second model that needs 100 candidates to sort, I’d start with SASRec. At 20 suggestions the two learned models were almost level. Give extra credit to the first few positions, though, and the popularity list was surprisingly hard to beat. With one correct product, MAP@20 gives a first-place hit a score of one, a twentieth-place hit 0.05 and anything lower zero.

The smaller model also took longer to run. Despite having about 712,000 parameters to SASRec’s 5.17 million, the generator took 11.11 ms per request against 1.33 ms on the same GPU after warm-up. Each round of decoding has to wait for the previous one. Those times cover retrieval, excluding text encoding and network overhead.

## The third item in the request
{: #new-items }

Back to the product my trained models didn’t recognise. In this implementation, a new product has neither a trained ID embedding nor a leaf on the generator’s search tree. Having a description gives me a way to search for it, but it doesn’t put it on either model’s list.

I tried a second route. I averaged a person’s recent product vectors, searched by cosine similarity and merged the first 200 results with the trained model’s top 200. Each branch contributed 0.5 / (60 + rank), with no contribution for an absent item.

That rule quietly favours agreement. A new product ranked first by text alone gets 0.5/61, or 0.0082. A familiar item ranked 50th on both lists gets 1/110, or 0.0091. The fiftieth choice beats the first.

Of the 200 new targets, text search alone found two in the top 100. The merged list found one. It’s a small count, but it gives me a precise next experiment. I’d reserve a few places for new products and measure how many familiar hits those places cost, on a fresh period of reviews.

[Run the example locally](https://github.com/Stanley-Chow/tiger-recommendation#quick-start) · [Model and decoding notes](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/model.md) · [Evaluation protocol](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m5_protocol.md)
