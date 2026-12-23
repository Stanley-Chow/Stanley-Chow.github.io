---
title: "Lemmings: Which Way Will It Walk?"
date: 2026-12-15 11:32:00 +0800
lang: en
kind: "Project write-up"
topic: "Software"
project: lemmings-game-engine
project_label: "Lemmings game engine"
next_post: docuquest-search-test
summary: "The closest marker is right overhead. A few squares on a grid explain why the walker ignores it."
published: false
---

A walker is standing on a flat stretch of ground, facing right. There’s a marker two squares to the left, another four squares to the right, and a third just one square overhead.

Which one does it follow?

{% include walker-example.html %}

## Look along the row

In my C++ course project, a marker can turn a walker around. The walker only pays attention to markers on its own row, one to five squares away. It picks the closest of those.

The marker overhead is only one square away, but it never gets into the comparison. On the ground, two beats four, so the walker turns left.

Move the left marker one square up. Its horizontal distance stays exactly the same. Suddenly the marker four squares to the right is the only one that counts.

## Where I put the decision

I split the work between two parts of the engine. The world keeps track of the objects on the 20 × 20 grid. It can answer a question like “where’s the nearest marker on this row?” The actor decides what to do with the answer.

That distinction matters when there’s a wall in the way. Turning left and moving one square left are two different events. A walker can pick a direction, check the next square and find that it’s blocked. On a climbing net, the next move might be up instead.

If a character ends a turn in the wrong place, I’d first check which marker the world returned. Then I’d look at what the actor was doing at the time. That gives me two small questions I can answer by following one turn.

The course supplied the framework and artwork. I wrote the actor and world logic. The little grid above is a sketch of the decision.
