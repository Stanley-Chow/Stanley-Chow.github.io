---
layout: portfolio-page
portfolio_shell: true
lang: en
title: Lemmings game engine
permalink: /projects/lemmings/
redirect_from:
  - /blog/a-game-tick/
eyebrow: Terminal edition · C++17
intro: "Can you guide at least five of the ten lemmings to the exit? The factory releases one every 100 ticks. You have 2,000 ticks and a handful of tools."
game_download:
  url: /files/games/lemmings-terminal-win-x64.zip
  info: Windows x64 · ZIP · 222 KB · 4 levels
back_url: /projects/#lemmings-game-engine
back_label: Projects
detail_art: /images/lemmings-cover.jpg
detail_art_alt: "An illustrated robot lemming bounces on a trampoline as an ice monster watches from a snowy ridge."
author_profile: false
---

## How to play

Press <kbd>Enter</kbd> to start. The lemmings walk from the factory (`L`) on their own. Use the arrow keys to move the cursor (`^`) and place tools in empty squares to guide them to the exit (`X`). The panel on the right shows what you have left.

Press <kbd>F</kbd> to pause and <kbd>R</kbd> to resume. While paused, each move or placement advances one tick. Press <kbd>H</kbd> for the rules or <kbd>Q</kbd> to quit. The game saves your high score and unlocked levels on your computer.

<details class="game-hint">
  <summary>A hint for the first level</summary>
  <p>Pause before the first lemming reaches the ledge. Place a net with <kbd>N</kbd> at (8, 12), then move up one square and press <kbd>&lt;</kbd> to place a left-facing door. Resume and watch where the first lemming turns.</p>
</details>

I wrote the C++ classes that run the world and decide how each actor behaves. My teammates and I built this terminal edition around the supplied game framework and four level maps.

## Six squares down

A lemming steps off a ledge. A drop of five squares onto solid ground is safe. Six is fatal. What if you put a climbing net or a trampoline in the last open square above the floor?

Here’s how my code handles the same drop three ways. The clock starts when the lemming steps sideways into open air. It hasn’t moved down yet, so the fall counter starts at zero. The column is clear, with room to step sideways after a bounce.

<figure class="engine-trace" data-switch>
  <div role="group" aria-label="Choose the landing square" hidden>
    <button type="button" data-option="bare" aria-pressed="true">Bare floor</button>
    <button type="button" data-option="net" aria-pressed="false">Net</button>
    <button type="button" data-option="bounce" aria-pressed="false">Trampoline</button>
  </div>
  <div aria-live="polite">
    {% for scenario in site.data.fall_trace %}
    <div data-choice="{{ scenario.id }}">
      <table>
        <caption>{{ scenario.title }}</caption>
        <thead><tr><th scope="col">Tick</th><th scope="col">Lemming state</th><th scope="col">What the code did</th></tr></thead>
        <tbody>
          <tr><th scope="row">0</th><td>Falling</td><td>Stepped forward into open air.</td></tr>
          <tr><th scope="row">2, 4, 6, 8, 10</th><td>Falling</td><td>Moved down one square per active turn.</td></tr>
          <tr><th scope="row">12</th><td>Falling</td><td>Moved down a sixth square. The floor is one square below.</td></tr>
          {% for step in scenario.steps %}<tr class="trace-change"><th scope="row">{{ step[0] }}</th><td>{{ step[1] }}</td><td>{{ step[2] }}</td></tr>{% endfor %}
        </tbody>
      </table>
      <p>{{ scenario.result }}</p>
    </div>
    {% endfor %}
  </div>
  <figcaption>Worked example from the movement rules. The table shows changes to the lemming’s state and skips idle ticks.</figcaption>
</figure>

The order of the checks decides the outcome. A falling character first looks for a net in its own square. Only if there’s no net does it check the square below and apply the five-square limit. Swapping those checks would change the outcome on tick 14.

The trampoline has its own turn. When it finds a lemming on its square, it switches the lemming to bouncing. That can happen on tick 12 or 13, depending on which actor goes first. Either way, the lemming has to wait until tick 14 to move again.

## Who gets to move?

I kept the movement state separate from the wait counter. A walking character acts every fourth tick. Falling, climbing and bouncing run every other tick. A spring gives a bounce a budget of 15 upward moves. A trampoline bases that budget on the distance just fallen, minus one, down to a minimum of zero. An obstacle above can cut either bounce short.

The world handles the cursor first, then visits the actors. An exit records a save and flags the character for removal. The world skips flagged actors and removes them after the pass, so it can finish visiting the list safely.

The fifth rescue and the sixth death have different consequences. After five rescues, the level continues until the clock runs out or all ten lemmings have left the board. A sixth death ends the attempt immediately because five rescues are now impossible.
