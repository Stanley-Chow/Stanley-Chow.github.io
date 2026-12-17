---
title: "Hull Tactical: No Peeking at Tomorrow’s Price"
date: 2026-12-15 11:33:00 +0800
lang: en
kind: "Work in progress"
topic: "Data"
status: Ongoing
project: hull-tactical-market-prediction
project_label: "Hull Tactical"
next_post: last-minute-fares
summary: "I can replay a trading day from 2020. Now I’m logging each forecast before the next price comes in."
published: false
---

It’s easy to write “I would have done this on Monday” when it’s already Friday. I wanted a version of my market project where I couldn’t do that.

I started with a [write-up from the Hull Tactical competition](https://www.kaggle.com/competitions/hull-tactical-market-prediction/writeups/4th-place-technical-model-no-learning-short-te). It got me interested in a distinction that’s easy to miss when you look at a single performance chart. How much came from the forecast, and how much came from the rule that turned it into a position?

## A comparison I can explain

I built two versions of a ridge regression model to forecast the next day’s return on SPY, an S&P 500 fund, above the return on cash.

The first uses the fund’s price history, trading volume and dividends. The second gets those same inputs plus 94 market indicators. Both face the same trading and borrowing costs. That gives the extra data something quite specific to beat.

I compared them over 1,489 historical decisions. For each one, I could go back and check which observations would have been available at the time. There’s one thing I can’t undo, though. I already know roughly what happened in those years.

## The entry I can’t fill in yet

For the next part I’ve fixed the rules in advance. I’m logging 252 decisions in a paper trading test, without placing real trades. Here’s what goes into each entry.

<figure class="blog-visual">
  <div class="paper-log">
    <div><span>Before the trade</span><span>Record the available data and the forecast.</span></div>
    <div><span>Next market open</span><span>Apply the position rule on paper.</span></div>
    <div><span>Following open</span><span>Fill in the return and account for costs.</span></div>
  </div>
  <figcaption>One decision in the paper test. The last row has to stay blank until the next observation arrives.</figcaption>
</figure>

If I get a better idea tomorrow, I can write it down for a separate experiment. Changing this one halfway through would leave me wondering which version I’d actually tested.

I’ll be able to report what happened once the observations are in. For now, the useful thing about this exercise is that every forecast has a timestamp.
