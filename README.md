# Stanley Chow — Personal Portfolio

Source for [stanley-chow.github.io](https://stanley-chow.github.io), a recruiting-focused portfolio covering recommendation systems, search and ranking, machine learning, software projects, and applied-mathematics research.

## Local development

Requirements: Ruby and Bundler.

```bash
bundle install
bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

Then open <http://127.0.0.1:4000/>.

Run a production-style build with:

```bash
bundle exec jekyll build
```

The site uses the Academic Pages / Minimal Mistakes Jekyll foundation and deploys from the repository's `master` branch through GitHub Pages.

### Preview custom drawings

The twelve examples at `/blog/drawing-with-llms/` work without a backend. The optional **Your prompt** view uses the [Drawing with LLMs project](https://github.com/Stanley-Chow/drawing-with-llm) with its direct-generation dependencies and offline models. Its [model setup guide](https://github.com/Stanley-Chow/drawing-with-llm/blob/main/docs/models.md) covers the Qwen2.5 Coder 0.5B GGUF, SD-Turbo GGUF, sd-cli and TAESD decoder.

From the site root, run each command in a separate terminal. Use the drawing project's Python environment for the first command and supply its models directory.

```sh
python -B _drawing_service/app.py --models /path/to/kaggle_drawing_llm/models
bundle exec jekyll serve --config _config.yml,_drawing_service/preview.yml --host 127.0.0.1 --port 4062
```

Open [Your prompt](http://127.0.0.1:4062/blog/drawing-with-llms/?mode=write#compare). One comparison uses the two Qwen decoders and three traces of a single SD-Turbo image. Results stream as each method finishes. The browser keeps the latest run in memory and never adds the prompt text to a link. Run `python -B -m unittest _drawing_service.test_app` to check the API with fake models.

The preview server listens on loopback only. Leave `drawing_api` unset in the public site until a separate HTTPS host runs the service. On that host, serve `create_app(Models(Path(model_dir)), {"https://stanley-chow.github.io"})` from `_drawing_service.app` with a production WSGI server. Start with one worker, disable response buffering, allow five minutes per request and apply request limits at the proxy. Each process holds its own model and accepts one generation at a time. CORS only limits browser origins. Set `drawing_api` to the HTTPS URL ending in `/compare` after testing. Keep the model files outside the site repository.

## Homepage and blog

The Education panel reads each school’s `logo` filename from `_data/home.yml`. Local copies in `images/education/` come from the universities’ own sites — [HKU shield](https://www.hku.hk/etc.clientlibs/hkucms/clientlibs/clientlib-site/resources/icon-192x192.png), [UCLA campus wordmark](https://www.ucla.edu/img/logo-ucla.svg) and [Stanford block S with tree](https://identity.stanford.edu/wp-content/uploads/sites/3/2020/07/block-s-right.png). The UCLA wordmark is white and uses the blue background from [UCLA’s homepage](https://www.ucla.edu/).

The homepage and blog index use the custom `home` layout. The blog is at `/blog/`; `/writing/` redirects there to preserve older links. The existing research, project, and CV URLs remain unchanged.

To publish a blog post, add a Markdown file such as `_writing/my-project-notes.md` with this front matter, followed by the actual post. The internal collection name remains `writing`, but public post URLs use `/blog/`:

```yaml
---
title: "Your article title"
date: 2026-09-30
lang: en
kind: "Project notes" # or Reflections / Notes on papers
summary: "A short, concrete description of the article."
published: true
---
```

Only entries explicitly marked `published: true`, with a date no later than the build time, appear. English entries appear on `/blog/`; the first three also appear on the homepage. Lower values of the optional numeric field `feature_order` come first. The remaining posts follow in reverse chronological order. Unfinished drafts default to unpublished, and the original template's sample blog posts remain excluded. If there are no posts, visitors see an honest empty state instead of sample articles. The SRF brief uses measurements from the public heat-source demo and links to the redacted poster. Chinese-language pages and writing are not part of the current public-site workflow.

The public site is English-only. The Chinese homepage and writing page are retained as drafts and explicitly excluded in `_config.yml`; do not remove those exclusions without approval and a fresh copy review. No language switch is shown. The homepage and CV page offer `files/CV-EN.pdf` (English Quant CV) and a separate `files/CV-ZH.pdf` (Chinese algorithm-focused CV) download. The legacy `files/CV.pdf` remains available for existing links. English homepage copy lives in `_data/home.yml`; inner pages share `_layouts/portfolio-page.html` and the homepage design system. Preserve existing URLs and project anchors when editing.

For replications, include the original paper citation, reproduction setup, code link, results, and discrepancies. Keep conclusions clearly separate from the paper's claims.

The public collection features Numerical Zoo, the concurrency notebook, Drawing with LLMs, the flight price report, the HKU SRF research brief and two recommendation case studies, followed by the Chinese study notes on Wang Shusen’s lectures. Retired articles remain unpublished in the writing collection. Their previous URLs redirect to the relevant project, research or blog index.

The Numerical Zoo landing page lives in _writing/numerical-zoo.html and uses the standalone book layout. Its 23 HTML chapters, display assets, bundled KaTeX license and 153-page PDF live under blog/numerical-zoo/. Keep the handwritten scans, author’s editorial files and source archives out of the site. The orbit preview shows 32 forward Euler steps of length 0.2 starting at (1, 0) with velocity derivative −x.

The flight report uses daily median fares grouped by cabin and days left from the 300,153-row Clean_Dataset.csv. The fare comparison uses the 18 estimates in [pricing_premiums.csv](https://github.com/Stanley-Chow/flight-price-prediction-and-pricing-analysis/blob/main/results/pricing_premiums.csv), rounded after calculating the difference. The [IndiGo photograph](https://unsplash.com/photos/indigo-airplane-ascending-against-a-clear-blue-sky-Tiq5_bnYL1s) is by Tanvir Hasanat Rahat, under the [Unsplash License](https://unsplash.com/license).

## Research and project pages

`/research/` is a card index driven by `_data/research.yml`. Each topic links to a separate overview under `/research/`; the heat-source video and technical materials live on `/research/parabolic-inverse-source/`. New demo links point directly there. The old `/research/#heat-source-demo` anchor still finds the corresponding card. The 2026 capstone and the SRF project list their faculty and supervisors. The urban rail overview also credits its supervisor.

The Projects page uses `_data/portfolio_projects.yml`. Keep the H&M entry with its two results first. The English homepage selects projects by ID from this file and uses its own short descriptions in `_data/home.yml`. Preserve the project IDs and legacy anchors when editing. Software examples live on separate pages. The game-engine page walks through three examples of the C++ movement logic. Edit the “Next up” entries in `_pages/projects.md`. Hull Tactical is in progress and the limit order book project is planned. Keep unpublished materials private.

The Drawing with LLMs card shows two outputs for “a red fox curled up asleep” from [the second benchmark](https://github.com/Stanley-Chow/drawing-with-llm/blob/main/results/v2/README.md). Row 11 of `results/v2/benchmark.csv` records 1,064 bytes for the Qwen scene planner (`qwen`) and 9,800 bytes for the refined trace of SD-Turbo’s image (`refined-42`). These sizes describe this prompt only.

The interactive post at `/blog/drawing-with-llms/` uses five saved SVGs per prompt. The paths and byte counts live in `_data/drawing_samples.json`, and the questions below the drawings live in `_data/drawing_cues.yml`. Keep prompt IDs stable so shared links reopen the same examples. When replacing a drawing, check its file size against the benchmark and the 10,000-byte limit.

The TIGER preview and article share the test Recall@100 values in `_data/tiger_recall.yml`, drawn from the [three-run Amazon Beauty comparison](https://github.com/Stanley-Chow/tiger-recommendation/blob/main/docs/m4_numeric_tables.md). The blog retains its illustrated cover. The DocuQuest and Personality photographs are [Daniel’s card catalogue](https://unsplash.com/photos/vintage-wooden-card-catalog-drawers-with-labels-kAQo6CJCPN4) and [Beth Macdonald’s park scene](https://unsplash.com/photos/group-of-people-sitting-on-green-grass-field-during-daytime-mbND4xtrlVY), used under the [Unsplash License](https://unsplash.com/license). The park photograph is illustrative. All personality-model data are synthetic.

The H&M blog post at `/blog/hm-recommendation-system-writeup/` uses the repository's final summary and public metric JSON. Keep development (0.035894), held-out later-week (0.034479), Kaggle public (0.03117) and private (0.03116) MAP@12 populations separate. Its plain-language, decision-led structure takes inspiration from the requested Hull Tactical write-up, without copying its prose or implying a competition placing. Amazon Beauty is a simplified TIGER-style implementation, not an exact paper reproduction or a claim of outperforming all baselines.

The flight article separates observed medians in _data/flight_medians.csv from partial-dependence estimates in _data/fare_premiums.json. The comparison exposes all groups when scripting is disabled. The heat-source article and research page embed the same approved video from _includes/heat-film.html. Publish only the poster and existing public demo materials while the manuscript is in preparation.

Use normal-weight prose for project descriptions; reserve emphasis for headings, the flagship H&M card’s two metrics in one continuous blue panel and the short “Inside the search layer” label. The flight card describes Experiment 2’s log-price XGBoost/PDP analysis, using saved model-estimated premiums (156.64% Economy, 23.48% Business, final three days versus 20–30 days ahead). It does not claim future forecasting or a verified temporal-holdout result.

The homepage contact section has one “Email me” action, with no arrow or separate copy button. With JavaScript it copies the email address and shows confirmation; if clipboard access fails it reveals and selects the address for manual copying. Without JavaScript, the same control remains a standard mail link. The header’s ordinary Email link is unchanged.

SRF publication boundary: publish only the general overview, existing numerical demo and approved poster. Keep the manuscript and synopsis private through at least late November/December 2026, and require explicit approval before any later release; do not auto-publish on a date. Do not add unpublished manuscript text, theory, convergence rates or synopsis links. The synopsis has been moved to ignored `local/private-materials/2026-10-01-srf/` and is explicitly excluded from builds. Older Git history and the currently deployed site can still contain previously published material; a new build does not erase that history.

### Research images

Research cards have consistent 16:9 previews, descriptive alternative text, and captions distinguishing experimental results from illustrative context. Keep image provenance when editing:

- Heat-source preview: three CSS-framed views of the existing SRF demo thumbnail (original source, measured heat, letter-trained POD outline). No new experimental result is implied.
- `images/research/sam-landscape-comparison.svg`: an original synthetic 2D landscape illustrating a sharp SGD-style solution and a broader SAM-style solution, with equal-size parameter neighborhoods. Based on the neighborhood-loss idea in [Foret et al. (2021)](https://arxiv.org/abs/2010.01412). It is not a training run, a capstone result, a guarantee of either optimizer’s outcome, or evidence of better test accuracy. The original `sam-landscape.svg` and experimental `sam-landscape-3d.svg` remain available as visual fallbacks; the 3D version can be regenerated with `node scripts/generate-sam-illustration.mjs`.
- `images/research/hong-kong-mtr.svg`: unmodified [MTR System Topological Map](https://commons.wikimedia.org/wiki/File:MTR_System_Topological_Map.svg) by Emphrase, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), downloaded 2026-10-01. Historical illustrative context, not an optimized route or up-to-date travel map.
- `images/research/milky-way-nasa.jpg`: [PIA10748, Our Milky Way Gets a Makeover](https://science.nasa.gov/photojournal/our-milky-way-gets-a-makeover-artist-concept/), NASA/JPL-Caltech, downloaded 2026-10-01. Artist’s concept, not project output. Used as informational context under [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/); no endorsement is implied.
