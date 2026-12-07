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
- **Quick Dig** — 7 random prompts from 7 categories, playable any number of times. Skips today's Daily and recently seen prompts. Local best only; not on leaderboards.
- **Endless Dig** — prompts keep coming; one miss breaks your shovel. "Exit dig" (or "Climb out" after a find) ends the run and keeps the score. Avoids repeats using local history.

## Leaderboards

- **Distribution (everyone):** after every dig, players see how deep they got compared with all other players, bucketed by depth zone. Daily compares today's scores; Endless compares this run with everyone else's best run.
- **Groups (opt-in):** a player picks a name and creates or joins a group with a 6-character code, or opens an invite link (`?join=CODE`). Names and scores only show inside groups the player has joined. Group boards have Today, All-time daily, and Endless best tabs.
- **Identity:** each browser gets a random private id in localStorage; the server stores only its SHA-256 hash. Clearing browser data means starting as a new player.
- Scores are computed on the server from the gem sequence, so a player can't submit an arbitrary number. They can't edit their finds after submitting, but there's no server-side check that the finds themselves are real.

## Project layout

```
index.html, style.css     page + styles
scene.js                  the pixel-art earth cross-section (low-res canvases, scaled up)
gems.js                   pixel sprites for the gems and menu icons (one letter = one pixel)
app.js                    game logic, answer matching, Supabase calls
config.js                 Supabase URL + publishable key, timer, lengths
prompts/bank.js           P() and X() helpers and format docs
prompts/pack-01..08.js    283 prompts
prompts/extras-01.js      extra modern answers merged into those prompts (~24,300 answers in total)
```

### Prompt format

```js
P("id", "Category", "Name a …",
  "common; answers // tier 2 // tier 3 // tier 4 // diamond tier // fool's gold",
  { p: true })   // p: accept a unique last name alone (for people prompts)
```

Answers in a tier are separated by `;`, aliases by `|`. Matching is forgiving: case, accents, punctuation, plurals, small typos, and dropped category words ("beluga" = "Beluga whale").

To add answers to an existing prompt, use `X()` in an extras file. Anything already listed is merged rather than duplicated:

```js
X("prompt-id", "sapphire answers", "peridot answers", "diamond answers", "fool's gold answers")
```

The matcher also ignores credits ("Wrap Me Up by Meghan Trainor") and, for prompts in `MODIFIERS_OK` in `app.js`, extra describing words ("giant donut bun").

## Backend (Supabase)

Tables have RLS on with no policies; the browser only calls `SECURITY DEFINER` functions: `record_answer`, `log_unlisted`, `get_prompt_stats` for answers, and `submit_daily`, `submit_endless`, `get_distribution`, `create_group`, `join_group`, `leave_group`, `set_player_name`, `get_my_groups`, `get_group_board` for leaderboards. Rejected guesses land in `unlisted_answers` — review them to find answers worth adding to the lists.

## Deploy

Static files only — push this folder to a GitHub repo and enable **Pages** (Settings → Pages → Deploy from branch → `main` / root). When you change files, bump the `?v=` number on the script and stylesheet tags in `index.html` so returning players don't get stale cached copies.
