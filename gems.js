// Pixel-art sprites. Each character is one pixel: "." is empty, letters look up a color in the palette.
(() => {
  const sprite = (rows, pal) => {
    const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
    let s = "";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const c = row[x]; let n = 1;
        while (row[x + n] === c) n++;
        if (pal[c]) s += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${pal[c]}"/>`;
        x += n;
      }
    });
    return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
  };

  window.GEMS = {
    turquoise: sprite([
      "....ooooooo.....", "..oowwlllmmoo...", ".owwllvlmmmmdo..", ".owlllvvmmmmddo.", "owllllmvvmmmmddo", "ollvvmmmvmmmmddo",
      "ollmvvmmvvvmmddo", "olmmmvvvvmmvvddo", ".olmmmmvmmmmddo.", ".olmmmvvmmmdddo.", "..odmmvmmmdddo..", "...ooddddddoo...", ".....oooooo.....",
    ], { o: "#064e54", w: "#d6fffb", l: "#6fe8e2", m: "#2cc4c6", d: "#0f8f96", v: "#8a4b22" }),
    quartz: sprite([
      ".......oo.......", "......owdo......", ".....owlmdo.....", ".....owlmdo..oo.", ".....owlmdo.owdo", ".oo..owlmdo.owdo", "owdo.owlmdo.olmo",
      "owdo.owlmdo.olmo", "olmo.owlmdo.olmo", "olmooowlmdooolmo", "olmdoowlmdoolmdo", "olmdoowlmdoolmdo", "oooooooooooooooo",
    ], { o: "#4b4a86", w: "#ffffff", l: "#eceeff", m: "#c9c6f3", d: "#9a96dc" }),
    sapphire: sprite([
      ".......oo.......", "......olmo......", ".....owlmmo.....", ".....owlmmo.....", "....owllmmdo....", "...owwllmmddo...", "..owwlllmmmddo..",
      "..owllllmmmddo..", ".owlllmmmmmdddo.", ".owllmmmmmmdddo.", ".ollmmmmmmddddo.", "..ollmmmmmdddo..", "...olmmmmdddo...", "....oooooooo....",
    ], { o: "#071a5c", w: "#e8f0ff", l: "#7aa5ff", m: "#2f62ea", d: "#1538a3" }),
    peridot: sprite([
      "...oooooooooo...", "..owwwllllllmo..", ".owwllllllllmmo.", "owwloooooooommdo", "owlowwlllllmomdo", "owlowlllllmmomdo", "ollolllllmmmomdo",
      "ollollllmmmmoddo", "ollolllmmmmdoddo", "ollooooooooooddo".replace(" ", ""), ".ollmmmmmmmdddo.", "..olmmmmmmdddo..", "...oooooooooo...",
    ], { o: "#2f5a10", w: "#f1ffd6", l: "#bfe87f", m: "#86c444", d: "#578f25" }),
    diamond: sprite([
      "....oooooooo....", "...owwllmmddo...", "..owwlllmmmddo..", ".owwllllmmmmddo.", "oooooooooooooooo", "owllmmmmmmmmdddo", ".owlllmmmmmdddo.",
      "..owllmmmmmddo..", "...owllmmmddo...", "....owllmddo....", ".....owlddo.....", "......owdo......", ".......oo.......",
    ], { o: "#1f6f94", w: "#ffffff", l: "#dff8ff", m: "#a5e6fb", d: "#62c3e8" }),
    foolsgold: sprite([
      "......oooooooo..", ".....owwwwwwoo..", "....owwwwwwodo..", "...oooooooodmo..", "...ollllllodmo..", "...olllmmmodmo..", ".ooolmmmmmodmo..",
      "owwoommmmmoddo..", "oooooooooooooo..", "olldoowwwwoooo..", "olldo.olllodo...", "ommdo.olmmodo...", "ooooo.oooooo....",
    ], { o: "#5a3f08", w: "#fff6bf", l: "#f2cf55", m: "#d2a52c", d: "#9c7518" }),
    miss: sprite([
      ".....oooooo.....", "...oollllmmoo...", "..ollllmmmmmdo..", ".olllmmmommmddo.", ".ollmmmommmmddo.", "olllmmoommmmmddo", "ollmmmommmmmdddo",
      "olmmmmmommmddddo", "olmmmmmmmmdddddo", ".odmmmmmdddddoo.", "..oooooooooooo..",
    ], { o: "#2e2a27", l: "#b3aca4", m: "#857d76", d: "#5d5650" }),
  };

  window.ICONS = {
    pick: sprite([
      "..oooooooo......", ".osssssssso.....", "..ooossswsso....", ".....oobbosso...", "......obbbosso..", ".....obbo.osso..", "....obbo...oso..",
      "...obbo....oso..", "..obbo.....oso..", ".obbo.......o...", ".obo............", "..o.............",
    ], { o: "#1d1410", s: "#a9b4c0", w: "#eef4fa", b: "#a4652f" }),
    sun: sprite([
      ".....yy.....", ".y...yy...y.", "..y......y..", "....yyyy....", "...ywwyyy...", "yy.ywyyyy.yy", "yy.yyyyyy.yy", "...yyyyyy...", "....yyyy....", "..y......y..", ".y...yy...y.", ".....yy.....",
    ], { y: "#ffd23f", w: "#fff8d0" }),
    bolt: sprite([
      "......oooo", ".....oyyo.", "....oyyo..", "...oyyo...", "..oyyyooo.", ".oyyyyyyo.", ".ooooyyo..", "...oyyo...", "..oyyo....", ".oyoo.....", ".oo.......",
    ], { o: "#7a4b00", y: "#ffd23f" }),
    loop: sprite([
      "..bbb....bbb..", ".bbbbb..bbbbb.", "bb...bbbb...bb", "bb....bb....bb", "bb....bb....bb", "bb...bbbb...bb", ".bbbbb..bbbbb.", "..bbb....bbb..",
    ], { b: "#3b6ef0" }),
    trophy: sprite([
      "..oooooooo..", "ooowyyyydooo", "o.owyyyydo.o", "o.owyyyydo.o", ".oowyyyydoo.", "...owyydo...", "....oyyo....", ".....oo.....", "....oyyo....", "...oyyyyo...", "...oooooo...",
    ], { o: "#6a4300", y: "#ffc93c", w: "#fff3b8", d: "#d18f12" }),
  };
})();
