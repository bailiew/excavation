// Pixel-art earth cross-section: grass → topsoil → gravel → clay → bedrock → gem rock → magma → core.
// Each layer is drawn on a tiny canvas (1 canvas pixel = PX screen pixels) and scaled up with hard edges.
window.buildStrata = function (world, H, W) {
  const PX = 4, w = Math.ceil(Math.max(360, W) / PX), h = Math.round(H / PX), GROUND = 80;
  let seed = 1234567;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rnd = (a, b) => a + r() * (b - a);
  const int = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  world.innerHTML = "";
  const layer = (draw) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h; c.className = "stratum"; c.style.height = H + "px";
    const g = c.getContext("2d");
    const box = (x, y, bw, bh, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh)); };
    const dot = (x, y, col) => box(x, y, 1, 1, col);
    // blend down a list of colors using an ordered-dither pattern instead of a smooth gradient
    const dither = (cols, y0 = 0, y1 = h) => {
      for (let y = y0; y < y1; y++) {
        const t = ((y - y0) / (y1 - y0)) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(t)), f = t - i;
        for (let x = 0; x < w; x++) dot(x, y, f > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? cols[i + 1] : cols[i]);
      }
    };
    const blob = (cx, cy, rx, ry, light, mid, dark) => {
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
        if ((x * x) / (rx * rx + 0.6) + (y * y) / (ry * ry + 0.6) > 1) continue;
        dot(cx + x, cy + y, x + y * 1.5 < -rx * 0.6 ? light : x + y * 1.5 > rx * 0.7 ? dark : mid);
      }
    };
    const crack = (x, y, len, col, thick = 1, drift = 0.5, glow) => {
      for (let i = 0; i < len; i++) {
        if (glow) box(x - 1, y - 1, thick + 2, 3, glow);
        box(x, y, thick, 1, col);
        if (r() < drift) x += r() < 0.5 ? -1 : 1; else y += 1;
      }
    };
    draw({ g, box, dot, dither, blob, crack });
    world.appendChild(c);
  };

  // 0 — sky, grass, topsoil
  layer(({ box, dot, dither, blob, crack }) => {
    dither(["#4fa4ee", "#7cc4f7", "#aee0fb", "#dff5ff"], 0, GROUND);
    const sx = Math.round(w * 0.84);
    blob(sx, 22, 11, 11, "#fff8d0", "#ffe36b", "#ffc93c");
    for (const [x, y, s] of [[w * 0.2, 28, 1], [w * 0.56, 42, 0.8], [w * 0.95, 52, 0.7]]) {
      box(x - 16 * s, y, 34 * s, 5 * s, "#ffffff"); box(x - 10 * s, y - 4 * s, 20 * s, 5 * s, "#ffffff");
      box(x - 4 * s, y - 7 * s, 10 * s, 4 * s, "#ffffff"); box(x - 16 * s, y + 4 * s, 34 * s, 2, "#c5e4f7");
    }
    dither(["#5a3a22", "#4a2f1c", "#3e2a1c"], GROUND, h);
    for (let i = 0; i < w * 1.6; i++) box(int(0, w), int(GROUND + 8, h), int(1, 3), 1, pick(["#2d1c11", "#6b4730", "#34221a"]));
    for (let i = 0; i < w / 14; i++) crack(int(0, w), GROUND + 6, int(16, 46), "#2a1a10", 1, 0.45);
    for (let i = 0; i < w / 7; i++) { const s = int(1, 3); blob(int(0, w), int(GROUND + 18, h), s + 1, s, "#a8937c", "#7d6a57", "#544436"); }
    box(0, GROUND, w, 4, "#4f9a35");
    for (let x = 0; x < w; x++) {
      const up = int(0, 5), down = int(1, 5);
      box(x, GROUND - up, 1, up, pick(["#7ed957", "#5fbf3f", "#4f9a35"]));
      box(x, GROUND + 4, 1, down, "#3b7a28");
      dot(x, GROUND, "#8fe866");
    }
    for (let i = 0; i < w / 18; i++) {
      const x = int(2, w - 3), c = pick(["#ff6b8b", "#ffd23f", "#ffffff", "#b58cff"]);
      box(x, GROUND - 7, 1, 7, "#3b7a28"); box(x - 1, GROUND - 8, 3, 1, c); box(x, GROUND - 9, 1, 3, c); dot(x, GROUND - 8, "#fff3b0");
    }
  });

  // 1 — gravel
  layer(({ dither, blob, box }) => {
    dither(["#3e2a1c", "#57402c", "#6f5238", "#8a6440"]);
    for (let i = 0; i < w * 1.5; i++) box(int(0, w), int(0, h), int(1, 2), 1, pick(["#2d1f14", "#a27a52"]));
    const stones = [["#ece7dd", "#c4bcae", "#8f8473"], ["#d0c8ba", "#a99f90", "#766b5b"], ["#f3d9b5", "#cfa878", "#946e45"], ["#bcc3c9", "#929ba3", "#626b73"]];
    for (let i = 0; i < w * 0.75; i++) { const s = int(1, 5); blob(int(0, w), int(0, h), s + int(0, 2), s, ...pick(stones)); }
  });

  // 2 — cracked clay
  layer(({ dither, crack, box }) => {
    dither(["#8a6440", "#a8672f", "#b86f35", "#a35a24"]);
    for (let i = 0; i < w / 4; i++) box(int(-10, w), int(0, h), int(10, 30), int(2, 6), pick(["#c27c42", "#96531f", "#b2682f"]));
    for (let i = 0; i < w / 5; i++) { const x = int(0, w), y = int(-10, h), len = int(20, 70), s = seed; crack(x + 1, y, len, "#e0a36c", 1, 0.55); seed = s; crack(x, y, len, "#4a240e", 1, 0.55); }
  });

  // 3 — layered bedrock
  layer(({ box, crack, dither }) => {
    dither(["#a35a24", "#6f5a4b"], 0, 16);
    const greys = ["#6f6a64", "#5e5953", "#7f7871", "#66615c", "#888179", "#56524d"];
    let y = 10, last = "";
    while (y < h) {
      const t = int(7, 20); let col = pick(greys); while (col === last) col = pick(greys); last = col;
      let off = 0;
      for (let x = 0; x < w; x += 4) {
        off = Math.max(-3, Math.min(3, off + int(-1, 1)));
        box(x, y + off, 4, t + 6, col); box(x, y + off, 4, 1, "#a39c94"); box(x, y + off - 1, 4, 1, "#3a3733");
      }
      for (let i = 0; i < w / 6; i++) box(int(0, w), y + int(4, t), int(1, 4), 1, pick(["#4b4743", "#938c84"]));
      y += t;
    }
    for (let i = 0; i < w / 10; i++) crack(int(0, w), int(0, h), int(12, 34), "#2b2926", 1, 0.4);
  });

  // 4 — gem rock
  layer(({ dither, blob, box, dot }) => {
    dither(["#4d4945", "#383538", "#2a282d", "#1e1c22"]);
    for (let i = 0; i < w / 2; i++) { const s = int(2, 7); blob(int(0, w), int(0, h), s * 2, s, "#47444b", "#302e35", "#19181d"); }
    const gem = (x, y, s, [l, m, d]) => {
      for (let j = -s; j <= s; j++) {
        const half = j < -s / 3 ? s - Math.floor((-s / 3 - j) / 1.2) : Math.round((s - j) * 0.75);
        for (let k = -half; k <= half; k++) dot(x + k, y + j, Math.abs(k) === half || Math.abs(j) === s ? "#0e0d12" : k < -half / 3 ? l : k > half / 3 ? d : m);
      }
      dot(x - 1, y - s + 2, "#ffffff");
    };
    const cols = [["#c9fbfa", "#2cc4c6", "#0f8f96"], ["#ffffff", "#d9d6fb", "#9a96dc"], ["#9cc0ff", "#2f62ea", "#1538a3"], ["#e2f6c5", "#86c444", "#4b8220"], ["#ffffff", "#a5e6fb", "#62c3e8"], ["#ffb3a8", "#d6392f", "#861b17"]];
    for (let i = 0; i < w / 5; i++) {
      const x = int(0, w), y = int(6, h - 6), c = pick(cols);
      gem(x, y, int(3, 6), c);
      if (r() < 0.5) gem(x + int(5, 8), y + int(1, 4), 3, c);
    }
    for (let i = 0; i < w / 8; i++) { const x = int(0, w), y = int(0, h); box(x - 1, y, 3, 1, "#fff8d0"); box(x, y - 1, 1, 3, "#fff8d0"); }
  });

  // 5 — basalt with lava veins and pools
  layer(({ dither, crack, box, blob, dot }) => {
    dither(["#1e1c22", "#2a1a1a", "#42140d", "#6b1a08"]);
    for (let i = 0; i < w / 3; i++) { const s = int(2, 6); blob(int(0, w), int(0, h), s * 2, s, "#4a3836", "#2a2021", "#140f11"); }
    for (let i = 0; i < w / 9; i++) {
      const x = int(0, w), y = int(10, h), len = int(40, 120), s = seed;
      crack(x, y, len, "#ff5a1a", 2, 0.6, "#a3200a"); seed = s; crack(x, y, len, "#ffd23f", 1, 0.6);
    }
    for (let p = 0; p < Math.max(2, w / 110); p++) {
      const x = int(0, w - 50), y = int(h * 0.55, h - 24), pw = int(36, 70);
      box(x - 2, y - 10, pw + 4, 22, "#120c0d"); box(x, y, pw, 10, "#e3340f"); box(x, y, pw, 2, "#ffd23f"); box(x, y + 2, pw, 2, "#ff8a1f");
      for (let i = 0; i < 8; i++) { const bx = x + int(2, pw - 3); dot(bx, y - int(1, 7), pick(["#ffd23f", "#ff8a1f"])); box(x + int(0, pw - 3), y - 10, 2, int(2, 6), "#3b2a29"); }
    }
  });

  // 6 — molten core
  layer(({ dither, box, blob }) => {
    dither(["#6b1a08", "#c22d0a", "#ff5a1a", "#ff8a1f", "#ffb62e", "#ffe36b", "#fff8d0"]);
    for (let i = 0; i < w * 1.2; i++) { const y = int(0, h); box(int(-10, w), y, int(4, 22), int(1, 2), pick(y < h / 2 ? ["#ff8a1f", "#a3200a", "#ffd23f"] : ["#ffd23f", "#fff8d0", "#ff8a1f"])); }
    for (let i = 0; i < w / 12; i++) { const s = int(2, 6); blob(int(0, w), int(0, h), s, s, "#ffffff", "#fff3b0", "#ffb62e"); }
  });

  const shaft = document.createElement("div");
  shaft.id = "shaft";
  shaft.innerHTML = `<span class="pick">${window.ICONS.pick}</span>`;
  world.appendChild(shaft);
};
