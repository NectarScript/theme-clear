// Original scenes by NectarScript (2027), Apache-2.0. Not derived from theme-examples.
// Three places, each drawn twice: a light scene for light windows and a dark one for dark windows, so day/night can
// swap them. Same rules as the other scenes: plain SVG and CSS, no filters, detail at the edges, the middle kept calm.

const W = 1600
const H = 1000
const STILL = '@media (prefers-reduced-motion: reduce) { * { animation: none !important } }'

function svg(style: string, defs: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><style>${style} ${STILL}</style><defs>${defs}</defs>${body}</svg>`
}

/** A repeatable stream of numbers in [0, 1): the same seed draws the same scene every time. */
function random(seed: number): () => number {
  let s = seed

  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** An x near the left or right edge, never in the middle third where the chat sits. */
function edgeX(r: number, reach = 440): number {
  return r < 0.5 ? r * 2 * reach : W - (r - 0.5) * 2 * reach
}

const n = (value: number): string => value.toFixed(1)

function glow(id: string, color: string, peak: number): string {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${peak}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

function fall(id: string, top: string, bottom: string): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`
}

// ---------------------------------------------------------------------------------------------------------------
// Monsoon: rain on a window. Streaks fall at a slant, drops bead on the glass and slide, puddles ripple below.

type Tone = { streak: string; streakAlpha: number; drop: string; ripple: string }

function rain(tone: Tone): string {
  const r = random(7)
  let out = ''

  for (let i = 0; i < 110; i++) {
    const inMiddle = i % 5 === 0
    const x = inMiddle ? 480 + r() * 640 : edgeX(r(), 520)
    const y = -160 + r() * 200
    const len = 38 + r() * 46
    const alpha = tone.streakAlpha * (inMiddle ? 0.35 : 0.6 + r() * 0.4)
    const dur = 0.9 + r() * 0.8
    out += `<line class="streak" x1="${n(x)}" y1="${n(y)}" x2="${n(x - len * 0.18)}" y2="${n(y + len)}" stroke="${tone.streak}" stroke-opacity="${alpha.toFixed(2)}" stroke-width="${(1 + r() * 1.2).toFixed(1)}" stroke-linecap="round" style="animation-duration:${dur.toFixed(2)}s;animation-delay:-${(r() * 3).toFixed(2)}s"/>`
  }

  for (let i = 0; i < 18; i++) {
    const x = edgeX(r(), 380)
    const y = 80 + r() * 560
    const size = 4 + r() * 7
    out += `<g class="bead" style="animation-duration:${(9 + r() * 10).toFixed(1)}s;animation-delay:-${(r() * 18).toFixed(1)}s"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(size * 0.8)}" ry="${n(size)}" fill="url(#bead)"/><circle cx="${n(x - size * 0.25)}" cy="${n(y - size * 0.35)}" r="${n(size * 0.25)}" fill="${tone.drop}" fill-opacity="0.8"/></g>`
  }

  for (let i = 0; i < 9; i++) {
    const x = edgeX(r(), 560)
    const y = 940 + r() * 50
    out += `<ellipse class="ripple" cx="${n(x)}" cy="${n(y)}" rx="34" ry="8" fill="none" stroke="${tone.ripple}" stroke-width="1.6" style="transform-origin:${n(x)}px ${n(y)}px;animation-delay:-${(r() * 3.2).toFixed(2)}s"/>`
  }

  return out
}

const RAIN_STYLE = `.streak{animation:pour linear infinite}
  .bead{animation:slide ease-in infinite}
  .ripple{animation:ring 3.2s ease-out infinite}
  .breathe{animation:breathe 7s ease-in-out infinite alternate}
  .flicker{animation:flicker 5s steps(1) infinite}
  @keyframes pour{from{transform:translate(0,0)}to{transform:translate(-200px,1250px)}}
  @keyframes slide{0%,62%{transform:translateY(0);opacity:1}100%{transform:translateY(320px);opacity:0}}
  @keyframes ring{from{transform:scale(0.2);opacity:0.9}to{transform:scale(2.4);opacity:0}}
  @keyframes breathe{from{opacity:0.55}to{opacity:1}}
  @keyframes flicker{0%,100%{opacity:1}47%{opacity:0.35}50%{opacity:1}}`

