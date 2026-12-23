---
title: "Notes on Wang Shusen’s Recommender Systems Lectures"
date: 2026-10-01
lang: en
kind: "Study notes"
summary: "I’d start with Wang Shusen’s overview, then put the lectures aside long enough to build a small recommender. Here are my notes and a first experiment."
topic: "Recommendation"
next_post: hm-recommendation-system-writeup
published: true
jumps:
  - [stages, Four stages]
  - [objectives, Business goals]
  - [diversity, Re-ranking]
  - [experiment, Try it]
feature_order: 6
preview: notes
notes_pdf: /files/blog/stanley-chow-recommendation-system-study-notes-zh.pdf
---

[Wang Shusen’s lectures](https://github.com/wangshusen/RecommenderSystem) are where I’d send a friend who wants to learn how online stores recommend products. The videos are in Chinese, with slides and links to both YouTube and Bilibili. I kept [my own notes in Chinese]({{ page.notes_pdf | relative_url }}) as I went along. The PDF runs to 55 pages, so I’d use it as a reference.

The part I’d read first is the overview. It explains why a shop might need several models just to fill one row on its homepage.

Suppose you’ve bought a coffee grinder. Tomorrow the shop has six spaces to fill. Another grinder would be an easy match. You might get more use out of a bag of beans. And even if you’d happily buy any of six different bags, you might like to see a filter or a set of scales as well.

That small decision is a good introduction to machine learning in business. The shop has a large catalogue, a moment to respond and a reason to care about what happens after a click.

## Six spaces on a page
{: #stages }

In a traditional recommender, the work often falls into four stages. Here’s how I’d think about them for the coffee order.

<ol class="course-steps">
  <li><strong>Retrieval</strong><span>Find products that other grinder buyers went on to order. Add a few popular items from the coffee aisle.</span></li>
  <li><strong>Coarse ranking</strong><span>Use a cheap score, such as how often an item was bought with a grinder, to trim the list.</span></li>
  <li><strong>Fine ranking</strong><span>Use each shopper’s history to score the remaining items. A shopper who orders paper filters every month may be due for another packet.</span></li>
  <li><strong>Re-ranking</strong><span>Look at the six products together. If four are almost identical, give one of those places to something else.</span></li>
</ol>

I like this example because it gives you somewhere to look when a recommendation seems odd. If the filters never made the first list, changing the final order won’t help.

## What counts as a good recommendation?
{: #objectives }

On [page 21 of my notes]({{ page.notes_pdf | relative_url }}#page=21), I drew the path from an impression to a purchase. Suppose an order goes through a click and a basket. The chance of an order per impression is the chance of a click, times the chance of adding to the basket given a click, times the chance of paying given that addition.

Imagine a grinder advert gets a click on 10% of impressions. Of the people who click, 5% add it to their basket and half of those pay. That’s 25 orders per 10,000 impressions. Paper filters might attract only half as many clicks. If 20% of those clicks lead to a basket and half of those to payment, that’s 50 orders. A model trained on clicks has every reason to put the grinder first.

The shop might still prefer the grinder. If a grinder earned twice as much profit per sale as a pack of filters, the two offers would earn the same total profit in this example. Until someone says what the shop is trying to achieve, arguing about which model to fit is premature.

## Why the second bag loses its place
{: #diversity }

Suppose the first slot already contains a bag of beans. The next highest score belongs to another roast. One way to choose the second slot is [maximal marginal relevance](https://github.com/wangshusen/RecommenderSystem/blob/main/Slides/06_Rerank_02.pdf), on [page 39 of my notes]({{ page.notes_pdf | relative_url }}#page=39).

Start with a relevance score and subtract a penalty for similarity to the most similar product already on the page. The weight <var>λ</var> tells you how much to trust the original score. I’ve used made-up numbers so you can do the calculation by hand.

<figure class="news-figure">
  <h3>Which item gets the second slot?</h3>
  <p>Score = λ × relevance − (1 − λ) × similarity</p>
  <table aria-label="Worked example of maximal marginal relevance">
    <thead><tr><th>Item</th><th>Relevance</th><th>Similarity</th><th>Score at λ = 0.75</th></tr></thead>
    <tbody>
      <tr><th>Second roast</th><td>0.90</td><td>0.96</td><td>0.435</td></tr>
      <tr><th>Filters</th><td>0.78</td><td>0.12</td><td>0.555</td></tr>
    </tbody>
  </table>
  <figcaption>At λ = 1 the roast wins on relevance. At 0.75, the larger penalty on the roast moves the filters ahead.</figcaption>
</figure>

Where do the two scores cross? The roast gains 0.12 in relevance and loses 0.84 in similarity. The two effects cancel when 0.12<var>λ</var> equals 0.84(1 − <var>λ</var>), or <var>λ</var> = 0.875. For the third slot, start again. The filters now count when calculating similarity. That’s why you can’t apply this penalty once and sort the whole catalogue.

## A first experiment
{: #experiment }

Try the [H&M purchase data](https://www.kaggle.com/competitions/h-and-m-personalized-fashion-recommendations/data). Keep the final week unopened. Use the second-to-last week to compare two lists, building both from earlier purchases. First, give everyone the same 12 items, the bestsellers from the week before the comparison. Among customers who shopped in the comparison week, count how many bought at least one of your picks.

Now start each list with the shopper’s most recent purchases, up to 12 distinct items. Fill any gaps with bestsellers, skipping duplicates. Keep the week, customers and scoring rule the same. Did the personalised list help? Split the result by how much shopping history each customer had. That’s where I’d expect the comparison to get interesting.

Pick one customer both lists missed and look up what they bought. Would you have found it by looking at what other buyers of the same clothes went on to buy? That’s a good time to return to Wang’s lecture on item-based collaborative filtering.

Now extend each list to 50 items. Give the item in position <var>r</var> a relevance score of (50 − <var>r</var>)/49. That gives the first item a score of one and the last a score of zero. For similarity, use one for garments in the same product group and zero otherwise. Build a fresh top 12 for each of three values of <var>λ</var> (1, 0.9 and 0.75). Record the fraction of active customers with a hit in the first 12 and the average number of distinct product groups per list.

A higher group count can mean a better assortment. It can also mean you’ve displaced a useful second T-shirt. Look at the customers whose only hit disappeared. Pick your setting now. Move the cut-off forward a week, rebuild the lists and compare your choice with the bestseller list once on the final week. Even a convincing offline result still leaves the business question for a live test. Would people buy more if they actually saw the new order?

I used a larger version of this exercise in [my H&M project](/blog/hm-recommendation-system-writeup/). The most useful thing I learnt came from looking at the items my model had been allowed to choose from.
