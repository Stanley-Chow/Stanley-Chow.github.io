---
title: "Flight Prices: Estimating the Last-Minute Premium by Cabin Class"
date: 2026-12-15 11:38:00 +0800
lang: en
kind: "Project write-up"
topic: "Data"
header:
  image: flight-prices-sunset.jpg
project: flight-price-prediction
project_label: "Flight prices"
next_post: tiger-product-codes
summary: "For a last-minute ticket, the answer changes depending on whether you count rupees or percentages."
published: true
---

Our Economy fares rose faster in percentage terms, but the extra rupees were larger in Business. I’d have given two different answers to “Which cabin gets more expensive when you book late?” depending on which column I looked at first.

The chart switches between those two ways of reading the same modeled comparison. Neither follows an individual flight’s actual price over time.

{% include fare-comparison.html %}

## Two ways to read a receipt

For Economy, our model put the early fare at about ₹5,108 and the late one at ₹13,110. That’s an extra ₹8,002 on a ticket that cost just over ₹5,000 to begin with. Divide the difference by the early fare and you get a 157% increase.

Business went from ₹51,520.60 to ₹63,619.17. That’s an extra ₹12,099 after rounding. As a share of the much larger starting price, it comes to just 23%.

If I were submitting an expense claim, I’d care about the extra rupees. If I were comparing how sharply fares change across ticket classes, I’d start with the percentages.

## Where those prices came from

Our team worked with 300,153 domestic flight listings across six Indian cities. I wrote the code for the first two experiments. For the second, I wanted to see how prices changed as departure approached.

A straight average runs into an awkward question. What if the flights left for sale two days before departure happen to include more expensive routes?

We used a partial dependence plot. Take an Economy listing, keep its airline, route and other details fixed, and tell the model there are 25 days left. Then try two days. Repeat across the same set of listings and you have a comparison in which the mix of flights stays put.

We trained XGBoost on log prices, so I converted each prediction back to rupees before averaging. I then compared days 20–30 with the final three days, separately for each class.

Those two prices are estimates for a fixed mix of listings. Following a single flight and recording its actual price every morning would answer a different question.

## Follow one estimate from model to rupees

For each listing in a cabin class, copy the observed route, airline and other model inputs. Set the days-to-departure input to a value in the early window and predict log fare. Convert that individual prediction back to rupees before averaging. Repeat over the late window using the same reference listings. This order matters: exponentiating the average log prediction would instead summarize the predictions on a geometric scale.

| Cabin | Modeled early fare | Modeled late fare | Increase in rupees | Increase relative to early fare |
| :--- | ---: | ---: | ---: | ---: |
| Economy | 5,108 | 13,110 | about 8,002 | about 157% |
| Business | 51,521 | 63,619 | about 12,099 | about 23% |
{: .study-table }

The ranking flips because Business starts from a much higher price. The notebook is useful for seeing how the estimates were constructed; the table is not evidence of what would happen if the same passenger delayed a booking.

## What I would test next

Holding the route mix fixed solves one problem, but it doesn't create observations that weren't in the data. If a particular route has plenty of early listings and almost no late ones, the late estimate relies more heavily on the model. I'd first repeat the calculation on routes with enough observations in both windows, then check whether the reversal holds route by route or mostly comes from averaging them. For forecasting new dates I would also use a chronological split; the project's random-row split answers a different question.

The [two rows of fares](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/pricing_premiums.csv) are at the top of the results file. The [notebook](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/notebooks/flight_price_analysis.ipynb) shows how we drew the curves.

<p class="post-credit">Cover photograph by <a href="https://commons.wikimedia.org/wiki/File:Sunset_from_a_plane_(Unsplash).jpg">Paul-Vincent Roll</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p>