/** Rooftops and palms along the bottom: one shape, filled per scene. */
function skyline(): string {
  return `M0 1000 L0 842 L70 842 L70 812 L160 812 L160 860 L230 860 L230 790 L250 770 L270 790 L270 850 L360 850 L360 880 L470 880 L470 900 L1130 900 L1130 872 L1250 872 L1250 820 L1320 820 L1320 800 L1400 800 L1400 846 L1480 846 L1480 812 L1600 812 L1600 1000Z`
}

function palm(x: number, y: number, scale: number, fill: string): string {
  const frond = (angle: number) =>
    `<path d="M0 0 q60 -30 130 10 q-70 -10 -130 -2z" fill="${fill}" transform="rotate(${angle})"/>`

  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-6 0 q-14 160 4 300 l16 0 q-14 -150 0 -300z" fill="${fill}"/><g class="sway">${[-160, -120, -70, -20, 20, 60].map(frond).join('')}</g></g>`
}

export function monsoonSvg(): string {
  const tone = { streak: '#5f7a76', streakAlpha: 0.38, drop: '#ffffff', ripple: '#7c9590' }

  return svg(
    `${RAIN_STYLE} .sway{transform-origin:0 0;animation:sway 6s ease-in-out infinite alternate}
     @keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}`,
    `${fall('sky', '#c7d4d2', '#eef1ec')}${glow('mist', '#ffffff', 0.55)}
     <radialGradient id="bead" cx="0.4" cy="0.35"><stop offset="0" stop-color="#ffffff" stop-opacity="0.75"/><stop offset="1" stop-color="#8fa8a3" stop-opacity="0.35"/></radialGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>
     <ellipse class="breathe" cx="800" cy="520" rx="760" ry="300" fill="url(#mist)"/>
     <path d="${skyline()}" fill="#b9c7c2"/>
     ${palm(120, 700, 1, '#9fb2ac')}${palm(1500, 680, 1.1, '#9fb2ac')}${palm(1390, 760, 0.7, '#aebdb8')}
     ${rain(tone)}`,
  )
}

