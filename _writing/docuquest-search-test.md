---
title: "DocuQuest: Testing Boolean Retrieval Without an LLM"
date: 2026-12-15 11:36:00 +0800
lang: en
kind: "Technical note"
topic: "Software"
preview: search
project: docuquest-agent
project_label: "DocuQuest Agent"
next_post: three-questions
summary: "Two words can both appear in the index and still turn up no results. Here’s my three-file test."
published: false
---

The query that taught me the most about my search engine was one that should return nothing: “amber beacon.” The index knows both words, but they occur in different files. If I get a result, I know to look at how the postings are combined before I touch the language model.

DocuQuest asks a language model for search terms, looks them up in a C++ index, then sends the matching documents back to the model. If the answer comes out wrong, I want to be able to see which files made that second trip.

## A library with three files

I gave the search code the smallest collection I could use to check two matches and a distraction. The archive holds amber navigation charts. A tower has a signal beacon. In the conservatory, someone is growing moss.

Here’s the rule. All the words in one group have to appear in the same file. If I supply two groups, a file can match either one.

{% include docuquest-example.html %}

The pair I care about most is “amber beacon”. Both words are in the index. The archive has one and the tower has the other. A search for the pair should come back empty.

## Follow one query through the index

The index stores a posting list for each token. For the test corpus, the useful portion is:

~~~text
amber   -> archive
charts  -> archive
signal  -> tower
beacon  -> tower
moss    -> conservatory

(amber AND charts) OR (signal AND beacon)
= {archive} OR {tower}
= {archive, tower}

amber AND beacon
= {archive} AND {tower}
= {}
~~~

The table is the set membership implied by the fixture, not a transcript of an application run. In the C++ implementation, the tokenizer normalizes terms, the index resolves the postings for each one, and the per-group search repeatedly intersects those postings. The group results then feed the document selection for the answer prompt. I can debug three boundaries separately: which words the model requested, which documents the index retrieved, and whether the final response used the supplied text.

## Taking the model out for a minute

I can give the real language model the same question twice and get two sensible sets of keywords. That makes it hard to tell whether a change to my index broke something.

So in the [test](https://github.com/Stanley-Chow/docuquest-agent/blob/main/tests/test_core.cpp), I use a stand-in. On the first call it always returns the two groups “amber charts” and “signal beacon”. On the second, it gives a fixed answer. I can inspect exactly what the search code put into that second prompt.

The archive and the tower should both be there. If the moss shows up, I’ve sent the model a document it never asked for.

The stand-in also lets me read the second prompt before the answer is written. If a matching file is missing from that prompt, I can look at document selection or prompt assembly. If the right file is present but the answer doesn't use it, fixing the C++ index won’t help. I can run the first check without credentials or a network connection.

## What the test does and doesn't cover

The fixture can detect a broken intersection or an unrelated document leaking into the prompt. It can't tell me whether a real planner chooses the right terms for a paraphrase, or whether a generated answer cites the right passage. For that I would want a separate evaluation set with relevant documents labeled before I run the model. Those are different failures, so one end-to-end answer score would make diagnosis harder.

The [index implementation](https://github.com/Stanley-Chow/docuquest-agent/blob/main/src/index.cpp) shows how the word lists are combined.
