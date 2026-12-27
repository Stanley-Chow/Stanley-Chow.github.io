---
layout: portfolio-page
portfolio_shell: true
lang: en
title: "CarCompare"
permalink: /projects/carcompare/
description: "A four-person Flask and MySQL project for comparing cars. Watch the demo and explore how the review section handles concurrent requests."
back_url: /projects/#carcompare
back_label: All projects
eyebrow: COMP 3278 · Team of four · Flask and MySQL
intro: "How much better is the fuel economy of a Honda Accord Hybrid than its Sport trim? We built CarCompare so you can put the two side by side, save a shortlist and read what other drivers think."
author_profile: false
---

<figure class="car-demo">
  <video controls playsinline preload="none" width="1920" height="1080" poster="{{ '/assets/media/carcompare/poster.jpg' | relative_url }}" aria-label="Comparing two cars and posting a review in CarCompare" aria-describedby="car-caption">
    <source src="{{ '/assets/media/carcompare/demo.mp4' | relative_url }}" type="video/mp4">
    <p><a href="{{ '/assets/media/carcompare/demo.mp4' | relative_url }}">Open the demo video</a></p>
  </video>
  <figcaption id="car-caption">Two-minute demo with on-screen captions and no audio. The cars come from <a href="https://www.fueleconomy.gov/feg/download.shtml">FuelEconomy.gov</a>. The drivers and reviews are fictional.</figcaption>
  <details>
    <summary>Follow the demo in text</summary>
    <p><strong>0:00</strong> A driver searches for a 2025 Honda Accord and compares two hybrid versions. Their combined fuel economy ratings are 48 and 44 miles per gallon.</p>
    <p><strong>0:34</strong> The driver writes a review and rates the car in eight categories. The demo shows the database saving the review and its scores together.</p>
    <p><strong>0:51</strong> A second driver marks the review as helpful and asks about the price.</p>
    <p><strong>1:06</strong> The author opens My Reviews, changes the value rating from three to four and later removes the example review.</p>
  </details>
</figure>

## My part in the project

We built CarCompare as a team of four for our database course at HKU. We used AI coding agents extensively during development. I worked on the Community section, including reviews, ratings, helpful votes and replies.

A review and its eight scores belong together. If the database saves the text but fails halfway through the scores, the next reader gets an incomplete review. We tested that failure by interrupting a score insert and checking that the whole transaction rolled back.

## When a fifth review comes in

Imagine the page has just counted four reviews. Before it fetches the reviews themselves, someone posts a fifth. Should the page show all five under a heading that says four?

This became a test with two database connections. I turned it into a short experiment where you can pause between queries and see what changes when they share a snapshot.

[Step through the review test →]({{ '/blog/concurrency/carcompare/' | relative_url }})

<p class="project-status">Cover photograph by John Bauld, <a href="https://commons.wikimedia.org/wiki/File:Corvette_Z06_(52695148134).jpg">Corvette Z06</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.</p>