export function monsoonNightSvg(): string {
  const tone = { streak: '#a9cbe8', streakAlpha: 0.32, drop: '#ffd8a0', ripple: '#6e90b3' }
  const r = random(11)
  let windows = ''

  for (let i = 0; i < 26; i++) {
    const x = edgeX(r(), 480)
    const y = 885 + r() * 60
    const lit = r() > 0.35
    windows += `<rect ${lit && r() > 0.7 ? 'class="flicker" ' : ''}x="${n(x)}" y="${n(y)}" width="10" height="14" rx="1.5" fill="${lit ? '#ffc56b' : '#1f3550'}" fill-opacity="${lit ? 0.85 : 1}" style="animation-delay:-${(r() * 5).toFixed(1)}s"/>`
  }

  return svg(
    `${RAIN_STYLE} .sway{transform-origin:0 0;animation:sway 6s ease-in-out infinite alternate}
     @keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}`,
    `${fall('sky', '#08111f', '#152840')}${glow('lamp', '#ffb457', 0.55)}${glow('neon', '#4fd1c5', 0.28)}${glow('far', '#ff7eb6', 0.22)}
     <radialGradient id="bead" cx="0.4" cy="0.35"><stop offset="0" stop-color="#ffe2b8" stop-opacity="0.7"/><stop offset="1" stop-color="#2b4668" stop-opacity="0.4"/></radialGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>
     <ellipse class="breathe" cx="150" cy="880" rx="300" ry="240" fill="url(#lamp)"/>
     <ellipse class="breathe" cx="1450" cy="860" rx="340" ry="260" fill="url(#lamp)" style="animation-delay:-3s"/>
     <ellipse class="breathe" cx="1240" cy="700" rx="180" ry="140" fill="url(#neon)" style="animation-delay:-5s"/>
     <ellipse class="breathe" cx="360" cy="720" rx="160" ry="120" fill="url(#far)" style="animation-delay:-2s"/>
     <path d="${skyline()}" fill="#0d1a2c"/>${windows}
     ${palm(120, 700, 1, '#07101c')}${palm(1500, 680, 1.1, '#07101c')}${palm(1390, 760, 0.7, '#0a1524')}
     ${rain(tone)}`,
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Diwali: by day, marigold garlands hang from the top and rangoli turns in the corners; by night, fairy lights swag
// across the top, a row of diyas flickers along the bottom, and lanterns drift up the edges.

function garlands(): string {
  const r = random(23)
  let out = '<path d="M-20 18 Q400 60 800 22 T1620 18" fill="none" stroke="#7c4a1e" stroke-width="3"/>'

  for (let i = 0; i < 22; i++) {
    const x = 20 + i * 74 + r() * 10
    const inMiddle = x > 470 && x < 1130
    const count = inMiddle ? 3 + Math.floor(r() * 2) : 6 + Math.floor(r() * 4)
    let beads = ''

    for (let b = 0; b < count; b++) {
      beads += `<circle cx="0" cy="${30 + b * 21}" r="11" fill="${b % 2 === 0 ? '#f59e0b' : '#f97316'}"/><circle cx="-3" cy="${27 + b * 21}" r="4" fill="#fde68a" fill-opacity="0.7"/>`
    }

    const leaf = i % 2 === 0
      ? `<ellipse cx="14" cy="30" rx="8" ry="18" fill="#4d7c0f" transform="rotate(-24 14 30)"/><ellipse cx="-14" cy="30" rx="8" ry="18" fill="#65a30d" transform="rotate(24 -14 30)"/>`
      : ''
    out += `<g transform="translate(${n(x)} 20)"><g class="swing" style="animation-duration:${(4 + r() * 3).toFixed(1)}s;animation-delay:-${(r() * 4).toFixed(1)}s">${leaf}<line x1="0" y1="0" x2="0" y2="${30 + count * 21}" stroke="#7c4a1e" stroke-width="1.5"/>${beads}<path d="M-5 ${30 + count * 21} l5 16 l5 -16z" fill="#dc2626"/></g></g>`
  }

  return out
}

function rangoli(cx: number, cy: number, radius: number): string {
  const rings = [
    { count: 8, r: radius, rx: radius * 0.26, ry: radius * 0.1, color: '#ec4899' },
    { count: 12, r: radius * 0.72, rx: radius * 0.18, ry: radius * 0.07, color: '#14b8a6' },
    { count: 16, r: radius * 0.5, rx: radius * 0.12, ry: radius * 0.05, color: '#f59e0b' },
    { count: 8, r: radius * 0.28, rx: radius * 0.1, ry: radius * 0.05, color: '#8b5cf6' },
  ]
  let out = `<circle r="${n(radius * 1.18)}" fill="none" stroke="#f97316" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="4 10"/>`

  rings.forEach((ring, index) => {
    let petals = ''

    for (let p = 0; p < ring.count; p++) {
      const angle = (360 / ring.count) * p
      petals += `<ellipse cx="${n(ring.r)}" cy="0" rx="${n(ring.rx)}" ry="${n(ring.ry)}" fill="${ring.color}" transform="rotate(${angle})"/>`
    }

    out += `<g class="${index % 2 === 0 ? 'turn' : 'turn back'}">${petals}</g>`
  })

  return `<g transform="translate(${cx} ${cy})" opacity="0.4">${out}<circle r="${n(radius * 0.1)}" fill="#dc2626"/></g>`
}

export function marigoldSvg(): string {
  const r = random(29)
  let petals = ''

  for (let i = 0; i < 12; i++) {
    const x = edgeX(r(), 420)
    petals += `<ellipse class="petal" cx="${n(x)}" cy="-30" rx="7" ry="4" fill="${r() > 0.5 ? '#f97316' : '#f59e0b'}" style="animation-duration:${(16 + r() * 14).toFixed(1)}s;animation-delay:-${(r() * 30).toFixed(1)}s"/>`
  }

  return svg(
    `.swing{transform-origin:0 0;animation:swing ease-in-out infinite alternate}
     .turn{animation:turn 160s linear infinite}.turn.back{animation-direction:reverse}
     .petal{animation:drift linear infinite}
     @keyframes swing{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
     @keyframes turn{to{transform:rotate(360deg)}}
     @keyframes drift{from{transform:translate(0,0) rotate(0)}50%{transform:translate(40px,540px) rotate(200deg)}to{transform:translate(-20px,1080px) rotate(400deg)}}`,
    `${fall('paper', '#fdf6e9', '#f6e6cc')}${glow('sun', '#ffd58a', 0.45)}`,
    `<rect width="${W}" height="${H}" fill="url(#paper)"/>
     <ellipse cx="800" cy="1000" rx="900" ry="300" fill="url(#sun)"/>
     ${rangoli(50, 960, 180)}${rangoli(1550, 955, 195)}
     ${petals}${garlands()}`,
  )
}

function diya(x: number, y: number, r: () => number): string {
  const dur = (0.18 + r() * 0.2).toFixed(2)

  return `<g transform="translate(${n(x)} ${n(y)})">
    <ellipse class="halo" cx="0" cy="-26" rx="70" ry="60" fill="url(#halo)" style="animation-delay:-${(r() * 3).toFixed(1)}s"/>
    <g class="flame" style="animation-duration:${dur}s"><path d="M0 -58 C12 -40 12 -24 0 -16 C-12 -24 -12 -40 0 -58Z" fill="url(#flame)"/><path d="M0 -42 C5 -34 5 -26 0 -22 C-5 -26 -5 -34 0 -42Z" fill="#fffbe8"/></g>
    <path d="M-34 -14 Q0 -4 34 -14 Q30 14 0 16 Q-30 14 -34 -14Z" fill="url(#clay)"/>
    <path d="M-34 -14 Q0 -4 34 -14" fill="none" stroke="#f59e0b" stroke-width="2"/>
    <path d="M-22 2 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4" fill="none" stroke="#fcd34d" stroke-opacity="0.6" stroke-width="1.5"/>
  </g>`
}

export function diyaNightSvg(): string {
  const r = random(31)
  let bulbs = ''
  let diyas = ''
  let lanterns = ''

  // Two swags of lights; each bulb sits on the curve y = top + sag * sin.
  for (const [from, to, top, sag] of [[-20, 800, 30, 90], [800, 1620, 30, 90]] as const) {
    bulbs += `<path d="M${from} ${top} Q${(from + to) / 2} ${top + sag * 2} ${to} ${top}" fill="none" stroke="#3b2a1a" stroke-width="2"/>`

    for (let i = 1; i < 18; i++) {
      const t = i / 18
      const x = from + (to - from) * t
      const y = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top
      const color = ['#ffd27a', '#fff1c4', '#ffb347', '#ff9f68'][i % 4]
      bulbs += `<circle class="twinkle" cx="${n(x)}" cy="${n(y + 7)}" r="5" fill="${color}" style="animation-delay:-${(r() * 4).toFixed(1)}s"/><circle cx="${n(x)}" cy="${n(y + 7)}" r="16" fill="url(#bulb)"/>`
    }
  }

  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 177 + (r() - 0.5) * 30
    diyas += diya(x, 966 + r() * 10, r)
  }

  for (let i = 0; i < 5; i++) {
    const x = edgeX(r(), 360)
    lanterns += `<g class="lantern" style="animation-duration:${(70 + r() * 40).toFixed(0)}s;animation-delay:-${(r() * 100).toFixed(0)}s"><g transform="translate(${n(x)} 1080) scale(${(0.6 + r() * 0.6).toFixed(2)})"><ellipse cx="0" cy="-10" rx="60" ry="60" fill="url(#lanternGlow)"/><path d="M-16 -30 L16 -30 L12 10 L-12 10Z" fill="#ff9a3c"/><path d="M-12 10 L12 10" stroke="#ffe3a3" stroke-width="3"/></g></g>`
  }

  return svg(
    `.flame{transform-origin:0 -16px;animation:flick ease-in-out infinite alternate}
     .halo{animation:pulse 2.6s ease-in-out infinite alternate}
     .twinkle{animation:twinkle 3.2s ease-in-out infinite alternate}
     .lantern{animation:rise linear infinite}
     @keyframes flick{from{transform:scale(1,1) skewX(-3deg)}to{transform:scale(0.92,1.1) skewX(4deg)}}
     @keyframes pulse{from{opacity:0.7}to{opacity:1}}
     @keyframes twinkle{from{opacity:0.45}to{opacity:1}}
     @keyframes rise{from{transform:translate(0,0);opacity:0}8%{opacity:1}80%{opacity:0.8}to{transform:translate(50px,-1200px);opacity:0}}`,
    `<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120a1d"/><stop offset="0.6" stop-color="#1f0e22"/><stop offset="1" stop-color="#2d1216"/></linearGradient>
     ${glow('halo', '#ffb347', 0.5)}${glow('bulb', '#ffcc70', 0.35)}${glow('lanternGlow', '#ff9a3c', 0.45)}${glow('floor', '#ff8a3d', 0.3)}
     <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a"/><stop offset="0.6" stop-color="#ffc247"/><stop offset="1" stop-color="#fff3c4"/></linearGradient>
     <linearGradient id="clay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b45f2a"/><stop offset="1" stop-color="#5b2a12"/></linearGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#dusk)"/>
     <ellipse cx="800" cy="1010" rx="900" ry="170" fill="url(#floor)"/>
     ${lanterns}${bulbs}${diyas}`,
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Himalaya: layered ranges under a wide sky, prayer flags fluttering in the top corners. Morning has drifting clouds
// and a pair of birds; night has stars, a moon and now and then a shooting star.

/**
 * A range from left to right: `base` its mean height, `amp` how far peaks rise. Sharp peaks for the far ranges,
 * rolling hills (curves through the midpoints) for the near ones.
 */
function range(seed: number, base: number, amp: number, step: number, isRolling = false): string {
  const r = random(seed)
  const points: [number, number][] = [[0, base - r() * amp * 0.5]]

  for (let x = step; x <= W + step; x += step) {
    points.push([Math.min(x - step / 2, W), base - Math.pow(r(), 1.6) * amp])
    points.push([Math.min(x, W), base - r() * amp * 0.35])
  }

  let d = `M0 ${H} L${n(points[0]![0])} ${n(points[0]![1])}`

  points.slice(1).forEach(([x, y], i) => {
    const next = points[i + 2]
    d += isRolling && next !== undefined ? ` Q${n(x)} ${n(y)} ${n((x + next[0]) / 2)} ${n((y + next[1]) / 2)}` : ` L${n(x)} ${n(y)}`
  })

  return `${d} L${W} ${H}Z`
}

const RANGES = [
  { d: range(41, 700, 230, 170), y0: 470, y1: 760 },
  { d: range(43, 790, 150, 150), y0: 630, y1: 860 },
  { d: range(47, 880, 80, 240, true), y0: 760, y1: 940 },
  { d: range(53, 955, 45, 300, true), y0: 880, y1: 1000 },
]

function flags(colors: readonly string[], rope: string): string {
  let out = ''

  for (const [x0, y0, x1, y1, qx, qy] of [[-20, 40, 520, 170, 250, 150], [1080, 170, 1620, 40, 1350, 150]] as const) {
    out += `<path d="M${x0} ${y0} Q${qx} ${qy} ${x1} ${y1}" fill="none" stroke="${rope}" stroke-width="2"/>`

    for (let i = 1; i < 14; i++) {
      const t = i / 14
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * qx + t * t * x1
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * qy + t * t * y1
      out += `<rect class="flag" x="${n(x)}" y="${n(y)}" width="26" height="32" fill="${colors[i % colors.length]}" style="transform-origin:${n(x)}px ${n(y)}px;animation-delay:-${(i * 0.37).toFixed(2)}s"/>`
    }
  }

  return out
}

const FLAG_STYLE = `.flag{animation:flutter 1.8s ease-in-out infinite alternate}
  @keyframes flutter{from{transform:skewY(-7deg) scaleX(0.94)}to{transform:skewY(6deg) scaleX(1.04)}}`

export function himalayaSvg(): string {
  const fills = ['#c5d2de', '#a8b9c9', '#8ea3b6', '#74899d']
  const ranges = RANGES.map(({ d, y0, y1 }, i) =>
    `<linearGradient id="r${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${i === 0 ? '#ffffff' : fills[i]}"/><stop offset="${i === 0 ? 0.32 : 0.18}" stop-color="${i === 0 ? '#f3f6f9' : fills[i]}"/><stop offset="1" stop-color="${fills[i]}"/></linearGradient>`)
  const clouds = [[220, 300, 260], [1320, 250, 300], [700, 420, 220], [1100, 470, 180]]
    .map(([x, y, w], i) => `<g class="cloud" style="animation-duration:${90 + i * 25}s;animation-delay:-${i * 20}s"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${(w ?? 0) * 0.22}" fill="url(#cloud)"/></g>`)
    .join('')

  return svg(
    `${FLAG_STYLE}
     .cloud{animation:float ease-in-out infinite alternate}
     .birds{animation:glide 60s linear infinite}
     .wing{transform-origin:center;animation:flap 0.9s ease-in-out infinite alternate}
     @keyframes float{from{transform:translateX(-80px)}to{transform:translateX(80px)}}
     @keyframes glide{from{transform:translate(-200px,40px)}to{transform:translate(1900px,-60px)}}
     @keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(0.4)}}`,
    `${fall('sky', '#d6e3ee', '#f6eee3')}${glow('sun', '#fff4d6', 0.9)}${glow('cloud', '#ffffff', 0.85)}${ranges.join('')}`,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>
     <circle cx="1250" cy="340" r="240" fill="url(#sun)"/>
     ${clouds}
     ${RANGES.map(({ d }, i) => `<path d="${d}" fill="url(#r${i})"/>`).join('')}
     <g class="birds"><path class="wing" d="M0 0 q12 -10 24 0 q12 -10 24 0" fill="none" stroke="#5b6b7a" stroke-width="2.5"/><path class="wing" d="M50 24 q9 -8 18 0 q9 -8 18 0" fill="none" stroke="#5b6b7a" stroke-width="2" style="animation-delay:-0.4s"/></g>
     ${flags(['#2563eb', '#f8fafc', '#dc2626', '#16a34a', '#facc15'], '#6b7280')}`,
  )
}

export function himalayaNightSvg(): string {
  const r = random(59)
  let stars = ''

  for (let i = 0; i < 170; i++) {
    const x = r() * W
    const y = Math.pow(r(), 1.4) * 620
    const size = 0.6 + Math.pow(r(), 3) * 1.8
    stars += `<circle class="${r() > 0.6 ? 'star' : ''}" cx="${n(x)}" cy="${n(y)}" r="${size.toFixed(2)}" fill="#e2e8f0" fill-opacity="${(0.4 + r() * 0.6).toFixed(2)}" style="animation-delay:-${(r() * 6).toFixed(1)}s"/>`
  }

  const fills = ['#2a3a5c', '#1e2c49', '#162238', '#0e172a']
  const ranges = RANGES.map(({ y0, y1 }, i) =>
    `<linearGradient id="r${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${i === 0 ? '#dfe7f2' : fills[i]}"/><stop offset="${i === 0 ? 0.3 : 0.2}" stop-color="${i === 0 ? '#7d8fb0' : fills[i]}"/><stop offset="1" stop-color="${fills[i]}"/></linearGradient>`)

  return svg(
    `${FLAG_STYLE}
     .star{animation:twinkle 4s ease-in-out infinite alternate}
     .shoot{animation:shoot 14s linear infinite}
     .moonGlow{animation:breathe 9s ease-in-out infinite alternate}
     @keyframes twinkle{from{opacity:0.25}to{opacity:1}}
     @keyframes breathe{from{opacity:0.7}to{opacity:1}}
     @keyframes shoot{0%,88%{transform:translate(0,0);opacity:0}90%{opacity:1}100%{transform:translate(520px,260px);opacity:0}}`,
    `${fall('sky', '#050a1a', '#17233f')}${glow('moonGlow', '#c7d7f5', 0.35)}${ranges.join('')}
     <linearGradient id="tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.9"/></linearGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>
     ${stars}
     <circle class="moonGlow" cx="1250" cy="340" r="230" fill="url(#moonGlow)"/>
     <circle cx="1250" cy="340" r="52" fill="#eef2f8"/><circle cx="1235" cy="328" r="9" fill="#d5dcea"/><circle cx="1266" cy="356" r="6" fill="#d5dcea"/><circle cx="1258" cy="322" r="4" fill="#d5dcea"/>
     <g class="shoot"><line x1="120" y1="90" x2="260" y2="160" stroke="url(#tail)" stroke-width="2.5" stroke-linecap="round"/></g>
     ${RANGES.map(({ d }, i) => `<path d="${d}" fill="url(#r${i})"/>`).join('')}
     ${flags(['#1e3a8a', '#94a3b8', '#7f1d1d', '#14532d', '#a16207'], '#475569')}`,
  )
}
