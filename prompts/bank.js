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

/*
  X(id, sapphire, peridot, diamond, foolsGold) adds answers to a prompt that already exists.
  If any name in an entry is already accepted, the other names just become extra aliases for it,
  so overlaps with the original list are harmless.
*/
window.X = function (id, ...add) {
  const p = window.PROMPTS.find((x) => x.id === id);
  if (!p) { console.warn("X(): no prompt", id); return; }
  const key = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/\+/g, " plus")
    .replace(/#/g, " sharp").replace(/['’`.]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(the|a|an) /, "");
  const split = (s) => (s || "").split(";").map((e) => e.split("|").map((n) => n.trim()).filter(Boolean)).filter((e) => e.length);
  const tiers = p.spec.split("//").map(split);
  while (tiers.length < 6) tiers.push([]);
  const owner = new Map();
  for (const t of tiers) for (const e of t) for (const n of e) if (!owner.has(key(n))) owner.set(key(n), e);
  add.forEach((seg, i) => {
    for (const names of split(seg)) {
      const hit = names.map((n) => owner.get(key(n))).find(Boolean);
      const fresh = names.filter((n) => !owner.has(key(n)));
      const entry = hit || [];
      for (const n of fresh) { entry.push(n); owner.set(key(n), entry); }
      if (!hit) tiers[i + 2].push(entry);
    }
  });
  p.spec = tiers.map((t) => t.map((e) => e.join("|")).join("; ")).join(" // ");
};
