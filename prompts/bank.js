/*
  Prompt bank format
  ------------------
  P(id, category, question, spec, opts)

  spec: five rarity tiers separated by "//", most common first:
        Turquoise // Quartz // Sapphire // Peridot // Diamond // (optional) Fool's Gold
    - answers in a tier are separated by ";"
    - alternate spellings / nicknames follow the answer with "|"   e.g.  "New York City|NYC|New York"
    - the optional 6th segment lists "Fool's Gold" answers: they count, but only on a technicality (15 pts)

  The tier is only the starting ESTIMATE of how common an answer is. Once real players
  answer a prompt, their actual answer shares take over (see priorWeight in config.js).

  opts.p = true  -> answers are people; a unique last name alone is accepted ("Tolkien").
*/
window.PROMPTS = [];
window.P = function (id, cat, q, spec, opts) {
  window.PROMPTS.push({ id, cat, q, spec, p: !!(opts && opts.p) });
};
