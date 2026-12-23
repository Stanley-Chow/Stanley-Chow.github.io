---
layout: portfolio-page
portfolio_shell: true
lang: en
title: DocuQuest Agent
permalink: /projects/docuquest/
redirect_from:
  - /blog/docuquest-search-test/
eyebrow: Document retrieval · C++17
intro: "The search engine I built for DocuQuest decides which files a language model gets to read. I wanted a way to test that decision before asking the model to answer anything."
back_url: /projects/#docuquest-agent
back_label: Projects
detail_art: /images/docuquest-cover.jpg
detail_art_alt: "A row of wooden card catalogue drawers in Milan."
author_profile: false
---

## Which files should the model read?

“Amber beacon” is the interesting case. The index knows both words. Does any single document contain them both?

{% include docuquest-example.html %}

My inverted index stores a list of document IDs for each word. For “amber beacon”, the first list contains only the archive and the second contains only the tower. Their intersection is empty. A search that returned every file with at least one match would include both.

Now try “Two groups”. I intersect the lists for “amber” and “charts”, then do the same for “signal” and “beacon”. Taking the union of those two results gives me the archive and the tower. The file about moss stays out of the prompt.

## Checking what reaches the model

In the [C++ test](https://github.com/Stanley-Chow/docuquest-agent/blob/main/tests/test_core.cpp) a stand-in supplies the same two groups on every run. I can inspect the second prompt and check that it contains the navigation charts and the signal beacon. If it mentions moss, the error has already happened by the time the model starts writing.

[Browse DocuQuest on GitHub](https://github.com/Stanley-Chow/docuquest-agent)

<p class="photo-source">Card catalogue in Milan, photographed by <a href="https://unsplash.com/photos/vintage-wooden-card-catalog-drawers-with-labels-kAQo6CJCPN4">Daniel</a>.</p>
