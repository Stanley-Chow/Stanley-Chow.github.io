---
title: "Flight Prices: What Drives the Last-Minute Premium?"
date: 2026-12-15 11:38:00 +0800
lang: en
kind: "Data analysis"
topic: "Data"
feature_order: 2
preview: flight
header:
  image: flight-prices-indigo.jpg
project: flight-price-prediction
project_label: "Flight prices"
next_post: hm-recommendation-system-writeup
summary: "We looked at 300,153 flight listings in India. The biggest percentage rise and the biggest hit to a passenger’s wallet came in different cabins."
published: true
jumps:
  - [calendar, Booking time]
  - [premium, The premium]
  - [accuracy, Prediction errors]
---

A week before departure, what should a flight from Delhi to Mumbai cost? Even a rough answer ought to start with a question about the seat. Across the six Indian cities our team studied, the median Business fare was ₹53,164. The median Economy fare was ₹5,772.

The gap was so wide that I tried running the problem backwards. I hid the cabin labels and gave a logistic regression just the fare and the length of the journey. It picked the right cabin for 59,786 of the 60,031 listings I’d set aside, an accuracy of 99.6%.

I wanted to know how much more a passenger could expect to pay for booking late. Our estimates ranged from a 23.5% increase in Business to 156.6% in Economy. The hard part was working out how much of the rise might simply reflect which seats were still on sale.

## What a calendar can tell you
{: #calendar }

Our [EaseMyTrip data](https://www.kaggle.com/datasets/shubhambathwal/flight-price-prediction) covered six airlines and 30 routes, counting the two directions separately. I began by setting most of that information aside. How much could I tell about a fare just from the number of days to departure?

I fitted six curves, from a straight line to a sixth-degree polynomial. I split the training data into five parts and took turns leaving one out to see how well each curve predicted the missing fares. The most flexible curve had the smallest average squared error. On the separate test set, it still explained just 1.2% of the variation in prices.

Every curve had the same handicap. It had to quote the same fare for every flight leaving in a week. Once I added the route, carrier, cabin and journey time, a simpler quadratic model explained 93.2% of the variation. It could give each cabin a different starting price and let the slope of the price curve vary by cabin too.

Even the number of stops, which I left out of that regression, tells you something about the mix of trips.

{% include fare-observed.html %}

At the median, a one-stop Economy ticket cost ₹2,406 more than a nonstop ticket. It would be odd to call that a fee for changing planes. A passenger on a connecting flight might be going farther, between cities with few direct flights.

The same problem crops up when comparing booking dates. We had 4,571 Economy listings 25 days before departure and only 1,661 the day before. Suppose the cheapest seats sold out overnight. The next morning’s median could be higher even if the airline hadn’t changed any of its fares.

{% include flight-curves.html %}

The striking move came a fortnight before departure. With 16 days to go, the median Economy fare was ₹5,772. With 14 days to go it was ₹9,178, a jump of 59%. The Business median was ₹53,164 on both days.

How much of that rise would we still see if we could price the same list of trips every day?

## One list of trips, 49 sets of prices
{: #premium }

I trained an XGBoost model on the route, carrier, cabin, number of stops, journey time, departure and arrival windows, and days left to book. A tree in the model could split Economy and Business tickets into separate groups, then pick a different threshold for each group. I didn’t have to choose a two-week cut-off in advance.

I fitted the model to the logarithm of the fare. On that scale, doubling a ₹5,000 fare is as big a move as doubling a ₹30,000 one. That kept an error of the same proportion on a pricey Business ticket from dominating the fit.

There’s a catch when converting back to rupees. Imagine two equally likely fares of ₹4,000 and ₹9,000. Their average is ₹6,500. The average of their logarithms converts back to just ₹6,000, the square root of ₹4,000 times ₹9,000. So I treat the figures below as averages of the model’s quotes. They can fall short of what travellers would pay on average.

Take the 41,316 Economy listings in the test set. I asked the model to price every one of them as if departure were 25 days away. I repeated the exercise for each of the other 48 days, changing only the time left to book. That gave me just over two million quotes for Economy alone.

For each day, I converted the individual quotes back to rupees and averaged them. The resulting curve shows what statisticians call *partial dependence*. It holds the mix of trips steady across the whole curve. It also means asking the model to quote fares on days when some of those trips may have been sold out.

I gave each day equal weight. The 11 daily averages from 20 to 30 days out came to ₹5,108.27. The last three averaged ₹13,110.10. Divide the extra ₹8,001.83 by the early fare and the Economy premium comes to 156.6%.

{% include fare-comparison.html %}

For Business the extra cost was about ₹12,100. That would hurt a travel budget more, but on a starting fare of ₹51,521 it was a rise of just 23.5%.

Switch to routes and the destination matters too. Among the ten routes with the most listings in our test data, the estimated premium was 58.1% from Bangalore to Delhi and 35.3% from Bangalore to Mumbai.

The airline figures are trickier. AirAsia’s 204.2% increase put its late fare at ₹9,267, still well below Air India’s early fare of ₹22,007. Every AirAsia listing was Economy. Air India also sold Business seats. Holding each airline’s mix fixed over time still leaves you comparing two different baskets of tickets.

## The price of a bad guess
{: #accuracy }

For a separate test, our team asked five models to estimate fares directly in rupees. This time we included the flight code. We used 192,097 listings for training, 48,025 for validation and 60,031 for the final comparison, all from the same collection period.

{% include fare-models.html %}

If I had to cover every rupee of error, I’d pick the random forest. Its average miss was ₹974, about ₹178 less than XGBoost’s. If a few very large misses were especially costly, I’d pick XGBoost. It did best on root mean squared error, which gives those misses more weight.

For a passenger looking at a fare today, the harder question is whether to wait. I’d want to follow the same departures over time, record when seats disappeared and test a booking rule on a later set of flights. A rule that saves money on the tickets still available next week can look excellent until you count the passengers who had to find another flight.

I ran the first two experiments on cabin classification and booking time. The [notebook](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/notebooks/flight_price_analysis.ipynb) includes the calculations. The [premium estimates](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/pricing_premiums.csv) and [team benchmark](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/model_comparison.csv) are available as CSV files.

<p class="post-credit">Cover photograph by <a href="https://unsplash.com/photos/indigo-airplane-ascending-against-a-clear-blue-sky-Tiq5_bnYL1s">Tanvir Hasanat Rahat</a> on <a href="https://unsplash.com/license">Unsplash</a>.</p>
