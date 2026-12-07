(() => {
  "use strict";
  const CFG = window.SKY_CONFIG;
  const GEMS = window.GEMS;
  const $ = (id) => document.getElementById(id);

  document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = window.ICONS[el.dataset.icon]; });

  // ---------------------------------------------------------------- tiers
  const TIERS = [
    { id: "turquoise", name: "Turquoise", pts: 10,  prior: 0.20,  share: "🩵", blurb: "the obvious one" },
    { id: "quartz",    name: "Quartz",    pts: 30,  prior: 0.07,  share: "🤍", blurb: "a solid, common find" },
    { id: "sapphire",  name: "Sapphire",  pts: 60,  prior: 0.025, share: "💙", blurb: "a rare find" },
    { id: "peridot",   name: "Peridot",   pts: 85,  prior: 0.008, share: "💚", blurb: "a deep cut" },
    { id: "diamond",   name: "Diamond",   pts: 100, prior: 0.002, share: "💎", blurb: "one in a million" },
  ];
  const FOOLS = { id: "foolsgold", name: "Fool's Gold", pts: 15, share: "💛", blurb: "technically counts…" };
  const MISS = { id: "miss", name: "Hit a rock", pts: 0, share: "🪨" };
  function tierFromShare(s) {
    if (s >= 0.12) return TIERS[0];
    if (s >= 0.04) return TIERS[1];
    if (s >= 0.013) return TIERS[2];
    if (s >= 0.004) return TIERS[3];
    return TIERS[4];
  }
  const gemHtml = (t) => `<span class="gem">${GEMS[t.id]}</span>`;

  // ---------------------------------------------------------------- depth
  // [points, miles, emoji, zone]; zones 0-5 cover the Daily Dig, the rest are for Endless.
  const ZONES = [
    [0,    0,      "🌱", "Grass & topsoil"],
    [50,   0.001,  "🪨", "Gravel"],
    [150,  0.03,   "🧱", "Clay & sediment"],
    [300,  2,      "⛰️", "Bedrock"],
    [450,  30,     "💎", "Gem rock"],
    [600,  100,    "🌋", "Magma"],
    [1000, 1800,   "🔥", "Outer core"],
    [1600, 3200,   "☀️", "Inner core"],
    [2400, 3959,   "🎯", "Center of the Earth"],
    [3500, 7918,   "🌏", "The other side!"],
  ];
  const DAILY_MAX_POINTS = 700, DAILY_MAX_MI = 400; // a perfect Daily reaches deep into the mantle

  function zoneIndex(points) {
    let i = 0;
    while (i + 1 < ZONES.length && points >= ZONES[i + 1][0]) i++;
    return i;
  }
  function miles(points) {
    if (points <= 0) return 0;
    const anchors = ZONES.map((z) => [z[0], z[1]]);
    anchors.splice(6, 0, [DAILY_MAX_POINTS, DAILY_MAX_MI]);
    for (let i = 0; i + 1 < anchors.length; i++) {
      const [p0, m0] = anchors[i], [p1, m1] = anchors[i + 1];
      if (points <= p1) {
        const t = (points - p0) / (p1 - p0);
        return m0 <= 0 ? m1 * t : Math.exp(Math.log(m0) + t * (Math.log(m1) - Math.log(m0)));
      }
    }
    return 7918; // popped out the other side
  }
  function fmtMiles(mi) {
    if (mi === 0) return "0 mi";
    if (mi < 0.01) return mi.toFixed(4) + " mi";
    if (mi < 1) return mi.toFixed(3) + " mi";
    if (mi < 10) return mi.toFixed(2) + " mi";
    if (mi < 100) return mi.toFixed(1) + " mi";
    return Math.round(mi).toLocaleString() + " mi";
  }
  function sceneBand(points) {
    const z = zoneIndex(points);
    const next = ZONES[z + 1];
    const frac = next ? Math.min(1, (points - ZONES[z][0]) / (next[0] - ZONES[z][0])) : 0.99;
    if (z < 6) return z + frac;
    return 6 + Math.min(0.95, ((z - 6 + frac) / 4) * 0.95);
  }

  // ---------------------------------------------------------------- scene
  const BAND_H = 900, GROUND_Y = 330;
  let sceneW = 0;
  function buildScene() {
    sceneW = window.innerWidth;
    window.buildStrata($("world"), BAND_H, sceneW);
  }
  buildScene();
  let resizeT;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (Math.abs(window.innerWidth - sceneW) > 80) buildScene(); setDepth(state ? state.points : 0); }, 200);
  });

  function setDepth(points, boost) {
    const band = sceneBand(points);
    const y = GROUND_Y + (band / 7) * (BAND_H * 7 - GROUND_Y - 120);
    const viewY = window.innerHeight * (window.innerWidth <= 520 ? 0.82 : 0.6);
    $("world").style.transform = `translateY(${-Math.max(0, y - viewY)}px)`;
    const shaft = $("shaft");
    shaft.style.height = Math.max(0, y - GROUND_Y) + "px";
    if (boost) { shaft.classList.remove("boost"); void shaft.offsetWidth; shaft.classList.add("boost"); }
    const z = ZONES[zoneIndex(points)];
    $("gauge-zone").textContent = `${z[2]} ${z[3]}`;
    $("gauge-value").textContent = fmtMiles(miles(points));
    $("gauge-points").textContent = `${points} pts`;
  }

  // ---------------------------------------------------------------- matching
  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ").replace(/\+/g, " plus").replace(/#/g, " sharp").replace(/['’`.]/g, "").replace(/[^a-z0-9]+/g, " ").trim()
      .replace(/^(the|a|an) /, "");
  }
  function variants(n) {
    const out = new Set([n, n.replace(/ /g, "")]);
    if (n.length > 4 && n.endsWith("es")) out.add(n.slice(0, -2));
    if (n.length > 3 && n.endsWith("s")) out.add(n.slice(0, -1));
    return [...out];
  }
  const slug = (s) => norm(s).replace(/ /g, "-").slice(0, 80);

  // Category words people add or drop: "beluga" = "beluga whale", "Nile" = "Nile River".
  const GENERIC = new Set(("whale whales shark sharks dog cat fish bird snake tree flower plant river lake lakes mount mt mountain mountains " +
    "island islands sea ocean gulf bay national park state city movie film show series song album band group game games " +
    "cheese pasta sauce pie cake bread soup salad sandwich cocktail beer breed monkey bear seal dolphin eagle owl lizard frog " +
    "beetle spider bug ant bee moth butterfly penguin parrot duck goose turtle tortoise crab lily rose daisy pepper bean beans " +
    "tea juice candy bar chocolate cereal pizza burger chicken team club fc football soccer baseball basketball hockey brothers " +
    "sisters inc company co corporation airlines airline air records the of").split(" "));

  function parsePrompt(raw) {
    const segs = raw.spec.split("//").map((s) => s.trim());
    const answers = [];
    segs.forEach((seg, ti) => {
      if (!seg) return;
      seg.split(";").map((a) => a.trim()).filter(Boolean).forEach((entry) => {
        const names = entry.split("|").map((x) => x.trim()).filter(Boolean);
        answers.push({ key: slug(names[0]), name: names[0], alts: names, tier: ti < 5 ? ti : "fools" });
      });
    });
    // words that repeat across this prompt's answers ("Lake ___", "___ Sea") also count as generic here
    const wordCount = new Map();
    for (const a of answers) for (const w of new Set(norm(a.name).split(" "))) wordCount.set(w, (wordCount.get(w) || 0) + 1);
    const generic = (w) => GENERIC.has(w) || (wordCount.get(w) || 0) >= 3;
    const strip = (n) => n.split(" ").filter((w) => !generic(w)).join(" ");

    const index = new Map(), core = new Map();
    for (const a of answers) for (const nm of a.alts) {
      const n = norm(nm);
      for (const v of variants(n)) if (v && !index.has(v)) index.set(v, a);
      const c = strip(n);
      if (c.length >= 3 && c !== n && c.length / n.length >= 0.4) for (const v of variants(c)) {
        if (!core.has(v)) core.set(v, a); else if (core.get(v) !== a) core.set(v, null); // ambiguous → unusable
      }
    }
    const last = new Map();
    if (raw.p) {
      const counts = new Map();
      for (const a of answers) {
        const w = norm(a.name).split(" ");
        if (w.length > 1) { const l = w[w.length - 1]; if (l.length >= 4) counts.set(l, (counts.get(l) || []).concat(a)); }
      }
      for (const [l, arr] of counts) if (arr.length === 1 && !index.has(l)) last.set(l, arr[0]);
    }
    return { ...raw, answers, index, core, last, strip };
  }
  const BANK = window.PROMPTS.map(parsePrompt);
  const BY_ID = new Map(BANK.map((p) => [p.id, p]));

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function lookup(prompt, n) {
    for (const v of variants(n)) {
      if (prompt.index.has(v)) return prompt.index.get(v);
      if (prompt.core.get(v)) return prompt.core.get(v);
    }
    if (prompt.last.has(n)) return prompt.last.get(n);
    return null;
  }
  // Open-ended "kinds of things" prompts, where describing words in front don't change the answer:
  // "giant donut bun" → bun, "scary nurse" → nurse.
  const MODIFIERS_OK = new Set(("fashion-hairstyle fashion-fabric fash-hat food-ice-cream food-cookie food-sandwich food-bread food-breakfast " +
    "food-pizza-topping food-condiment food-cheese food-coffee-drink home-furniture home-kitchen home-tool home-room home-boat " +
    "hol-halloween-costume hol-thanksgiving-food hol-valentine-gift hol-easter ani-farm sci-flower sci-tree").split(" "));
  function match(prompt, input) {
    const direct = matchText(prompt, input);
    if (direct) return direct;
    // "Wrap Me Up by Meghan Trainor", "Wrap Me Up - Jimmy Fallon", "Hook (pirate)"
    const trimmed = String(input).replace(/\(.*?\)/g, " ").replace(/\s+(by|from|feat\.?|ft\.?)\s+.*$/i, "").replace(/\s+[-–—]\s+.*$/, "").trim();
    if (trimmed && trimmed !== String(input).trim()) {
      const hit = matchText(prompt, trimmed);
      if (hit) return hit;
    }
    if (MODIFIERS_OK.has(prompt.id)) {
      const words = norm(input).split(" ");
      for (let i = 1; i < words.length && i <= 3; i++) {
        const tail = words.slice(i).join(" ");
        if (tail.length < 3) break;
        for (const v of variants(tail)) if (prompt.index.has(v)) return prompt.index.get(v);
      }
    }
    return null;
  }
  function matchText(prompt, input) {
    const n = norm(input);
    if (n.length < 2 && !/^\d$/.test(n)) return null;
    const hit = lookup(prompt, n);
    if (hit) return hit;
    const stripped = prompt.strip(n);
    if (stripped && stripped !== n && stripped.length >= 3) {
      const h2 = lookup(prompt, stripped);
      if (h2) return h2;
    }
    // typo tolerance
    // (real words one letter apart — river/liver, story/storm — must not collide, so: 6+ letters, same first letter)
    const tries = [n, stripped].filter((x, i, arr) => x && x.length >= 6 && arr.indexOf(x) === i);
    for (const t of tries) {
      const allow = t.length >= 10 ? 2 : 1;
      let best = null, bestD = allow + 1, tie = false;
      for (const map of [prompt.index, prompt.core]) for (const [k, a] of map) {
        if (!a || k.length < 5 || k[0] !== t[0]) continue;
        const d = lev(t, k, allow);
        if (d < bestD) { best = a; bestD = d; tie = false; }
        else if (d === bestD && a !== best) tie = true;
      }
      if (bestD <= allow && !tie) return best;
    }
    return null;
  }

  // ---------------------------------------------------------------- Supabase
  async function rpc(fn, body, ms = 5000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const res = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`, {
        method: "POST", signal: ctl.signal,
        headers: { apikey: CFG.supabaseKey, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        let msg = fn + " " + res.status;
        try { msg = (await res.json()).message || msg; } catch {}
        throw new Error(msg);
      }
      const txt = await res.text();
      return txt ? JSON.parse(txt) : null;
    } finally { clearTimeout(t); }
  }
  const statsCache = new Map();
  function loadStats(ids) {
    const need = ids.filter((id) => !statsCache.has(id));
    if (need.length) {
      const req = rpc("get_prompt_stats", { p_prompt_ids: need }).catch(() => ({}));
      for (const id of need) {
        statsCache.set(id, req.then((all) => {
          const answers = ((all && all[id]) || {}).answers || {};
          return { answers, total: Object.values(answers).reduce((x, y) => x + y, 0) };
        }));
      }
    }
    return Promise.all(ids.map((id) => statsCache.get(id)));
  }
  const withTimeout = (p, ms, fallback) => Promise.race([p, new Promise((r) => setTimeout(() => r(fallback), ms))]);

  // Blend the built-in estimate with real answers: the estimate counts as `priorWeight` pretend players.
  function shareOf(answer, stats) {
    const prior = TIERS[answer.tier]?.prior ?? 0.01;
    const c = stats.answers[answer.key] || 0;
    return (prior * CFG.priorWeight + c) / (CFG.priorWeight + stats.total);
  }

  // ---------------------------------------------------------------- storage
  const store = {
    get(k, d) { try { const v = localStorage.getItem("dig." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("dig." + k, JSON.stringify(v)); } catch {} },
  };
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngFrom(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------- prompt selection
  function dailyPrompts(key) {
    const r = rngFrom(hashStr("excavation:" + key));
    const ids = BANK.map((p) => p.id).sort();
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const out = [], cats = new Set();
    for (const id of ids) {
      const p = BY_ID.get(id);
      if (!cats.has(p.cat)) { out.push(p); cats.add(p.cat); }
      if (out.length === CFG.dailyLength) break;
    }
    return out;
  }
  // Quick Dig: 7 fresh prompts from 7 different categories, skipping today's Daily and recently seen ones.
  function quickPrompts() {
    const daily = new Set(dailyPrompts(todayKey()).map((p) => p.id));
    let seen = new Set(store.get("seen", []));
    let pool = BANK.filter((p) => !seen.has(p.id) && !daily.has(p.id));
    if (pool.length < 40) { seen = new Set(); pool = BANK.filter((p) => !daily.has(p.id)); }
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const out = [], cats = new Set();
    for (const p of pool) {
      if (!cats.has(p.cat)) { out.push(p); cats.add(p.cat); seen.add(p.id); }
      if (out.length === CFG.dailyLength) break;
    }
    store.set("seen", [...seen]);
    return out;
  }
  function nextEndlessPrompt(recentCats) {
    let seen = new Set(store.get("seen", []));
    let pool = BANK.filter((p) => !seen.has(p.id));
    if (pool.length < 10) { seen = new Set(); pool = BANK.slice(); }
    const fresh = pool.filter((p) => !recentCats.includes(p.cat));
    const from = fresh.length ? fresh : pool;
    const p = from[Math.floor(Math.random() * from.length)];
    seen.add(p.id);
    store.set("seen", [...seen]);
    return p;
  }

  // ---------------------------------------------------------------- game flow
  let state = null;
  let timerRAF = 0;

  function show(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === "screen-" + name));
  }
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function startDaily() {
    const key = todayKey();
    const done = store.get("daily." + key);
    if (done) return showEnd(done, true);
    const prompts = dailyPrompts(key);
    loadStats(prompts.map((p) => p.id));
    state = { mode: "daily", key, prompts, i: 0, points: 0, finds: [], lives: null, recentCats: [] };
    setDepth(0);
    nextPrompt();
  }
  function startQuick() {
    const prompts = quickPrompts();
    loadStats(prompts.map((p) => p.id));
    state = { mode: "quick", prompts, i: 0, points: 0, finds: [], lives: null, recentCats: [] };
    setDepth(0);
    nextPrompt();
  }
  function startEndless() {
    state = { mode: "endless", prompts: [], i: 0, points: 0, finds: [], lives: CFG.endlessLives, recentCats: [] };
    setDepth(0);
    nextPrompt();
  }

  function nextPrompt() {
    if (state.mode === "endless") {
      const p = nextEndlessPrompt(state.recentCats);
      state.prompts.push(p);
      state.recentCats = [p.cat, ...state.recentCats].slice(0, 5);
      loadStats([p.id]);
    }
    const p = state.prompts[state.i];
    state.current = { prompt: p, done: false, tried: new Set() };
    $("prompt-progress").textContent = state.mode !== "endless" ? `${state.i + 1} / ${state.prompts.length}` : `#${state.i + 1}`;
    $("prompt-cat").textContent = p.cat;
    $("prompt-lives").textContent = state.mode === "endless"
      ? (CFG.endlessLives === 1 ? "⛏️ 1 life" : "⛏️".repeat(state.lives) + "✖️".repeat(CFG.endlessLives - state.lives)) : "";
    $("btn-exit").hidden = state.mode !== "endless";
    $("prompt-q").textContent = p.q;
    $("guess-feedback").textContent = "";
    const input = $("answer-input");
    input.value = "";
    show("prompt");
    setTimeout(() => input.focus(), 50);
    startTimer();
  }

  function startTimer() {
    cancelAnimationFrame(timerRAF);
    const total = CFG.secondsPerPrompt * 1000, start = performance.now(), bar = $("timer-bar");
    const tick = (now) => {
      const left = Math.max(0, total - (now - start));
      bar.style.transform = `scaleX(${left / total})`;
      bar.classList.toggle("low", left < 6000);
      if (left <= 0) return finish(null);
      timerRAF = requestAnimationFrame(tick);
    };
    timerRAF = requestAnimationFrame(tick);
  }

  function onGuess(e) {
    e.preventDefault();
    if (!state || !state.current || state.current.done) return;
    const input = $("answer-input");
    const raw = input.value.trim();
    if (!raw) return;
    const a = match(state.current.prompt, raw);
    if (a) return finish(a);
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
    $("guess-feedback").textContent = `“${raw}” isn't on our list (yet). Try another!`;
    const n = norm(raw);
    if (!state.current.tried.has(n)) {
      state.current.tried.add(n);
      rpc("log_unlisted", { p_prompt_id: state.current.prompt.id, p_raw: raw.slice(0, 80) }).catch(() => {});
    }
    input.select();
  }

  async function finish(answer, gaveUp) {
    const cur = state.current;
    if (cur.done) return;
    cur.done = true;
    cancelAnimationFrame(timerRAF);
    const p = cur.prompt;
    const stats = await withTimeout(loadStats([p.id]).then((x) => x[0]), 1500, { answers: {}, total: 0 });
    rpc("record_answer", { p_prompt_id: p.id, p_answer_key: answer ? answer.key : null }).catch(() => {});

    let tier, shareTxt = "";
    if (!answer) {
      tier = MISS;
      if (state.mode === "endless") state.lives--;
    } else if (answer.tier === "fools") {
      tier = FOOLS;
      shareTxt = "It glitters… and technically counts.";
    } else {
      tier = tierFromShare(shareOf(answer, stats));
      shareTxt = stats.total >= 25
        ? `${(100 * (stats.answers[answer.key] || 0) / stats.total).toFixed(1)}% of ${stats.total.toLocaleString()} diggers said this`
        : "";
    }
    state.points += tier.pts;
    state.finds.push(tier.id);
    state.i++;

    $("reveal-gem").innerHTML = GEMS[tier.id];
    $("reveal-gem").style.animation = "none"; void $("reveal-gem").offsetWidth; $("reveal-gem").style.animation = "";
    $("reveal-tier").textContent = tier.name;
    $("reveal-answer").textContent = answer ? answer.name : (gaveUp ? "You set the shovel down on this one." : "Time's up. No progress this round.");
    $("reveal-points").textContent = tier.pts ? `+${tier.pts} pts · now ${fmtMiles(miles(state.points))} down` : "+0 pts";
    $("reveal-share").textContent = shareTxt;

    const ranked = p.answers.filter((a) => a.tier !== "fools").map((a) => ({ a, s: shareOf(a, stats) })).sort((x, y) => y.s - x.s);
    const pills = (arr) => arr.map((x) => `<span class="pill">${escapeHtml(x.a.name)}</span>`).join("");
    $("reveal-common").innerHTML = pills(ranked.slice(0, 5));
    const rarePool = ranked.slice(Math.max(5, Math.floor(ranked.length * 0.6)));
    for (let i = rarePool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rarePool[i], rarePool[j]] = [rarePool[j], rarePool[i]]; }
    $("reveal-rare").innerHTML = pills(rarePool.slice(0, 5));

    const over = isOver();
    $("btn-next").textContent = over ? "See how deep you got" : "Keep digging ↓";
    $("btn-exit-reveal").hidden = over || state.mode !== "endless";
    show("reveal");
    setDepth(state.points, tier.pts > 0);
    setTimeout(() => $("btn-next").focus(), 50);
  }

  const isOver = () => (state.mode === "endless" ? state.lives <= 0 : state.i >= state.prompts.length);

  function onNext() {
    if (!isOver()) return nextPrompt();
    endGame(false);
  }

  // Leave an Endless dig early and bank what you've found so far.
  function exitEndless() {
    if (!state || state.mode !== "endless") return;
    cancelAnimationFrame(timerRAF);
    if (state.current && !state.current.done) state.current.done = true; // the unanswered prompt doesn't count
    if (!state.finds.length) { state = null; return renderHome(); }
    endGame(true);
  }

  function endGame(exited) {
    const z = ZONES[zoneIndex(state.points)];
    const result = {
      mode: state.mode, key: state.key, points: state.points, finds: state.finds,
      zone: `${z[2]} ${z[3]}`, depth: fmtMiles(miles(state.points)), count: state.finds.length, exited,
    };
    if (state.mode === "daily") store.set("daily." + state.key, result);
    else if (state.mode === "quick") {
      if (state.points > store.get("quickBest", 0)) { store.set("quickBest", state.points); result.newBest = true; }
    } else if (state.points > store.get("best", 0)) { store.set("best", state.points); result.newBest = true; }
    showEnd(result, false);
  }

  const tierById = (id) => [...TIERS, FOOLS, MISS].find((t) => t.id === id) || MISS;

  function showEnd(r, replay) {
    state = state || { points: r.points };
    state.lastResult = r;
    setDepth(r.points);
    $("end-title").textContent = r.mode === "daily"
      ? (replay ? "Today's Daily Dig" : "Daily Dig complete!")
      : r.mode === "quick"
        ? (r.newBest ? "Quick Dig: new personal best!" : "Quick Dig complete!")
        : r.newBest ? "New personal best!" : r.exited ? "You climbed out safely" : "Your shovel broke!";
    $("end-gems").innerHTML = r.finds.map((id) => gemHtml(tierById(id))).join("");
    $("end-depth").textContent = `${r.zone} · ${r.depth} · ${r.points} pts`;
    $("end-stats").textContent = r.mode === "daily"
      ? "A new Daily Dig comes tomorrow. Play a Quick Dig any time."
      : r.mode === "quick"
        ? `Best Quick Dig: ${store.get("quickBest", 0)} pts`
        : `${r.count} prompt${r.count === 1 ? "" : "s"} · best ${store.get("best", 0)} pts`;
    show("end");
    syncResult(r);
  }

  // Share grid: each prompt is a shaft dug down from the surface. Rarer finds sit deeper;
  // every find is a 💎 and a miss is a 🪨. Long Endless runs wrap into blocks of 10 shafts.
  const SHAFT_DEPTH = { turquoise: 1, foolsgold: 1, quartz: 2, sapphire: 3, peridot: 4, diamond: 5, miss: 1 };
  function shaftGrid(finds) {
    const blocks = [];
    for (let i = 0; i < finds.length; i += 10) {
      const chunk = finds.slice(i, i + 10), depth = chunk.map((id) => SHAFT_DEPTH[id] || 1);
      const rows = [];
      for (let k = 1; k <= Math.max(...depth); k++) {
        rows.push(chunk.map((id, j) => (k < depth[j] ? "🟫" : k > depth[j] ? "⬛" : id === "miss" ? "🪨" : "💎")).join(""));
      }
      blocks.push(rows.join("\n"));
    }
    return blocks.join("\n\n");
  }

  function shareText(r) {
    const head = r.mode === "daily" ? `Excavation Daily ${r.key}`
      : r.mode === "quick" ? "Excavation Quick Dig" : `Excavation Endless · ${r.count} prompt${r.count === 1 ? "" : "s"}`;
    return `${head}\n${shaftGrid(r.finds)}\n${r.zone} · ${r.depth} down · ${r.points} pts\n${location.origin}${location.pathname}`;
  }
  async function onShare() {
    const r = state && state.lastResult;
    if (!r) return;
    const text = shareText(r);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast("Copied to clipboard!"); }
    } catch { /* cancelled */ }
  }


  // ---------------------------------------------------------------- players, distribution, groups
  const FIND_CODE = { turquoise: "t", quartz: "q", sapphire: "s", peridot: "p", diamond: "d", foolsgold: "f", miss: "m" };
  const CODE_FIND = Object.fromEntries(Object.entries(FIND_CODE).map(([k, v]) => [v, k]));
  const encodeFinds = (finds) => finds.map((id) => FIND_CODE[id] || "m").join("");
  // Tiny dig shafts for leaderboard rows: deeper bar = rarer find, gray stub = miss.
  const findsGems = (code) => `<span class="mini-shafts" aria-hidden="true">${[...(code || "")].map((c) => {
    const id = CODE_FIND[c];
    return `<i class="${id === "miss" ? "miss" : ""}" style="height:${id === "miss" ? 3 : 3 + 4 * (SHAFT_DEPTH[id] || 1)}px"></i>`;
  }).join("")}</span>`;
  const zoneName = (pts) => { const z = ZONES[zoneIndex(pts)]; return `${z[2]} ${z[3]}`; };
  const cleanCode = (c) => (c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  // A private random id stored on this device; the server keeps only its hash.
  function secret() {
    let s = store.get("secret");
    if (!s) { s = crypto.randomUUID() + crypto.randomUUID(); store.set("secret", s); }
    return s;
  }
  const myName = () => store.get("name", "");

  async function submitDaily(r) {
    const d = await rpc("submit_daily", { p_secret: secret(), p_day: r.key, p_finds: encodeFinds(r.finds) });
    r.submitted = true;
    store.set("daily." + r.key, r);
    return d;
  }

  async function syncResult(r) {
    const el = $("end-dist");
    if (r.mode === "quick") { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="muted small">Checking how deep everyone else got…</div>`;
    try {
      let d;
      if (r.mode === "daily") {
        d = r.submitted
          ? await rpc("get_distribution", { p_kind: "daily", p_day: r.key, p_points: r.points })
          : await submitDaily(r);
      } else {
        d = r.submitted
          ? await rpc("get_distribution", { p_kind: "endless", p_day: null, p_points: r.points })
          : await rpc("submit_endless", { p_secret: secret(), p_finds: encodeFinds(r.finds) });
        r.submitted = true;
      }
      if (state && state.lastResult === r) renderDist(d, r);
    } catch {
      if (state && state.lastResult === r) el.innerHTML = `<div class="muted small">Couldn't reach the other diggers right now.</div>`;
    }
  }

  function renderDist(d, r) {
    const mine = zoneIndex(r.points);
    const counts = d.buckets || [];
    const last = r.mode === "daily" ? 5 : Math.max(mine, 5, ...counts.map((c, i) => (c ? i : 0)));
    const others = Math.max(0, d.total - 1);
    let head;
    if (!others) head = r.mode === "daily" ? "You're the first digger to finish today!" : "You're the first to finish an Endless dig!";
    else {
      const pct = Math.min(100, Math.round((100 * d.below) / others));
      head = pct === 0
        ? (r.mode === "daily"
          ? `Shallowest dig of ${(others + 1).toLocaleString()} diggers today. Tomorrow's a fresh hole!`
          : `Everyone else's best went deeper. Keep swinging!`)
        : r.mode === "daily"
        ? `Deeper than ${pct}% of ${others.toLocaleString()} other digger${others === 1 ? "" : "s"} today`
        : `This run beats ${pct}% of ${others.toLocaleString()} other digger${others === 1 ? "'s" : "s'"} best`;
    }
    const max = Math.max(1, ...counts.slice(0, last + 1));
    $("end-dist").innerHTML = `<div class="dist-head">${head}</div>` + ZONES.slice(0, last + 1).map((z, i) => {
      const n = counts[i] || 0;
      return `<div class="dist-row${i === mine ? " mine" : ""}"><span>${z[2]} ${z[3]}</span>` +
        `<span class="dist-bar"><i style="width:${((100 * n) / max).toFixed(1)}%"></i></span>` +
        `<span class="dist-n">${i === mine ? "you · " : ""}${n.toLocaleString()}</span></div>`;
    }).join("");
  }

  // ---- group list
  function groupsMsg(t) { $("groups-msg").textContent = t || ""; }
  async function openGroups(prefill) {
    cancelAnimationFrame(timerRAF);
    show("groups");
    $("player-name").value = myName();
    if (prefill) $("join-code").value = prefill;
    groupsMsg(prefill && !myName() ? "Enter a digger name, then tap Join." : "");
    $("group-list").innerHTML = `<div class="muted small">Loading…</div>`;
    try {
      const me = await rpc("get_my_groups", { p_secret: secret() });
      if (me.name && !myName()) { store.set("name", me.name); $("player-name").value = me.name; }
      renderGroupList(me.groups || []);
    } catch {
      $("group-list").innerHTML = `<div class="muted small">Couldn't load your groups right now.</div>`;
    }
  }
  function renderGroupList(gs) {
    const el = $("group-list");
    el.innerHTML = gs.length
      ? gs.map((g) => `<button class="group-item" data-code="${g.code}"><b>${escapeHtml(g.name)}</b><span>${g.members} digger${g.members === 1 ? "" : "s"} · ${g.code}</span></button>`).join("")
      : `<div class="muted small">You're not in a group yet. Join one with a code, or create one and share its code.</div>`;
    el.querySelectorAll("[data-code]").forEach((b) => (b.onclick = () => openBoard(b.dataset.code)));
  }
  function needName() {
    const n = $("player-name").value.trim();
    if (!n) { groupsMsg("Pick a digger name first. It's what your friends will see."); $("player-name").focus(); return null; }
    store.set("name", n);
    return n;
  }
  const friendly = (e) => {
    const m = (e && e.message) || "";
    if (m.includes("no such group")) return "No group has that code. Check it and try again.";
    if (m.includes("group full")) return "That group is full.";
    if (m.includes("too many groups")) return "You've already created the maximum number of groups.";
    if (m.includes("group name")) return "Give your group a name.";
    return "Something went wrong. Try again in a moment.";
  };
  async function onJoin(e) {
    e.preventDefault();
    const code = cleanCode($("join-code").value);
    if (code.length !== 6) return groupsMsg("Group codes are 6 letters and numbers.");
    const name = needName(); if (!name) return;
    groupsMsg("Joining…");
    try {
      await rpc("join_group", { p_secret: secret(), p_code: code, p_player_name: name });
      $("join-code").value = "";
      openBoard(code);
    } catch (err) { groupsMsg(friendly(err)); }
  }
  async function onCreate(e) {
    e.preventDefault();
    const gname = $("create-name").value.trim();
    if (!gname) return groupsMsg("Give your new group a name.");
    const name = needName(); if (!name) return;
    groupsMsg("Creating…");
    try {
      const g = await rpc("create_group", { p_secret: secret(), p_group_name: gname, p_player_name: name });
      $("create-name").value = "";
      openBoard(g.code);
      toast(`Group created! Share code ${g.code} with your friends.`);
    } catch (err) { groupsMsg(friendly(err)); }
  }
  function onNameChange() {
    const n = $("player-name").value.trim();
    if (!n) return;
    store.set("name", n);
    rpc("set_player_name", { p_secret: secret(), p_name: n }).catch(() => {});
  }

  // ---- one group's board
  let board = null, boardTab = "today";
  async function openBoard(code) {
    show("board");
    board = null;
    $("board-name").textContent = "Loading…";
    $("board-code").textContent = code;
    $("board-rows").innerHTML = "";
    try {
      board = await rpc("get_group_board", { p_secret: secret(), p_code: code, p_day: todayKey() });
      $("board-name").textContent = board.name;
      renderBoard();
    } catch {
      $("board-name").textContent = "Couldn't open this group";
    }
  }
  function renderBoard() {
    if (!board) return;
    document.querySelectorAll("#screen-board .tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === boardTab));
    const val = { today: (m) => m.today, all: (m) => (m.days ? m.total : null), endless: (m) => (m.endless || null) }[boardTab];
    const ms = (board.members || []).slice().sort((a, b) => (val(b) ?? -1) - (val(a) ?? -1) || a.name.localeCompare(b.name));
    let rank = 0, prev;
    $("board-rows").innerHTML = ms.map((m, i) => {
      const v = val(m), played = v != null;
      if (v !== prev) { rank = i + 1; prev = v; }
      const detail = boardTab === "today"
        ? (played ? `${findsGems(m.today_finds)} ${zoneName(v)}` : "hasn't dug today")
        : boardTab === "all"
          ? (played ? `${m.days} daily dig${m.days === 1 ? "" : "s"}` : "no daily digs yet")
          : (played ? zoneName(v) : "no endless runs yet");
      return `<li class="${m.me ? "me" : ""}${played ? "" : " idle"}"><span class="rank">${played ? rank : "–"}</span>` +
        `<span class="who"><b>${escapeHtml(m.name)}${m.me ? " (you)" : ""}</b><small>${detail}</small></span>` +
        `<span class="score">${played ? v.toLocaleString() + " pts" : ""}</span></li>`;
    }).join("");
  }
  async function onInvite() {
    if (!board) return;
    const link = `${location.origin}${location.pathname}?join=${board.code}`;
    const text = `Join my Excavation group "${board.name}" ⛏️\nCode: ${board.code}\n${link}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast("Invite copied!"); }
    } catch { /* cancelled */ }
  }
  async function onLeave() {
    if (!board || !confirm(`Leave "${board.name}"? You can rejoin later with the code.`)) return;
    try { await rpc("leave_group", { p_secret: secret(), p_code: board.code }); } catch {}
    openGroups();
  }

  function renderHome() {
    const done = store.get("daily." + todayKey());
    $("btn-daily").innerHTML = `<span class="ico">${window.ICONS.sun}</span>${done ? "Today's result" : "Daily Dig"}`;
    setDepth(0);
    show("home");
    if (done && !done.submitted) submitDaily(done).catch(() => {});
  }

  $("tier-list").innerHTML = [...TIERS.slice(0, 1), FOOLS, ...TIERS.slice(1)]
    .map((t) => `<li>${gemHtml(t)}<b>${t.name}</b>&nbsp;· ${t.blurb} <em>${t.pts}</em></li>`).join("");

  $("btn-daily").onclick = startDaily;
  $("btn-endless").onclick = startEndless;
  $("btn-again").onclick = startEndless;
  $("btn-quick").onclick = startQuick;
  $("btn-quick-again").onclick = startQuick;
  $("btn-exit").onclick = () => { if (confirm("End this Endless dig now? Your finds so far will count.")) exitEndless(); };
  $("btn-exit-reveal").onclick = exitEndless;
  $("btn-howto").onclick = () => show("howto");
  $("btn-next").onclick = onNext;
  $("btn-share").onclick = onShare;
  $("btn-skip").onclick = () => state && state.current && !state.current.done && finish(null, true);
  $("answer-form").addEventListener("submit", onGuess);
  $("btn-boards").onclick = () => openGroups();
  $("btn-end-boards").onclick = () => openGroups();
  $("join-form").addEventListener("submit", onJoin);
  $("create-form").addEventListener("submit", onCreate);
  $("player-name").addEventListener("change", onNameChange);
  $("btn-invite").onclick = onInvite;
  $("btn-leave").onclick = onLeave;
  $("btn-board-back").onclick = () => openGroups();
  document.querySelectorAll("#screen-board .tab").forEach((t) => (t.onclick = () => { boardTab = t.dataset.tab; renderBoard(); }));
  document.querySelectorAll("[data-go=home]").forEach((b) => (b.onclick = () => { cancelAnimationFrame(timerRAF); renderHome(); }));

  window.__dig = { BANK, shaftGrid, match, miles, fmtMiles, tierFromShare, shareOf, dailyPrompts, setDepth };
  renderHome();
  const joinParam = cleanCode(new URLSearchParams(location.search).get("join"));
  if (joinParam) {
    history.replaceState(null, "", location.pathname);
    openGroups(joinParam);
  }
})();
