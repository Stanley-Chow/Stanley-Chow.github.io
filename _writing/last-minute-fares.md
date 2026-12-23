---
title: "Flight Prices: What Drives the Last-Minute Premium?"
date: 2026-12-15 11:38:00 +0800
lang: en
kind: "Data analysis"
topic: "Data"
feature_order: 2
preview: flight
header:
  image: flight-prices-sunset.jpg
project: flight-price-prediction
project_label: "Flight prices"
next_post: hm-recommendation-system-writeup
summary: "Booking time alone explained just 1.2% of the variation in fares. So why did our model put the last-minute premium for Economy at 157%?"
published: true
---

A flight leaves Delhi for Mumbai in two days. How much should a ticket cost? Before quoting a price, I’d want to know whether the seat is in Economy or Business.

Our team studied 300,153 domestic flight listings in India. We asked two questions. How well can we price a ticket from its characteristics? And if we keep those characteristics fixed, how does the estimate change as departure draws closer?

## What separates cheap and expensive tickets?

The [EaseMyTrip data](https://www.kaggle.com/datasets/shubhambathwal/flight-price-prediction) covered six airlines and 30 directional routes between Delhi, Mumbai, Bangalore, Chennai, Kolkata and Hyderabad. The median Business listing cost ₹53,164, more than nine times the Economy median of ₹5,772.

| Observed median | Nonstop | One stop | Two or more |
| :--- | ---: | ---: | ---: |
| Economy | ₹3,531 | ₹5,937 | ₹8,012 |
| Business | ₹27,864 | ₹54,608 | ₹68,743 |
{: .study-table }

Even within Economy, the median one-stop fare was ₹2,406 higher than the nonstop fare. It would be easy to read that as a fee for a connection. The two columns also contain different routes, carriers and journey lengths. A connection can be a clue that we’re comparing different trips.

I first fitted a polynomial regression using only days to departure. It explained 1.2% of the variation in held-out fares. A second regression that also knew the route, airline, cabin and duration explained 93.2%. Those four details changed what the model could tell apart. They let it distinguish a short Economy flight from a long Business itinerary even when both left on the same day.

## When do fares start to rise?

{% include flight-curves.html %}

Look at the two-week mark. From 25 days out to 14 days out, the Economy median went from ₹4,979 to ₹9,178. The Business median barely moved, from ₹52,287 to ₹53,164. Its sharpest rise came closer to departure.

These are snapshots of tickets on offer. If the cheaper nonstop flights sell out, the median can rise even when no individual fare changes. I wanted to see how much of the pattern remained when the mix of flights stayed the same.

## Estimating the last-minute premium

For the second experiment, I fitted an XGBoost model to log fares. It used route, airline, cabin, stops, duration, departure and arrival windows, and days to departure.

I took each held-out listing and asked the model to price it 49 times, once for every day from 49 days ahead to the day before departure. Only the number of days changed. I converted each prediction back to rupees before taking the average, so an expensive ticket counted at its full rupee value.

This is a **partial dependence** calculation. Within each group I averaged the daily estimates over two windows, 20–30 days ahead and the final three days. I divided the difference by the early fare to get the percentage premium.

{% include fare-comparison.html %}

### Cabin changes the answer

The estimated Economy fare rose from ₹5,108 to ₹13,110. That’s an extra ₹8,002 on a relatively small base. Business added more in cash, ₹12,099, but its starting price was already ₹51,521. For a travel budget, the larger expense was in Business. For someone comparing the increase with the original ticket price, Economy saw the larger jump.

### Direction matters, even between the same cities

Among the ten busiest routes in the sample, Bangalore to Delhi had the largest estimated premium at 58.1%. The reverse journey came in at 55.4%. From the same starting city, Bangalore to Mumbai came in at 35.3%. A single national average would hide that spread.

### The airline comparison mixes different products

AirAsia had the largest percentage increase, 204.2%. Its modeled late fare of ₹9,267 was still below Air India’s early fare of ₹22,007. Every AirAsia listing in our sample was Economy, while Air India and Vistara supplied all 93,487 Business listings. Each airline’s mix stays fixed over time, but the mix differs across airlines. A direct comparison of airline pricing policies would need the same cabin and route on both sides.

## How well could we predict a listed fare?

In a separate team benchmark we predicted fares directly in rupees and included the flight code. We compared five models on the same 60,031 held-out listings from the collection period. The table reports errors in rupees. Lower values are better for both error measures.

| Model | RMSE | MAE | R² |
| :--- | ---: | ---: | ---: |
| XGBoost | ₹2,319 | ₹1,152 | 0.9896 |
| Random forest | ₹2,433 | ₹974 | 0.9885 |
| Polynomial PCR | ₹4,865 | ₹3,133 | 0.9541 |
| Polynomial ridge | ₹6,086 | ₹4,176 | 0.9281 |
| Linear PCR | ₹6,661 | ₹4,544 | 0.9139 |
{: .study-table }

The choice depends on what a mistake costs. Random forest had the lowest mean absolute error (MAE), so it missed by fewer rupees on average. XGBoost led on root mean squared error (RMSE), which gives more weight to large misses. Both outperformed the two principal component regression (PCR) models, which compressed the inputs before fitting the regression.

## What booking time tells us

Days to departure told us very little about the price of an arbitrary ticket. Once we knew what kind of ticket we were looking at, the model showed a substantial late premium, especially in Economy. To answer whether a particular passenger would save money by buying today, we’d need to follow the same fare over time.

## Data and calculations

I implemented Experiments 1 and 2 and interpreted the pricing results in Experiment 2. The [analysis notebook](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/notebooks/flight_price_analysis.ipynb) includes the regressions and partial dependence calculations. The [premium estimates](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/pricing_premiums.csv) and [model comparison](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/model_comparison.csv) contain the unrounded figures.

<p class="post-credit">Cover photograph by <a href="https://commons.wikimedia.org/wiki/File:Sunset_from_a_plane_(Unsplash).jpg">Paul-Vincent Roll</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></p>
