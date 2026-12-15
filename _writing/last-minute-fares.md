---
title: "Flight Prices: Who Pays More for Booking Late?"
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

Say you need to book a flight for the day after tomorrow. How much more would you pay than if you’d booked three weeks ago?

In our flight project, I compared the last-minute premium in Economy and Business. Try switching the chart to rupees and watch which bar is longer.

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

The [two rows of fares](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/pricing_premiums.csv) are at the top of the results file. The [notebook](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/notebooks/flight_price_analysis.ipynb) shows how we drew the curves.

<p class="post-credit">Cover photograph by <a href="https://commons.wikimedia.org/wiki/File:Sunset_from_a_plane_(Unsplash).jpg">Paul-Vincent Roll</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p>
