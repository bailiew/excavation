# Excavation ⛏️

A trivia game where **rare answers dig you deeper** — from the grass, through sediment and bedrock, past gem-studded rock and down toward the molten core. Depth is measured in miles.

## How scoring works

Every prompt has a long list of accepted answers. Each answer's rarity starts from a built-in estimate (the tier it's listed under) and is gradually replaced by real player data from Supabase:

```
share = (prior × K + times_given) / (K + total_correct_answers)     K = priorWeight (100)
```

| Tier | Share of players | Points |
|---|---|---|
| 🩵 Turquoise | ≥ 12% | low |
| 🤍 Quartz | ≥ 4% | |
| 💙 Sapphire | ≥ 1.3% | |
| 💚 Peridot | ≥ 0.4% | |
| 💎 Diamond | < 0.4% | high |
| 💛 Fool's Gold | technically-correct curveballs | fixed 15 |

## Modes

- **Daily Dig** — 7 prompts, the same for everyone that day (seeded by date).
- **Endless Dig** — prompts keep coming; 3 misses breaks your shovel. Avoids repeats using local history.

## Project layout

```
index.html, style.css     page + styles
scene.js                  the earth cross-section (SVG strata)
gems.js                   gem artwork for each tier
app.js                    game logic, answer matching, Supabase calls
config.js                 Supabase URL + publishable key, timer, lengths
prompts/bank.js           P() helper and format docs
prompts/pack-01..07.js    259 prompts, ~20,800 answers
```

### Prompt format

```js
P("id", "Category", "Name a …",
  "common; answers // tier 2 // tier 3 // tier 4 // diamond tier // fool's gold",
  { p: true })   // p: accept a unique last name alone (for people prompts)
```

Answers in a tier are separated by `;`, aliases by `|`. Matching is forgiving: case, accents, punctuation, plurals, small typos, and dropped category words ("beluga" = "Beluga whale").

## Backend (Supabase)

Tables have RLS on with no policies; the browser only calls three `SECURITY DEFINER` functions: `record_answer`, `log_unlisted`, `get_prompt_stats`. Rejected guesses land in `unlisted_answers` — review them to find answers worth adding to the lists.

## Deploy

Static files only — push this folder to a GitHub repo and enable **Pages** (Settings → Pages → Deploy from branch → `main` / root). When you change files, bump the `?v=` number on the script and stylesheet tags in `index.html` so returning players don't get stale cached copies.
