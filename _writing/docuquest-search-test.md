---
title: "DocuQuest: Which Files Make the Cut?"
date: 2026-12-15 11:36:00 +0800
lang: en
kind: "Project write-up"
topic: "Software"
preview: search
project: docuquest-agent
project_label: "DocuQuest Agent"
next_post: three-questions
summary: "Two words can both appear in the index and still turn up no results. Here’s my three-file test."
published: true
---

There’s a file about alpine moss in my document search tests. Its only job is to stay out of the answer.

DocuQuest asks a language model for search terms, looks them up in a C++ index, then sends the matching documents back to the model. If the answer comes out wrong, I want to be able to see which files made that second trip.

## A library with three files

I gave the search code the smallest collection I could use to check two matches and a distraction. The archive holds amber navigation charts. A tower has a signal beacon. In the conservatory, someone is growing moss.

Here’s the rule. All the words in one group have to appear in the same file. If I supply two groups, a file can match either one.

{% include docuquest-example.html %}

The pair I care about most is “amber beacon”. Both words are in the index. The archive has one and the tower has the other. A search for the pair should come back empty.

## Taking the model out for a minute

I can give the real language model the same question twice and get two sensible sets of keywords. That makes it hard to tell whether a change to my index broke something.

So in the [test](https://github.com/Stanley-Chow/docuquest-agent/blob/main/tests/test_core.cpp), I use a stand-in. On the first call it always returns the two groups “amber charts” and “signal beacon”. On the second, it gives a fixed answer. I can inspect exactly what the search code put into that second prompt.

The archive and the tower should both be there. If the moss shows up, I’ve sent the model a document it never asked for.

I can run that check on a train with no Wi-Fi. When I do connect the real model, I can look at the search terms it chose and the answer it wrote separately.

The [index implementation](https://github.com/Stanley-Chow/docuquest-agent/blob/main/src/index.cpp) shows how the word lists are combined.
