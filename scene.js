// Procedural earth cross-section: grass → topsoil/gravel → clay → bedrock → gem rock → magma → core.
// Each band is one SVG (1000 x H), stacked top to bottom inside #world.
window.buildStrata = function (world, H, W) {
  let seed = 1234567;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  W = Math.max(360, Math.round(W));
  const rnd = (a, b) => a + r() * (b - a);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];

  // shared texture filters
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="mottle" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="4" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 -.25"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="11"/><feDisplacementMap in="SourceGraphic" scale="10"/></filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="swirl" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".006 .02" numOctaves="3" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .6  0 0 0 1.2 -.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs></svg>`;

  const band = (inner, top, bottom, extra = "") =>
    `<svg class="band" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">
      <defs><linearGradient id="g${top.slice(1)}${bottom.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g${top.slice(1)}${bottom.slice(1)})"/>
      ${extra}
      <rect width="${W}" height="${H}" fill="#000" filter="url(#mottle)" opacity=".35"/>
      ${inner}
      <rect width="${W}" height="${H}" fill="#000" filter="url(#grain)" opacity=".25"/>
    </svg>`;

  const out = [];

  // 0 — sky, grass, topsoil
  {
    const ground = 320;
    let s = `<rect width="${W}" height="${ground}" fill="url(#sky)"/>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccff5"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient></defs>
      <circle cx="${W * .84}" cy="90" r="46" fill="#fff6c9" opacity=".9"/>
      <g fill="#fff" opacity=".85"><ellipse cx="${W * .2}" cy="110" rx="70" ry="22"/><ellipse cx="${W * .2 + 50}" cy="96" rx="50" ry="24"/><ellipse cx="${W * .56}" cy="160" rx="60" ry="18"/><ellipse cx="${W * .56 + 40}" cy="148" rx="40" ry="20"/></g>`;
    // grass mass
    let grass = `M0 ${ground} `;
    for (let x = 0; x <= W; x += 8) grass += `L${x} ${ground - rnd(4, 22)} L${x + 4} ${ground + rnd(-2, 6)} `;
    grass += `L${W} ${ground + 30} L0 ${ground + 30} Z`;
    s += `<path d="${grass}" fill="#5c9b3a"/>`;
    for (let i = 0; i < W / 6; i++) { const x = rnd(0, W); s += `<path d="M${x} ${ground + 8} q${rnd(-6, 6)} ${-rnd(10, 26)} ${rnd(-10, 10)} ${-rnd(16, 34)}" stroke="${pick(["#7cbf4e", "#4f8a2f", "#9ad063", "#6aa843"])}" stroke-width="2" fill="none"/>`; }
    // topsoil
    s += `<rect y="${ground + 22}" width="${W}" height="${H - ground - 22}" fill="#3e2a1c"/>`;
    s += `<rect y="${ground + 22}" width="${W}" height="${H - ground - 22}" fill="#000" filter="url(#mottle)" opacity=".5"/>`;
    for (let i = 0; i < 40; i++) { const x = rnd(0, W), y = ground + 30; let d = `M${x} ${y}`; let cx = x, cy = y; for (let k = 0; k < 6; k++) { cx += rnd(-18, 18); cy += rnd(10, 40); d += ` L${cx} ${cy}`; } s += `<path d="${d}" stroke="#2a1a10" stroke-width="${rnd(1, 3)}" fill="none" opacity=".7"/>`; }
    for (let i = 0; i < 50; i++) s += `<ellipse cx="${rnd(0, W)}" cy="${rnd(ground + 60, H)}" rx="${rnd(3, 9)}" ry="${rnd(2, 6)}" fill="${pick(["#6d5a48", "#8a7865", "#57463a"])}"/>`;
    out.push(`<div class="stratum" style="height:${H}px"><svg class="band" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">${s}<rect y="${ground + 22}" width="${W}" height="${H - ground - 22}" fill="#000" filter="url(#grain)" opacity=".3"/></svg></div>`);
  }

  // 1 — gravel & chalky sediment
  {
    let s = "";
    for (let i = 0; i < W * .42; i++) {
      const x = rnd(0, W), y = rnd(0, H), rx = rnd(3, 16);
      s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * rnd(.5, .9)}" transform="rotate(${rnd(0, 180)} ${x} ${y})" fill="${pick(["#d9d2c5", "#c4bcae", "#ece7dd", "#a99f90", "#8f8473"])}" stroke="#5a4a38" stroke-width=".8"/>`;
    }
    for (let i = 0; i < 14; i++) s += `<ellipse cx="${rnd(0, W)}" cy="${rnd(0, H)}" rx="${rnd(60, 140)}" ry="${rnd(20, 50)}" fill="#efe9df" opacity=".18"/>`;
    out.push(`<div class="stratum" style="height:${H}px">${band(s, "#3e2a1c", "#8a6440")}</div>`);
  }

  // 2 — cracked clay
  {
    let s = "";
    for (let i = 0; i < 70; i++) {
      let x = rnd(0, W), y = rnd(0, H), d = `M${x} ${y}`;
      for (let k = 0; k < 7; k++) { x += rnd(-50, 50); y += rnd(-10, 60); d += ` L${x} ${y}`; }
      s += `<path d="${d}" stroke="#3b1e0c" stroke-width="${rnd(1.5, 3.5)}" fill="none" stroke-linejoin="round" opacity=".75"/>`;
      s += `<path d="${d}" stroke="#d99a62" stroke-width="1" fill="none" opacity=".35" transform="translate(2 1)"/>`;
    }
    for (let i = 0; i < 18; i++) s += `<rect x="${rnd(0, W)}" y="${rnd(0, H)}" width="${rnd(60, 160)}" height="${rnd(40, 120)}" fill="${pick(["#b8743a", "#9a5726", "#c7834a"])}" opacity=".25" filter="url(#rough)"/>`;
    out.push(`<div class="stratum" style="height:${H}px">${band(s, "#8a6440", "#a35a24")}</div>`);
  }

  // 3 — layered bedrock
  {
    let s = "", y = 0;
    while (y < H) {
      const h = rnd(30, 90), c = pick(["#6f6a64", "#5e5953", "#7f7871", "#66615c", "#888179", "#56524d"]);
      let top = `M0 ${y}`, bot = "";
      for (let x = 0; x <= W; x += 50) top += ` L${x} ${y + rnd(-8, 8)}`;
      for (let x = W; x >= 0; x -= 50) bot += ` L${x} ${y + h + rnd(-8, 8)}`;
      s += `<path d="${top}${bot} Z" fill="${c}" stroke="#3d3a36" stroke-width="1.5"/>`;
      y += h;
    }
    for (let i = 0; i < 40; i++) { const x = rnd(0, W), y0 = rnd(0, H); s += `<path d="M${x} ${y0} l${rnd(-20, 20)} ${rnd(20, 60)} l${rnd(-15, 15)} ${rnd(15, 40)}" stroke="#2e2b28" stroke-width="1.5" fill="none" opacity=".7"/>`; }
    out.push(`<div class="stratum" style="height:${H}px">${band(s, "#a35a24", "#4d4945", `<rect width="${W}" height="${H * .12}" fill="#8c5a32" opacity=".6"/>`)}</div>`);
  }

  // 4 — dark gem rock (garnets + rare colored gems)
  {
    let s = "";
    const crystal = (x, y, size, colors) => {
      const [a, b, c] = colors, p = (dx, dy) => `${x + dx * size} ${y + dy * size}`;
      return `<g transform="rotate(${rnd(-30, 30)} ${x} ${y})"><path d="M${p(-1, 0)} L${p(-.5, -.9)} L${p(.5, -.9)} L${p(1, 0)} L${p(.5, .9)} L${p(-.5, .9)} Z" fill="${a}"/><path d="M${p(-.5, -.9)} L${p(.5, -.9)} L${p(.2, -.2)} L${p(-.3, -.25)} Z" fill="${c}"/><path d="M${p(.5, -.9)} L${p(1, 0)} L${p(.5, .9)} L${p(.2, -.2)} Z" fill="${b}"/><path d="M${p(-.3, -.25)} L${p(.2, -.2)} L${p(.5, .9)} L${p(-.5, .9)} L${p(-1, 0)} Z" fill="${a}" opacity=".85"/></g>`;
    };
    for (let i = 0; i < 70; i++) s += `<ellipse cx="${rnd(0, W)}" cy="${rnd(0, H)}" rx="${rnd(20, 70)}" ry="${rnd(10, 30)}" fill="#1b1a19" opacity=".35"/>`;
    for (let i = 0; i < 55; i++) s += crystal(rnd(0, W), rnd(0, H), rnd(7, 20), ["#5e1515", "#8f2420", "#e07a6a"]);
    const rare = [["#0f3a9e", "#3b6ef0", "#c9dcff"], ["#3f7f1c", "#86c444", "#e2f6c5"], ["#5a3a9a", "#9b7be6", "#efe6ff"], ["#0b7f86", "#2cc4c6", "#c9fbfa"], ["#a9b8c4", "#e9f6ff", "#ffffff"]];
    for (let i = 0; i < 16; i++) s += `<g filter="url(#glow)" opacity=".95">${crystal(rnd(0, W), rnd(0, H), rnd(6, 12), pick(rare))}</g>`;
    out.push(`<div class="stratum" style="height:${H}px">${band(s, "#4d4945", "#1e1c1c")}</div>`);
  }

  // 5 — basalt with lava veins, lava tube near the bottom
  {
    let s = "";
    for (let i = 0; i < 26; i++) {
      let x = rnd(0, W), y = rnd(H * .2, H), d = `M${x} ${y}`;
      for (let k = 0; k < 8; k++) { x += rnd(-60, 60); y += rnd(-30, 50); d += ` L${x} ${y}`; }
      const w = rnd(2, 6) * (y / H + .3);
      s += `<path d="${d}" stroke="#ff4d12" stroke-width="${w}" fill="none" filter="url(#glow)" stroke-linejoin="round" opacity="${.5 + y / H / 2}"/>`;
      s += `<path d="${d}" stroke="#ffd36e" stroke-width="${w / 3}" fill="none" stroke-linejoin="round" opacity=".8"/>`;
    }
    for (let k = 0; k < 2; k++) {
      const cx = rnd(W * .15, W * .85), cy = H * rnd(.72, .9), rx = rnd(140, 220), ry = rx * .45;
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 18}" ry="${ry + 14}" fill="#0b0909"/><ellipse cx="${cx}" cy="${cy}" rx="${rx + 8}" ry="${ry + 6}" fill="#4a4442"/><ellipse cx="${cx}" cy="${cy - ry * .15}" rx="${rx}" ry="${ry * .85}" fill="#151010"/>`;
      s += `<path d="M${cx - rx * .95} ${cy + ry * .1} Q${cx} ${cy + ry * 1.05} ${cx + rx * .95} ${cy + ry * .1} Z" fill="#e3240f" filter="url(#glow)"/><path d="M${cx - rx * .7} ${cy + ry * .2} Q${cx} ${cy + ry * .6} ${cx + rx * .7} ${cy + ry * .2}" stroke="#ffb347" stroke-width="4" fill="none" opacity=".8"/>`;
      for (let j = 0; j < 6; j++) { const sx = cx + rnd(-rx * .7, rx * .7), sy = cy - ry * .8; s += `<path d="M${sx - 5} ${sy} L${sx} ${sy + rnd(16, 40)} L${sx + 5} ${sy} Z" fill="#3b3433"/>`; }
    }
    out.push(`<div class="stratum" style="height:${H}px">${band(s, "#1e1c1c", "#2a0d06", `<rect y="${H * .6}" width="${W}" height="${H * .4}" fill="#7a1a05" opacity=".35"/>`)}</div>`);
  }

  // 6 — molten core (endless mode only)
  {
    let s = `<rect width="${W}" height="${H}" fill="#fff" filter="url(#swirl)" opacity=".55"/>`;
    for (let i = 0; i < 30; i++) s += `<circle cx="${rnd(0, W)}" cy="${rnd(0, H)}" r="${rnd(8, 40)}" fill="#fff4c2" opacity="${rnd(.1, .35)}" filter="url(#glow)"/>`;
    out.push(`<div class="stratum" style="height:${H}px">${band(s, "#2a0d06", "#ffb13b", `<rect width="${W}" height="${H}" fill="#ff5a00" opacity=".35"/>`)}</div>`);
  }

  world.innerHTML = defs + out.join("") + `<div id="shaft"></div>`;
  return { groundY: 320 };
};
