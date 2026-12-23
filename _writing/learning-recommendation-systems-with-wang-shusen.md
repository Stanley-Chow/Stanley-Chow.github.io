---
title: "Notes on Wang Shusen’s Recommender Systems Lectures"
date: 2026-10-01
lang: en
kind: "Study notes"
summary: "How does a feed go from millions of items to the handful you see? My notes in Chinese follow the process from retrieval to ranking."
topic: "Recommendation"
next_post: hm-recommendation-system-writeup
published: true
feature_order: 6
preview: notes
notes_pdf: /files/blog/stanley-chow-recommendation-system-study-notes-zh.pdf
---

When learning recommendation systems, it is easy to spend a lot of time on individual models without seeing how they fit together. How do we find promising items in a large catalogue? Which ones should we rank first? And how do we avoid showing someone the same kind of thing over and over?

Wang Shusen's [recommendation-system course](https://github.com/wangshusen/RecommenderSystem) is a good place to explore those questions. His GitHub repository brings together slides, lecture notes, and links to the videos on YouTube and Bilibili. The lectures are in Chinese and follow the recommendation pipeline, from finding candidates to ranking and choosing the final list.

<figure class="blog-visual" aria-labelledby="course-pipeline-caption">
  <div class="blog-pipeline blog-pipeline--four">
    <div class="blog-pipeline__step"><span class="blog-pipeline__number" aria-hidden="true">01</span><h4>Find candidates</h4><p>Retrieve a broad set of plausible items.</p></div>
    <div class="blog-pipeline__step"><span class="blog-pipeline__number" aria-hidden="true">02</span><h4>Narrow the list</h4><p>Use a fast model to choose what gets a closer look.</p></div>
    <div class="blog-pipeline__step"><span class="blog-pipeline__number" aria-hidden="true">03</span><h4>Rank carefully</h4><p>Score the remaining items for this user.</p></div>
    <div class="blog-pipeline__step"><span class="blog-pipeline__number" aria-hidden="true">04</span><h4>Build the feed</h4><p>Balance relevance, variety and product rules.</p></div>
  </div>
  <figcaption id="course-pipeline-caption">A simplified view of the recommendation pipeline covered in the lectures: retrieval, coarse ranking, fine ranking and re-ranking.</figcaption>
</figure>

I put together my own notes while studying the course. They cover collaborative filtering and two-tower retrieval, ranking, feature interactions, user behaviour sequences, diversity, cold start, and A/B testing. The aim is to keep the main ideas and formulas in one place, so I can return to a topic without searching through every lecture.

## Read along

[Read my study notes (Chinese PDF, 55 pages, 64.8 MB)]({{ page.notes_pdf | relative_url }})

If you are starting from scratch, I would begin with the course's overview and recommendation-pipeline videos, then move on to retrieval and ranking. Keep the slides open and use my notes as a companion. The lectures and slides are Wang Shusen’s. The PDF is my own summary.

For a practical example from my own work, I also describe my [H&M recommendation system](/blog/hm-recommendation-system-writeup/) and how I chose 12 items for each customer.
