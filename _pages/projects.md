---
layout: portfolio-page
portfolio_shell: true
lang: en
title: "Projects"
permalink: /projects/
redirect_from:
  - /blog/three-questions/
  - /blog/drawing-a-mug/
description: "Stanley Chow’s projects in machine learning, software engineering and applied maths."
author_profile: false
detail_type: projects
sections:
  - {id: recommendation--machine-learning, label: Machine learning}
  - {id: information-retrieval--software-systems, label: Search & software}
  - {id: research--mathematical-computing, label: Applied maths}
  - {id: ongoing-projects, label: Next up}
---

{% for section in site.data.portfolio_projects %}
<section class="works" id="{{ section.anchor }}">
  <h2>{{ section.heading | escape }}</h2>
  <div class="works-grid{% if section.projects.size >= 3 %} works-grid--lead{% endif %}">
    {% for item in section.projects %}
    <article id="{{ item.id }}" class="work-item{% if item.results %} work-item--lead{% endif %}">
      {% if item.legacy_anchor %}<span class="work-anchor" id="{{ item.legacy_anchor }}"></span>{% endif %}
      <div class="work-image">{% include work-graphic.html kind=item.visual %}</div>
      <div class="work-text">
        <h3 id="{{ item.id }}-title"><a href="{{ item.url }}">{{ item.title | escape }}</a></h3>
        <p class="work-tools">{{ item.meta | escape }}</p>
        <p>{{ item.summary | escape }}</p>
        {% if item.results %}
        <dl class="work-results">
          {% for result in item.results %}
          <div><dt>{{ result.label | escape }}</dt><dd>{{ result.value | escape }}</dd></div>
          {% endfor %}
        </dl>
        {% endif %}
        <div class="work-actions">
          <a href="{{ item.url }}">{{ item.action | escape }} {% if item.url contains 'https://' %}↗{% else %}→{% endif %}</a>
          {% if item.code %}<a href="https://github.com/Stanley-Chow/{{ item.code }}" aria-label="{{ item.title | escape }} on GitHub">GitHub ↗</a>{% endif %}
          {% if item.extra %}<a href="{{ item.extra }}">{{ item.extra_label }} →</a>{% endif %}
        </div>
      </div>
    </article>
    {% endfor %}
  </div>
</section>
{% endfor %}

<section id="ongoing-projects" class="work-next">
  <h2 id="planned-learning">Next up</h2>
  <article id="hull-tactical-market-prediction">
    <h3>Hull Tactical <span>In progress</span></h3>
    <p>Can 94 market indicators improve a forecast based on SPY’s own trading history? I’m running a paper trading study over 252 decisions, logging each forecast before I see the next day’s return.</p>
  </article>
  <article id="drawing-with-llms">
    <h3 id="drawing-plan-title">Drawing with LLMs</h3>
    <p>I want to see how easy it is to edit an SVG that a language model draws from a prompt. My first test is a mug. Can I change its colour and still see a striped background through the handle?</p>
  </article>
  <article id="limit-order-book">
    <h3>Limit order book</h3>
    <p>I plan to reconstruct a limit order book by replaying orders, cancellations and trades. I’ll track how each event changes the best bid, the best ask and the spread between them.</p>
  </article>
</section>

<details class="work-credit">
  <summary>Photograph credits</summary>
  <ul>
    <li>H&amp;M storefront by <a href="https://commons.wikimedia.org/wiki/File:H_%26_M_-_Store_%2851396227419%29.jpg">ajay_suresh</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, cropped for display.</li>
    <li>IndiGo aircraft by <a href="https://unsplash.com/photos/indigo-airplane-ascending-against-a-clear-blue-sky-Tiq5_bnYL1s">Tanvir Hasanat Rahat</a>, under the <a href="https://unsplash.com/license">Unsplash License</a>.</li>
    <li>Group in a Prague park by <a href="https://unsplash.com/photos/group-of-people-sitting-on-green-grass-field-during-daytime-mbND4xtrlVY">Beth Macdonald</a> and card catalogue in Milan by <a href="https://unsplash.com/photos/vintage-wooden-card-catalog-drawers-with-labels-kAQo6CJCPN4">Daniel</a>, both under the <a href="https://unsplash.com/license">Unsplash License</a>.</li>
  </ul>
</details>
