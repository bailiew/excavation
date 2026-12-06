// Hand-built SVG gem art for each rarity tier.
window.GEMS = {
  turquoise: `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="tq-g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#7ff3ef"/><stop offset=".45" stop-color="#2cc4c6"/><stop offset="1" stop-color="#0b7f86"/></radialGradient>
    </defs>
    <path d="M38 6 L70 12 L88 40 L84 92 L60 114 L28 110 L12 78 L14 34 Z" fill="url(#tq-g)" stroke="#08666c" stroke-width="2"/>
    <path d="M38 6 L44 40 L14 34 M44 40 L70 12 M44 40 L60 78 L84 92 M60 78 L28 110" fill="none" stroke="#ffffff" stroke-opacity=".18" stroke-width="2"/>
    <g fill="none" stroke="#a5582a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 50 L32 54 L36 66 L50 70 L58 62 L72 66 L82 58"/>
      <path d="M32 54 L30 40 L42 30 L56 34 L64 24"/>
      <path d="M50 70 L48 86 L38 96 M48 86 L64 94 L72 106"/>
      <path d="M58 62 L62 48 L76 44"/>
      <path d="M36 66 L24 76 L22 90"/>
    </g>
    <g fill="#d9a441" opacity=".85"><circle cx="42" cy="30" r="2.2"/><circle cx="62" cy="48" r="1.8"/><circle cx="48" cy="86" r="2"/></g>
    <path d="M30 18 Q40 12 52 14" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`,

  quartz: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="108" rx="50" ry="9" fill="#dfe6ee"/>
    <g stroke="#7c86c9" stroke-width="1.5" stroke-linejoin="round">
      <path d="M14 106 L14 80 L22 70 L30 80 L30 106 Z" fill="#e9ecff"/>
      <path d="M22 70 L30 80 L30 106 L22 106 Z" fill="#c9c6f3"/>
      <path d="M36 106 L36 34 L50 10 L64 34 L64 106 Z" fill="#eef0ff"/>
      <path d="M50 10 L64 34 L64 106 L50 106 Z" fill="#c4c2f2"/>
      <path d="M50 10 L36 34 L50 40 Z" fill="#ffffff"/>
      <path d="M50 10 L50 40 L64 34 Z" fill="#a9a5ea"/>
      <path d="M70 106 L74 52 L92 32 L106 52 L98 106 Z" fill="#e4e6ff"/>
      <path d="M92 32 L106 52 L98 106 L86 106 Z" fill="#b7b3ef"/>
      <path d="M92 32 L74 52 L88 58 Z" fill="#ffffff"/>
    </g>
    <path d="M42 40 L42 96" stroke="#fff" stroke-width="3" stroke-opacity=".8"/>
    <path d="M80 60 L78 96" stroke="#d8f5ef" stroke-width="3" stroke-opacity=".8"/>
  </svg>`,

  sapphire: `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 4 L88 66 Q92 104 50 116 Q8 104 12 66 Z" fill="#0b2a8f"/>
    <path d="M50 4 L66 52 L50 64 Z" fill="#3a6ef0"/>
    <path d="M50 4 L34 52 L50 64 Z" fill="#1e46c8"/>
    <path d="M50 4 L88 66 L66 52 Z" fill="#163aa8"/>
    <path d="M50 4 L12 66 L34 52 Z" fill="#2453d6"/>
    <path d="M34 52 L50 64 L66 52 L74 84 L50 96 L26 84 Z" fill="#5b8cff"/>
    <path d="M50 64 L66 52 L74 84 Z" fill="#9cc0ff"/>
    <path d="M12 66 L34 52 L26 84 Z" fill="#0f2f9e"/>
    <path d="M88 66 L66 52 L74 84 Z" fill="#2a5be0"/>
    <path d="M26 84 L50 96 L50 116 Q20 108 12 66 Z" fill="#0a2380"/>
    <path d="M74 84 L50 96 L50 116 Q80 108 88 66 Z" fill="#14389e"/>
    <path d="M40 60 L48 66 L42 78 Z" fill="#e8f0ff" opacity=".85"/>
  </svg>`,

  peridot: `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="pd-soft"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
    </defs>
    <g filter="url(#pd-soft)" stroke="#5e8f2a" stroke-opacity=".45" stroke-width="1">
      <path d="M50 6 L86 70 L80 104 L50 114 L20 104 L14 70 Z" fill="#9ccf5e" fill-opacity=".9"/>
      <path d="M50 6 L50 74 L14 70 Z" fill="#c4e58e" fill-opacity=".85"/>
      <path d="M50 6 L86 70 L50 74 Z" fill="#78b23d" fill-opacity=".85"/>
      <path d="M14 70 L50 74 L20 104 Z" fill="#a9d86b" fill-opacity=".8"/>
      <path d="M86 70 L50 74 L80 104 Z" fill="#5f9b2c" fill-opacity=".85"/>
      <path d="M50 74 L20 104 L50 114 L80 104 Z" fill="#87c04a" fill-opacity=".8"/>
      <path d="M40 30 L50 74 L32 60 Z" fill="#e6f5c9" fill-opacity=".7"/>
    </g>
    <circle cx="62" cy="88" r="6" fill="#c9eb93" opacity=".5"/>
    <circle cx="36" cy="92" r="4" fill="#4f8a22" opacity=".35"/>
  </svg>`,

  diamond: `<svg viewBox="0 0 120 110" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 10 L90 10 L114 38 L60 104 L6 38 Z" fill="#dff6ff" stroke="#7cc6e6" stroke-width="2" stroke-linejoin="round"/>
    <path d="M30 10 L44 38 L6 38 Z" fill="#ffffff"/>
    <path d="M90 10 L76 38 L114 38 Z" fill="#b9e8fb"/>
    <path d="M30 10 L60 10 L44 38 Z" fill="#eefaff"/>
    <path d="M60 10 L90 10 L76 38 Z" fill="#cdeffd"/>
    <path d="M44 38 L60 10 L76 38 Z" fill="#f7fdff"/>
    <path d="M6 38 L44 38 L60 104 Z" fill="#c4ecfb"/>
    <path d="M44 38 L76 38 L60 104 Z" fill="#eaf9ff"/>
    <path d="M76 38 L114 38 L60 104 Z" fill="#9fdcf5"/>
    <g fill="#fff"><path d="M98 4 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z"/><path d="M16 60 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" opacity=".8"/></g>
  </svg>`,

  foolsgold: `<svg viewBox="0 0 120 110" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fg-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#d4b03f"/><stop offset="1" stop-color="#8a6a18"/></linearGradient>
      <linearGradient id="fg-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2c25a"/><stop offset="1" stop-color="#7a5c12"/></linearGradient>
    </defs>
    <ellipse cx="60" cy="100" rx="52" ry="8" fill="#5b5348" opacity=".5"/>
    <path d="M16 56 L44 46 L64 56 L36 66 Z" fill="url(#fg-a)"/><path d="M16 56 L36 66 L36 98 L16 88 Z" fill="#b8932c"/><path d="M36 66 L64 56 L64 88 L36 98 Z" fill="url(#fg-b)"/>
    <path d="M54 30 L84 20 L106 32 L76 42 Z" fill="url(#fg-a)"/><path d="M54 30 L76 42 L76 80 L54 68 Z" fill="#c29d33"/><path d="M76 42 L106 32 L106 70 L76 80 Z" fill="url(#fg-b)"/>
    <path d="M80 70 L96 64 L108 70 L92 76 Z" fill="url(#fg-a)"/><path d="M80 70 L92 76 L92 96 L80 90 Z" fill="#a8851f"/><path d="M92 76 L108 70 L108 90 L92 96 Z" fill="url(#fg-b)"/>
    <path d="M60 36 L78 30" stroke="#fffbe0" stroke-width="2" opacity=".8"/>
  </svg>`,

  miss: `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 74 L26 40 L54 24 L86 30 L106 56 L98 84 L60 92 L26 88 Z" fill="#7d7670" stroke="#4d4843" stroke-width="2"/>
    <path d="M26 40 L50 52 L86 30 M50 52 L60 92 M50 52 L14 74 M50 52 L106 56" stroke="#5e5852" stroke-width="2" fill="none"/>
    <path d="M34 42 L48 34" stroke="#a9a29b" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
};
