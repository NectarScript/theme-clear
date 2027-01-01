// Original scenes by NectarScript (2027), Apache-2.0. Not derived from theme-examples' drawings.
// Three places, each printed twice: the same plates on a light stock (light windows) and a dark one (dark windows),
// so day/night can swap them. Each place keeps to one medium:
//   Monsoon   - a woodblock print: flat inks, keylines, a dark bokashi band at the top, rain cut as hundreds of fine lines.
//   Diwali    - a floor at the threshold: kolam looped in rice flour round a dot grid, a marigold-and-mango-leaf toran, clay diyas.
//   Himalaya  - a ridgeline engraving: the ranges are nothing but stacked lines, lighter where they are high and snowy.
// Pure string building: no DOM, nothing random at run time (every "random" is a hash), the same string on every call.
// Detail lives at the edges; the column where the conversation sits is kept quiet.

const W = 1600
const H = 1000
const STILL = '@media (prefers-reduced-motion: reduce) { * { animation: none !important } }'

/** Light stock first, dark stock second. */
type Pair = readonly [string, string]
/** 0 prints on the light stock, 1 on the dark. */
type Stock = 0 | 1

/** A repeatable number in 0..1 from two integers. */
function hash(a: number, b: number): number {
  let h = (Math.round(a) * 374761393 + Math.round(b) * 668265263) >>> 0
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function smooth(from: number, to: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** 0 under the reading column, 1 out at the sides. */
function away(x: number): number {
  return Math.max(1 - smooth(330, 560, x), smooth(1040, 1270, x))
}

const f0 = (v: number): string => Math.round(v).toString()
const f1 = (v: number): string => v.toFixed(1)

function svg(style: string, defs: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><style>${style} ${STILL}</style><defs>${defs}</defs>${body}</svg>`
}

function vertical(id: string, stops: readonly (readonly [number, string, number?])[], y0 = 0, y1 = H): string {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}">${stops
    .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`)
    .join('')}</linearGradient>`
}

function glow(id: string, color: string, peak: number): string {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${peak}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${peak * 0.4}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

/** Fine paper fibres: short faint strokes all over the sheet, one path. */
function fibres(seed: number, count: number, color: string, opacity: number): string {
  let d = ''
  for (let i = 0; i < count; i += 1) {
    const x = hash(seed, i) * W
    const y = hash(seed + 1, i) * H
    const a = hash(seed + 2, i) * Math.PI
    const l = 3 + hash(seed + 3, i) * 9
    d += `M${f0(x)} ${f0(y)}q${f1(Math.cos(a) * l * 0.5 + 2)} ${f1(Math.sin(a) * l * 0.5)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}`
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="0.8" stroke-linecap="round"/>`
}

// =================================================================================================================
// MONSOON: a woodblock print of a shower over a lane of tiled houses. Rain is two blocks of cut lines (near and far),
// each drawn twice, stacked, so it loops without a seam. People under umbrellas, a mango tree, a lamp for the night.

const MONSOON = {
  paperTop: ['#eee6d3', '#131b2c'],
  paperFoot: ['#e3d8bf', '#1b2439'],
  bokashi: ['#2d4866', '#04070f'],
  cloud: ['#8796a3', '#1f2b40'],
  key: ['#24313f', '#070c16'],
  wall: ['#c9bb9c', '#27324a'],
  wallShade: ['#a99a7c', '#1c263b'],
  roof: ['#8e4a35', '#3a2a2e'],
  roofShade: ['#6e3626', '#2a1e22'],
  tile: ['#5d2a1d', '#1b1317'],
  window: ['#3b4756', '#ffbd62'],
  leaf: ['#4f6b4a', '#18281f'],
  leafShade: ['#384f36', '#0f1a14'],
  leafLight: ['#6f8a62', '#24382b'],
  trunk: ['#4a3a2e', '#140f0e'],
  rainNear: ['#34495d', '#a9c2e2'],
  rainFar: ['#7f90a1', '#6f88ab'],
  ripple: ['#4d6275', '#8aa6c8'],
  umbrellaA: ['#b2442e', '#8a3426'],
  umbrellaB: ['#2f5b78', '#2a4d68'],
  robe: ['#2f3c48', '#0c121c'],
  street: ['#b9ad92', '#161e30'],
  fibre: ['#6b5c40', '#aab6cc'],
} satisfies Record<string, Pair>

/** A tiled roof over a wall: a trapezoid hatched along its slope tile row by tile row, eaves shadow, a lit window at night. */
function house(x: number, base: number, w: number, wallH: number, roofH: number, s: Stock, seed: number): string {
  const c = (k: keyof typeof MONSOON) => MONSOON[k][s]
  const over = w * 0.12
  const top = base - wallH - roofH
  const eave = base - wallH
  let tiles = ''
  const rows = Math.max(3, Math.round(roofH / 9))
  for (let r = 1; r < rows; r += 1) {
    const t = r / rows
    const y = top + roofH * t
    const half = w * 0.18 + (w / 2 + over - w * 0.18) * t
    tiles += `M${f1(x + w / 2 - half)} ${f1(y)}L${f1(x + w / 2 + half)} ${f1(y)}`
    // Tile joints, offset every other row like a real course of tiles.
    for (let k = -half + (r % 2 === 0 ? 9 : 4); k < half; k += 11) {
      tiles += `M${f1(x + w / 2 + k)} ${f1(y)}l${f1(-k * 0.06)} ${f1(-roofH / rows + 1.5)}`
    }
  }
  const win = (wx: number, wy: number, ww: number, wh: number) =>
    `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="${c('window')}"${s === 1 && hash(seed, wx) > 0.3 ? ' class="lamp"' : ''}/>` +
    `<path d="M${f1(wx + ww / 2)} ${f1(wy)}v${f1(wh)}M${f1(wx)} ${f1(wy + wh / 2)}h${f1(ww)}" stroke="${c('key')}" stroke-width="2"/>` +
    `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="none" stroke="${c('key')}" stroke-width="2.5"/>`
  const glowing = s === 1
    ? `<ellipse cx="${f1(x + w * 0.3)}" cy="${f1(eave + wallH * 0.42)}" rx="${f1(w * 0.5)}" ry="${f1(wallH * 0.7)}" fill="url(#m-window)"/>`
    : ''
  return `<g>
    ${glowing}
    <rect x="${f1(x)}" y="${f1(eave)}" width="${f1(w)}" height="${f1(wallH)}" fill="${c('wall')}" stroke="${c('key')}" stroke-width="2.5"/>
    <rect x="${f1(x)}" y="${f1(eave)}" width="${f1(w)}" height="${f1(wallH * 0.16)}" fill="${c('wallShade')}"/>
    ${win(x + w * 0.16, eave + wallH * 0.3, w * 0.24, wallH * 0.34)}
    <rect x="${f1(x + w * 0.58)}" y="${f1(eave + wallH * 0.28)}" width="${f1(w * 0.22)}" height="${f1(wallH * 0.72)}" fill="${c('key')}" fill-opacity="0.8"/>
    <path d="M${f1(x - over)} ${f1(eave)}L${f1(x + w * 0.5 - w * 0.18)} ${f1(top)}L${f1(x + w * 0.5 + w * 0.18)} ${f1(top)}L${f1(x + w + over)} ${f1(eave)}Z" fill="${c('roof')}" stroke="${c('key')}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${f1(x + w * 0.5)} ${f1(top)}L${f1(x + w + over)} ${f1(eave)}L${f1(x + w * 0.5 + w * 0.18)} ${f1(top)}Z" fill="${c('roofShade')}" fill-opacity="0.55"/>
    <path d="${tiles}" stroke="${c('tile')}" stroke-width="1.3" fill="none" stroke-opacity="0.8"/>
    <path d="M${f1(x - over)} ${f1(eave)}h${f1(w + over * 2)}" stroke="${c('key')}" stroke-width="5" stroke-linecap="round"/>
  </g>`
}

/** A mango tree: scalloped clumps, each flat-inked with a darker lower half and a keyline, lit from the upper left. */
function mangoTree(cx: number, base: number, s: Stock): string {
  const c = (k: keyof typeof MONSOON) => MONSOON[k][s]
  let clumps = ''
  const spots: [number, number, number][] = []
  for (let i = 0; i < 26; i += 1) {
    const a = hash(71, i) * Math.PI * 2
    const r = Math.sqrt(hash(72, i))
    spots.push([cx + Math.cos(a) * r * 190, base - 330 + Math.sin(a) * r * 120, 46 + hash(73, i) * 34])
  }
  spots.sort((p, q) => p[1] - q[1])
  for (const [x, y, r] of spots) {
    // A clump is a ring of scallops, so its edge reads as leaves, not as a circle.
    let d = ''
    const n = 9
    for (let k = 0; k <= n; k += 1) {
      const a = (k / n) * Math.PI * 2
      const px = x + Math.cos(a) * r
      const py = y + Math.sin(a) * r * 0.82
      d += k === 0 ? `M${f1(px)} ${f1(py)}` : `Q${f1(x + Math.cos(a - Math.PI / n) * r * 1.22)} ${f1(y + Math.sin(a - Math.PI / n) * r * 1.0)} ${f1(px)} ${f1(py)}`
    }
    clumps += `<path d="${d}Z" fill="${c('leaf')}" stroke="${c('key')}" stroke-width="1.2" stroke-opacity="0.6"/>`
    clumps += `<path d="M${f1(x - r * 0.95)} ${f1(y + r * 0.05)}Q${f1(x)} ${f1(y + r * 0.55)} ${f1(x + r * 0.95)} ${f1(y + r * 0.05)}Q${f1(x + r * 0.7)} ${f1(y + r * 0.85)} ${f1(x)} ${f1(y + r * 0.82)}Q${f1(x - r * 0.7)} ${f1(y + r * 0.85)} ${f1(x - r * 0.95)} ${f1(y + r * 0.05)}Z" fill="${c('leafShade')}"/>`
    clumps += `<path d="M${f1(x - r * 0.5)} ${f1(y - r * 0.35)}q${f1(r * 0.25)} ${f1(-r * 0.22)} ${f1(r * 0.55)} ${f1(-r * 0.18)}" stroke="${c('leafLight')}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  }
  return `<g>
    <path d="M${f1(cx - 26)} ${base}C${f1(cx - 20)} ${base - 120} ${f1(cx - 30)} ${base - 200} ${f1(cx - 70)} ${base - 280}L${f1(cx - 50)} ${base - 290}C${f1(cx - 10)} ${base - 230} ${f1(cx)} ${base - 250} ${f1(cx + 40)} ${base - 300}L${f1(cx + 58)} ${base - 288}C${f1(cx + 20)} ${base - 220} ${f1(cx + 22)} ${base - 120} ${f1(cx + 30)} ${base}Z" fill="${c('trunk')}" stroke="${c('key')}" stroke-width="2.5"/>
    <g class="m-sway">${clumps}</g>
  </g>`
}

/** A figure under an umbrella, printed flat: dome with ribs, handle, robe, a foot forward. */
function walker(x: number, base: number, scale: number, umbrella: string, s: Stock, cls: string): string {
  const c = (k: keyof typeof MONSOON) => MONSOON[k][s]
  let ribs = ''
  for (let k = -3; k <= 3; k += 1) ribs += `M0 -86L${k * 17} -64`
  return `<g transform="translate(${x} ${base}) scale(${scale})"><g class="${cls}">
    <path d="M-8 -60L-13 -8L-4 0L4 -20L10 0L16 -6L9 -60Z" fill="${c('robe')}" stroke="${c('key')}" stroke-width="2"/>
    <circle cx="0" cy="-66" r="8" fill="${c('robe')}"/>
    <path d="M0 -86V-40" stroke="${c('key')}" stroke-width="2.5"/>
    <path d="M-56 -62Q0 -118 56 -62Q42 -70 28 -63Q14 -71 0 -63Q-14 -71 -28 -63Q-42 -70 -56 -62Z" fill="${umbrella}" stroke="${c('key')}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="${ribs}" stroke="${c('key')}" stroke-width="1.2" stroke-opacity="0.55"/>
  </g></g>`
}

/** A coconut palm in one flat ink: a leaning trunk and drooping fronds. */
function palm(x: number, base: number, h: number, lean: number): string {
  const topX = x + lean
  const topY = base - h
  let fronds = ''
  // Eleven fronds arching out and drooping, each a feather: a rib with leaflets combed down either side.
  for (let k = 0; k < 11; k += 1) {
    const a = -Math.PI * 0.98 + (k / 10) * Math.PI * 0.96
    const len = h * (0.3 + 0.08 * Math.sin(k * 1.7))
    const ex = topX + Math.cos(a) * len
    const ey = topY + Math.sin(a) * len * 0.3 + len * 0.55
    const mx = topX + Math.cos(a) * len * 0.5
    const my = topY - len * 0.22 + Math.sin(a) * len * 0.15
    fronds += `M${f1(topX)} ${f1(topY)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}Q${f1(mx)} ${f1(my + 6)} ${f1(topX)} ${f1(topY + 3)}Z`
    for (let t = 0.25; t < 0.95; t += 0.12) {
      const px = (1 - t) * (1 - t) * topX + 2 * (1 - t) * t * mx + t * t * ex
      const py = (1 - t) * (1 - t) * topY + 2 * (1 - t) * t * my + t * t * ey
      const l = len * 0.16 * (1 - t * 0.6)
      fronds += `M${f1(px)} ${f1(py)}l${f1(-l * 0.5)} ${f1(l)}l2 0ZM${f1(px)} ${f1(py)}l${f1(l * 0.5)} ${f1(l)}l-2 0Z`
    }
  }
  return `<path d="M${f1(x - 4)} ${base}Q${f1(x + lean * 0.2)} ${f1(base - h * 0.5)} ${f1(topX - 2)} ${f1(topY)}L${f1(topX + 3)} ${f1(topY)}Q${f1(x + lean * 0.25 + 5)} ${f1(base - h * 0.5)} ${f1(x + 5)} ${base}Z"/><path d="${fronds}"/>`
}

/** The far bank: a stepped temple tower (gopuram) on the left, palms and low roofs along both sides. */
function farBank(ink: string): string {
  let tower = ''
  const tx = 420
  const tb = 900
  for (let k = 0; k < 7; k += 1) {
    const w = 120 - k * 14
    tower += `<rect x="${tx - w / 2}" y="${tb - 40 - k * 26}" width="${w}" height="27"/>`
    // Niches along each tier, cut out of the ink so the paper shows through.
    for (let n = -w / 2 + 10; n < w / 2 - 8; n += 14) tower += `<rect x="${tx + n}" y="${tb - 33 - k * 26}" width="5" height="11" fill="url(#m-paper)"/>`
  }
  tower += `<path d="M${tx - 22} ${tb - 222}Q${tx} ${tb - 262} ${tx + 22} ${tb - 222}Z"/><path d="M${tx} ${tb - 262}v-14" stroke="${ink}" stroke-width="3"/>`
  let roofs = ''
  for (const [x, w, h] of [[0, 160, 60], [150, 120, 44], [560, 90, 30], [1050, 110, 36], [1140, 150, 52], [1560, 90, 60]] as const) {
    roofs += `<path d="M${x} ${900}v${-h}l${w * 0.18} -20h${w * 0.64}l${w * 0.18} 20v${h}Z"/>`
  }
  const palms = [[90, 900, 250, 24], [250, 905, 210, -30], [630, 900, 180, 20], [1110, 905, 200, -16], [1290, 900, 260, 30], [1560, 905, 230, -26]]
    .map(([x, b, h, l]) => palm(x!, b!, h!, l!)).join('')
  return `<g fill="${ink}">${tower}${roofs}${palms}<rect x="0" y="898" width="${W}" height="60"/></g>`
}

/** One block of rain: every streak a short cut line at the rain's slant, lighter where the conversation sits. */
function rainBlock(seed: number, count: number, minLen: number, maxLen: number): { side: string; column: string } {
  let side = ''
  let column = ''
  for (let i = 0; i < count; i += 1) {
    const x = -260 + hash(seed, i) * (W + 520)
    const y = hash(seed + 1, i) * H
    const l = minLen + hash(seed + 2, i) * (maxLen - minLen)
    const seg = `M${f0(x)} ${f0(y)}l${f1(-l * 0.26)} ${f0(l)}`
    if (away(x) < 0.5 && hash(seed + 3, i) < 0.65) continue
    if (away(x) < 0.5) column += seg
    else side += seg
  }
  return { side, column }
}

function rain(seed: number, count: number, minLen: number, maxLen: number, color: string, width: number, opacity: number, cls: string): string {
  const { side, column } = rainBlock(seed, count, minLen, maxLen)
  const block = `<path d="${side}" stroke-opacity="${opacity}"/><path d="${column}" stroke-opacity="${(opacity * 0.45).toFixed(2)}"/>`
  // Two copies, one a sheet above (and a slant to the right), so the fall loops on itself.
  return `<g class="${cls}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none">${block}<g transform="translate(260 -1000)">${block}</g></g>`
}

function monsoon(s: Stock): string {
  const c = (k: keyof typeof MONSOON) => MONSOON[k][s]
  // The far bank, half lost in the rain: a temple tower and a line of coconut palms, one flat pale ink, no keyline.
  const far = farBank(c('cloud'))
  let ripples = ''
  for (let i = 0; i < 12; i += 1) {
    const x = hash(41, i) < 0.5 ? 40 + hash(42, i) * 400 : 1160 + hash(42, i) * 400
    const y = 958 + hash(43, i) * 34
    ripples += `<ellipse class="m-ripple" cx="${f0(x)}" cy="${f0(y)}" rx="22" ry="5" style="transform-origin:${f0(x)}px ${f0(y)}px;animation-delay:-${(hash(44, i) * 2.4).toFixed(2)}s"/>`
  }
  const lamp = s === 1
    ? `<ellipse cx="520" cy="770" rx="170" ry="170" fill="url(#m-lamp)" class="m-breathe"/>
       <path d="M520 790L420 980H620Z" fill="url(#m-cone)"/>`
    : ''
  const post = `<path d="M520 990V790" stroke="${c('key')}" stroke-width="6"/><path d="M506 770h28l-4 22h-20Z" fill="${c('window')}" stroke="${c('key')}" stroke-width="3"/><path d="M502 770h36l-18 -14Z" fill="${c('key')}"/>`
  const reflections = s === 1
    ? `<path d="M${[70, 118, 198, 1302, 1390].map(x => `M${x} 955v38`).join('')}" stroke="#ffbd62" stroke-opacity="0.35" stroke-width="10" stroke-dasharray="6 5"/>`
    : ''
  return svg(
    `.m-near{animation:m-fall 1.5s linear infinite}
     .m-far{animation:m-fall 2.8s linear infinite}
     .m-ripple{fill:none;stroke:${c('ripple')};stroke-width:1.6;animation:m-ring 2.4s ease-out infinite}
     .m-sway{transform-origin:1400px 700px;animation:m-sway 7s ease-in-out infinite alternate}
     .m-bob{animation:m-bob 0.9s steps(2) infinite}
     .m-walk{animation:m-walk 110s linear infinite}
     .m-breathe{animation:m-breathe 6s ease-in-out infinite alternate}
     .lamp{animation:m-flicker 7s steps(1) infinite}
     @keyframes m-fall{from{transform:translate(0,0)}to{transform:translate(-260px,1000px)}}
     @keyframes m-ring{from{transform:scale(0.25);opacity:0.9}to{transform:scale(2.2);opacity:0}}
     @keyframes m-sway{from{transform:rotate(-0.8deg)}to{transform:rotate(0.8deg)}}
     @keyframes m-bob{from{transform:translateY(0)}to{transform:translateY(-3px)}}
     @keyframes m-walk{0%{transform:translateX(0);opacity:0}4%{opacity:1}96%{opacity:1}100%{transform:translateX(640px);opacity:0}}
     @keyframes m-breathe{from{opacity:0.75}to{opacity:1}}
     @keyframes m-flicker{0%,100%{opacity:1}61%{opacity:0.55}63%{opacity:1}}`,
    `${vertical('m-paper', [[0, c('paperTop')], [1, c('paperFoot')]])}
     ${vertical('m-bokashi', [[0, c('bokashi'), s === 0 ? 0.92 : 1], [0.55, c('bokashi'), s === 0 ? 0.35 : 0.6], [1, c('bokashi'), 0]], 0, 300)}
     ${glow('m-lamp', '#ffb457', 0.55)}${glow('m-window', '#ffb457', 0.4)}
     ${vertical('m-cone', [[0, '#ffc877', 0.3], [1, '#ffc877', 0]], 790, 980)}`,
    `<rect width="${W}" height="${H}" fill="url(#m-paper)"/>
     ${fibres(11, 420, c('fibre'), s === 0 ? 0.13 : 0.08)}
     <rect width="${W}" height="300" fill="url(#m-bokashi)"/>
     <g fill-opacity="${s === 0 ? 0.55 : 0.8}">${far}</g>
     ${rain(21, 620, 60, 120, c('rainFar'), 0.9, s === 0 ? 0.4 : 0.3, 'm-far')}
     ${lamp}
     ${house(-40, 955, 230, 120, 95, s, 1)}${house(170, 968, 190, 100, 80, s, 2)}
     ${house(1200, 962, 210, 112, 88, s, 3)}
     ${mangoTree(1470, 990, s)}
     ${post}
     <rect x="0" y="955" width="${W}" height="45" fill="${c('street')}"/>
     <path d="M0 955H${W}" stroke="${c('key')}" stroke-width="2.5"/>
     ${reflections}${ripples}
     ${walker(300, 985, 0.9, c('umbrellaB'), s, 'm-bob')}
     <g class="m-walk">${walker(1070, 990, 1, c('umbrellaA'), s, 'm-bob')}</g>
     ${rain(23, 480, 150, 300, c('rainNear'), 1.1, s === 0 ? 0.5 : 0.38, 'm-near')}`,
  )
}

export function monsoonSvg(): string {
  return monsoon(0)
}

export function monsoonNightSvg(): string {
  return monsoon(1)
}

// =================================================================================================================
// DIWALI: the threshold on festival day. Kolam is traced the traditional way: a grid of dots, and one line that
// weaves between them, bouncing off the border and off a few mirrors, until it closes (a Gerdes mirror curve).
// A toran of marigold rosettes and mango leaves swags across the top; clay diyas sit round the kolam.

const DIWALI = {
  floorTop: ['#f6ead5', '#160f14'],
  floorFoot: ['#eddab9', '#24151a'],
  kolam: ['#b3402a', '#f3e8d4'],
  dot: ['#8e2f1f', '#f8efdf'],
  string: ['#6e4420', '#3a2614'],
  leaf: ['#4f7a1c', '#2c4a16'],
  leafShade: ['#3b5e12', '#1e340f'],
  leafVein: ['#a3c168', '#5b7d33'],
  clay: ['#b4582c', '#8c4020'],
  clayDark: ['#6e2f14', '#3e1a0b'],
  rim: ['#e7a15a', '#d58a44'],
  petal: ['#f59e0b', '#e58a0a'],
  petalDeep: ['#ea6a0c', '#c9560a'],
  petalLight: ['#fcd34d', '#f3b83a'],
  centre: ['#9a3412', '#7a2a0e'],
  fibre: ['#8a6a44', '#c9a27a'],
} satisfies Record<string, Pair>

type Dir = readonly [number, number]

/**
 * A kolam on an n×n grid of dots, as closed smooth paths in the grid's own units (dots at integers).
 * The line runs diagonally through the gaps between neighbouring dots. At the border it turns round the outer dot;
 * at a mirror it turns back between two dots. Mirrors are placed with the grid's fourfold symmetry.
 */
function kolamPaths(n: number, seed: number, mirrorChance: number): string[] {
  const mirrors = new Map<string, 'h' | 'v'>()
  const half = (n - 1) / 2
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n - 1; j += 1) {
      // A gap between (i, j) and (i, j+1): one of its fourfold images sets the mirror for all.
      if (hash(seed + i, j) < mirrorChance && i <= half && j + 0.5 <= half) {
        const kind = hash(seed + 7 * i, j + 3) < 0.5 ? 'h' : 'v'
        const other = kind === 'h' ? 'v' : 'h'
        for (const [a, b, k] of [
          [i, j + 0.5, kind], [n - 1 - i, j + 0.5, kind], [i, n - 1 - j - 0.5, kind], [n - 1 - i, n - 1 - j - 0.5, kind],
          [j + 0.5, i, other], [j + 0.5, n - 1 - i, other], [n - 1 - j - 0.5, i, other], [n - 1 - j - 0.5, n - 1 - i, other],
        ] as const) {
          mirrors.set(`${a},${b}`, k)
        }
      }
    }
  }
  const used = new Set<string>()
  const curves: string[] = []
  const lo = -0.5
  const hi = n - 0.5
  const starts: [number, number][] = []
  for (let i = 0; i < n; i += 1) for (let j = -1; j < n; j += 1) starts.push([i, j + 0.5], [j + 0.5, i])
  for (const [sx, sy] of starts) {
    for (const d0 of [[1, 1], [1, -1]] as Dir[]) {
      const key0 = `${sx},${sy},${d0[0]},${d0[1]}`
      if (used.has(key0) || used.has(`${sx},${sy},${-d0[0]},${-d0[1]}`)) continue
      if (sx === lo || sx === hi || sy === lo || sy === hi) continue
      let x = sx
      let y = sy
      let d: Dir = d0
      const points: [number, number, boolean][] = []
      for (let guard = 0; guard < 4 * n * n + 20; guard += 1) {
        used.add(`${x},${y},${d[0]},${d[1]}`)
        used.add(`${x},${y},${-d[0]},${-d[1]}`)
        x += d[0] / 2
        y += d[1] / 2
        let turned = false
        if (x === lo || x === hi) { d = [-d[0], d[1]]; turned = true }
        if (y === lo || y === hi) { d = [d[0], -d[1]]; turned = true }
        const m = mirrors.get(`${x},${y}`)
        if (!turned && m === 'h') { d = [d[0], -d[1]]; turned = true }
        if (!turned && m === 'v') { d = [-d[0], d[1]]; turned = true }
        points.push([x, y, turned])
        if (x === sx && y === sy && d[0] === d0[0] && d[1] === d0[1]) break
      }
      if (points.length < 3) continue
      // Smooth: each point is a control, each segment's midpoint an end. A border turn bulges out round its dot.
      const ctrl = (p: [number, number, boolean]): [number, number] => {
        let [px, py] = p
        if (p[2]) {
          if (px === lo) px -= 0.18
          if (px === hi) px += 0.18
          if (py === lo) py -= 0.18
          if (py === hi) py += 0.18
        }
        return [px, py]
      }
      const mid = (a: [number, number, boolean], b: [number, number, boolean]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const last = points[points.length - 1]!
      const first = mid(last, points[0]!)
      let path = `M${first[0]!.toFixed(2)} ${first[1]!.toFixed(2)}`
      for (let k = 0; k < points.length; k += 1) {
        const p = points[k]!
        const q = points[(k + 1) % points.length]!
        const [cx, cy] = ctrl(p)
        const e = mid(p, q)
        path += `Q${cx.toFixed(2)} ${cy.toFixed(2)} ${e[0]!.toFixed(2)} ${e[1]!.toFixed(2)}`
      }
      curves.push(`${path}Z`)
    }
  }
  return curves
}

/** A kolam drawn in rice flour: a thin solid line under a dotted, grainier one, the dots, and a glint that runs along it. */
function kolam(cx: number, cy: number, n: number, spacing: number, seed: number, s: Stock): string {
  const c = (k: keyof typeof DIWALI) => DIWALI[k][s]
  const paths = kolamPaths(n, seed, 0.3)
  const offset = ((n - 1) / 2) * spacing
  const t = `translate(${cx} ${cy}) translate(${-offset} ${-offset}) scale(${spacing})`
  const d = paths.join('')
  let dots = ''
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) dots += `M${i} ${j}h0`
  return `<g transform="${t}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" stroke="${c('kolam')}" stroke-width="${(2.2 / spacing).toFixed(3)}" stroke-opacity="${s === 0 ? 0.55 : 0.5}"/>
    <path d="${d}" stroke="${c('kolam')}" stroke-width="${(3.6 / spacing).toFixed(3)}" stroke-dasharray="0 ${(5 / spacing).toFixed(3)}" stroke-opacity="${s === 0 ? 0.75 : 0.7}"/>
    <path d="${dots}" stroke="${c('dot')}" stroke-width="${(5 / spacing).toFixed(3)}" stroke-opacity="0.85"/>
    <path class="d-glint" d="${d}" pathLength="1" stroke="${s === 0 ? '#fff6e0' : '#ffffff'}" stroke-width="${(2.4 / spacing).toFixed(3)}" stroke-dasharray="0.05 0.95" stroke-opacity="${s === 0 ? 0.55 : 0.4}"/>
  </g>`
}

/** A marigold seen face on: three rings of petals, deep at the back, light at the front, lit from the upper left. */
function marigold(x: number, y: number, r: number, s: Stock, seed: number): string {
  const c = (k: keyof typeof DIWALI) => DIWALI[k][s]
  let out = `<circle cx="${f1(x + r * 0.12)}" cy="${f1(y + r * 0.18)}" r="${f1(r * 1.02)}" fill="${c('centre')}" fill-opacity="0.35"/>`
  const rings: [number, number, keyof typeof DIWALI][] = [[1, 11, 'petalDeep'], [0.74, 9, 'petal'], [0.48, 7, 'petalLight']]
  rings.forEach(([scale, count, tone], ri) => {
    let d = ''
    const turn = hash(seed, ri) * Math.PI
    for (let k = 0; k < count; k += 1) {
      const a = turn + (k / count) * Math.PI * 2
      const px = x + Math.cos(a) * r * scale * 0.62
      const py = y + Math.sin(a) * r * scale * 0.62
      d += `M${f1(px)} ${f1(py)}m${f1(-r * 0.2 * scale)} 0a${f1(r * 0.28 * scale)} ${f1(r * 0.22 * scale)} ${f1((a * 180) / Math.PI)} 1 0 ${f1(r * 0.4 * scale)} 0a${f1(r * 0.28 * scale)} ${f1(r * 0.22 * scale)} ${f1((a * 180) / Math.PI)} 1 0 ${f1(-r * 0.4 * scale)} 0`
    }
    out += `<path d="${d}" fill="${c(tone)}"/>`
  })
  out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.17)}" fill="${c('centre')}"/>`
  return out
}

/** A mango leaf hanging from the toran: pointed, two-toned either side of its midrib, swaying on its stalk. */
function mangoLeaf(x: number, y: number, len: number, turn: number, s: Stock, delay: number): string {
  const c = (k: keyof typeof DIWALI) => DIWALI[k][s]
  const w = len * 0.24
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(turn)})"><g class="d-leaf" style="animation-delay:-${delay.toFixed(2)}s">
    <path d="M0 0C${f1(-w)} ${f1(len * 0.25)} ${f1(-w * 0.8)} ${f1(len * 0.75)} 0 ${f1(len)}C${f1(w * 0.8)} ${f1(len * 0.75)} ${f1(w)} ${f1(len * 0.25)} 0 0Z" fill="${c('leaf')}"/>
    <path d="M0 0C${f1(w)} ${f1(len * 0.25)} ${f1(w * 0.8)} ${f1(len * 0.75)} 0 ${f1(len)}Z" fill="${c('leafShade')}"/>
    <path d="M0 2V${f1(len * 0.94)}" stroke="${c('leafVein')}" stroke-width="1.2" stroke-opacity="0.8"/>
  </g></g>`
}

/** Four marigolds drawn once (r = 13 at the origin), so the toran places them by reference and stays small. */
function marigoldDefs(s: Stock): string {
  return [0, 1, 2, 3].map(k => `<g id="d-mg${k}">${marigold(0, 0, 13, s, k * 17 + 3)}</g>`).join('')
}

function bloom(x: number, y: number, r: number, k: number): string {
  return `<use href="#d-mg${k % 4}" transform="translate(${f1(x)} ${f1(y)}) scale(${(r / 13).toFixed(2)})"/>`
}

/** The toran: swags of marigold rosettes on a cord, a mango leaf hanging every few flowers, strands down the corners. */
function toran(s: Stock): string {
  const c = (k: keyof typeof DIWALI) => DIWALI[k][s]
  let cord = ''
  let leaves = ''
  let flowers = ''
  const swags: [number, number, number][] = [[-30, 540, 64], [540, 1060, 40], [1060, 1630, 64]]
  let n = 0
  for (const [x0, x1, sag] of swags) {
    cord += `M${x0} 14Q${(x0 + x1) / 2} ${14 + sag * 2} ${x1} 14`
    const count = Math.round((x1 - x0) / 26)
    for (let k = 0; k <= count; k += 1) {
      const t = k / count
      const x = x0 + (x1 - x0) * t
      const y = 14 + 2 * (1 - t) * t * sag * 2
      if (k % 3 === 1) leaves += mangoLeaf(x, y + 8, 44 + hash(51, n) * 12, (hash(52, n) - 0.5) * 16, s, hash(53, n) * 4)
      flowers += bloom(x, y, 13 + hash(54, n) * 2, n)
      n += 1
    }
  }
  // Strands down the two outer edges, of unequal length, each ending in a tassel.
  let strands = ''
  for (const [x, count] of [[26, 11], [68, 8], [110, 5], [1490, 5], [1532, 8], [1574, 11]] as const) {
    let beads = ''
    for (let b = 0; b < count; b += 1) beads += bloom(0, 40 + b * 24, 11.5, x + b)
    strands += `<g transform="translate(${x} 10)"><g class="d-strand" style="animation-delay:-${(hash(55, x) * 4).toFixed(2)}s">
      <path d="M0 0V${40 + count * 24}" stroke="${c('string')}" stroke-width="1.5"/>${beads}
      <path d="M-5 ${40 + count * 24}l5 20l5 -20Z" fill="#c2281d"/></g></g>`
  }
  return `${strands}<path d="${cord}" fill="none" stroke="${c('string')}" stroke-width="2.5"/>${leaves}${flowers}`
}

/** A clay diya: shadow, bowl lit from the upper left, rim, lip with the wick, a flame that flickers, and its light. */
function diya(x: number, y: number, size: number, s: Stock, seed: number): string {
  const c = (k: keyof typeof DIWALI) => DIWALI[k][s]
  const k = size / 40
  const flicker = (0.16 + hash(seed, 1) * 0.14).toFixed(2)
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(2)})">
    ${s === 1 ? `<ellipse class="d-halo" cx="0" cy="-26" rx="120" ry="96" fill="url(#d-halo)" style="animation-delay:-${(hash(seed, 2) * 3).toFixed(1)}s"/>` : ''}
    <ellipse cx="4" cy="14" rx="44" ry="9" fill="#000" fill-opacity="${s === 0 ? 0.12 : 0.35}"/>
    <path d="M-40 -8Q-38 14 0 16Q30 15 38 -2L54 -14Q44 -6 40 -8Z" fill="url(#d-clay)"/>
    <ellipse cx="0" cy="-8" rx="40" ry="8" fill="${c('clayDark')}"/>
    <ellipse cx="0" cy="-9" rx="36" ry="5.5" fill="#f2c063" fill-opacity="${s === 0 ? 0.5 : 0.8}"/>
    <path d="M-40 -8Q0 4 40 -8" fill="none" stroke="${c('rim')}" stroke-width="2.5"/>
    <path d="M-28 4q4 3 8 0t8 0t8 0t8 0t8 0" fill="none" stroke="${c('rim')}" stroke-width="1.5" stroke-opacity="0.7"/>
    <path d="M44 -12l4 -4" stroke="#3b2414" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(47 -16)"><g class="d-flame" style="animation-duration:${flicker}s">
      <path d="M0 -44C9 -30 12 -16 0 -2C-12 -16 -9 -30 0 -44Z" fill="url(#d-flame)"/>
      <path d="M0 -26C4 -20 5 -12 0 -6C-5 -12 -4 -20 0 -26Z" fill="#fffbea"/>
      <path d="M-2 -6C-1 -3 1 -3 2 -6" stroke="#6ea8ff" stroke-opacity="0.6" stroke-width="2" fill="none"/>
    </g></g>
  </g>`
}

function diwali(s: Stock): string {
  const c = (k: keyof typeof DIWALI) => DIWALI[k][s]
  let petals = ''
  for (let i = 0; i < 46; i += 1) {
    const side = hash(61, i) < 0.5
    const x = side ? 20 + hash(62, i) * 440 : 1140 + hash(62, i) * 440
    const y = 790 + hash(63, i) * 200
    const a = hash(64, i) * 360
    petals += `<ellipse cx="${f0(x)}" cy="${f0(y)}" rx="5" ry="3" transform="rotate(${f0(a)} ${f0(x)} ${f0(y)})" fill="${hash(65, i) < 0.5 ? c('petal') : c('petalDeep')}"/>`
  }
  let falling = ''
  if (s === 0) {
    for (let i = 0; i < 9; i += 1) {
      const x = hash(66, i) < 0.5 ? 40 + hash(67, i) * 380 : 1180 + hash(67, i) * 380
      falling += `<ellipse class="d-fall" cx="${f0(x)}" cy="-20" rx="5" ry="3" fill="${c('petal')}" style="animation-duration:${(18 + hash(68, i) * 14).toFixed(1)}s;animation-delay:-${(hash(69, i) * 30).toFixed(1)}s"/>`
    }
  }
  let lanterns = ''
  if (s === 1) {
    for (let i = 0; i < 4; i += 1) {
      const x = hash(81, i) < 0.5 ? 60 + hash(82, i) * 300 : 1240 + hash(82, i) * 300
      const k = 0.6 + hash(83, i) * 0.5
      lanterns += `<g class="d-rise" style="animation-duration:${(80 + hash(84, i) * 50).toFixed(0)}s;animation-delay:-${(hash(85, i) * 120).toFixed(0)}s"><g transform="translate(${f0(x)} 1060) scale(${k.toFixed(2)})">
        <ellipse cx="0" cy="-6" rx="70" ry="70" fill="url(#d-lantern)"/>
        <path d="M-18 -34Q0 -40 18 -34L13 12Q0 16 -13 12Z" fill="url(#d-paper)"/>
        <path d="M-18 -34Q0 -40 18 -34M-13 12Q0 16 13 12" fill="none" stroke="#7a2e12" stroke-width="2"/>
        <path d="M-6 -30L-4 10M6 -30L4 10" stroke="#c0541c" stroke-opacity="0.5" stroke-width="1.2"/>
        <ellipse cx="0" cy="8" rx="5" ry="3" fill="#fff3c4"/></g></g>`
    }
  }
  const pool = s === 1
    ? `<ellipse cx="230" cy="900" rx="330" ry="170" fill="url(#d-pool)"/><ellipse cx="1390" cy="890" rx="360" ry="180" fill="url(#d-pool)"/>`
    : ''
  return svg(
    `.d-glint{animation:d-glint 26s linear infinite}
     .d-leaf{animation:d-sway 4.5s ease-in-out infinite alternate}
     .d-strand{animation:d-sway 6s ease-in-out infinite alternate}
     .d-flame{transform-origin:0 -2px;animation:d-flick ease-in-out infinite alternate}
     .d-halo{animation:d-pulse 2.8s ease-in-out infinite alternate}
     .d-fall{animation:d-drift linear infinite}
     .d-rise{animation:d-up linear infinite}
     @keyframes d-glint{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
     @keyframes d-sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
     @keyframes d-flick{from{transform:scale(1,1) skewX(-3deg)}to{transform:scale(0.9,1.12) skewX(4deg)}}
     @keyframes d-pulse{from{opacity:0.7}to{opacity:1}}
     @keyframes d-drift{from{transform:translate(0,0) rotate(0)}50%{transform:translate(36px,520px) rotate(180deg)}to{transform:translate(-18px,1060px) rotate(360deg)}}
     @keyframes d-up{from{transform:translate(0,0);opacity:0}8%{opacity:1}85%{opacity:0.85}to{transform:translate(40px,-1220px);opacity:0}}`,
    `${vertical('d-floor', [[0, c('floorTop')], [1, c('floorFoot')]])}
     ${glow('d-halo', '#ffb347', 0.5)}${glow('d-pool', '#ff9a3d', 0.22)}${glow('d-lantern', '#ff9a3c', 0.42)}
     <linearGradient id="d-clay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c('clay')}"/><stop offset="1" stop-color="${c('clayDark')}"/></linearGradient>
     <linearGradient id="d-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a13"/><stop offset="0.55" stop-color="#ffb938"/><stop offset="1" stop-color="#fff1b8"/></linearGradient>
     ${marigoldDefs(s)}
     <linearGradient id="d-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb04a"/><stop offset="1" stop-color="#ff7a1c"/></linearGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#d-floor)"/>
     ${fibres(13, 380, c('fibre'), s === 0 ? 0.12 : 0.06)}
     ${pool}${lanterns}
     ${kolam(215, 858, 7, 30, 7, s)}${kolam(1385, 850, 8, 30, 19, s)}
     ${petals}${falling}
     ${diya(62, 975, 46, s, 1)}${diya(410, 968, 52, s, 2)}${diya(222, 655, 38, s, 3)}
     ${diya(1160, 972, 50, s, 4)}${diya(1548, 968, 52, s, 5)}${diya(1385, 638, 38, s, 6)}
     ${toran(s)}`,
  )
}

export function marigoldSvg(): string {
  return diwali(0)
}

export function diyaNightSvg(): string {
  return diwali(1)
}

// =================================================================================================================
// HIMALAYA: a ridgeline engraving. The land is one terrain seen from a little above, cut as stacked lines from the far
// ranges down to the foothills; each line is filled with the sky behind it, so nearer lines hide farther ones. The
// stroke fades from ink to pale up the slopes, which reads as snow. Prayer flags print in five flat inks.

const HIMALAYA = {
  skyTop: ['#e7edf1', '#060a17'],
  skyFoot: ['#f5eee3', '#162039'],
  low: ['#3b4a59', '#2f4266'],
  high: ['#b5c2ce', '#e8eef8'],
  orb: ['#d98c4e', '#e9eef6'],
  cloud: ['#aab6c1', '#2c3a58'],
  rope: ['#6b6f76', '#4b5569'],
  fibre: ['#7a7868', '#a8b4cc'],
} satisfies Record<string, Pair>

const FLAGS: readonly Pair[] = [['#2f5fb3', '#27478a'], ['#f4f1ea', '#aab3c2'], ['#c8372d', '#8c2a23'], ['#2f8f4e', '#226a3a'], ['#e8b62c', '#a8842a']]

/** Peaks of the terrain: x, depth (0 far .. 1 near), height, width across, depth of the massif, sharpness. */
const MASSIFS: readonly (readonly [number, number, number, number, number, number])[] = [
  [1390, 0.12, 350, 230, 0.32, 1.35], [1560, 0.3, 250, 160, 0.25, 1.3], [1130, 0.05, 170, 150, 0.2, 1.4],
  [170, 0.2, 360, 220, 0.3, 1.35], [420, 0.08, 190, 140, 0.2, 1.4], [-60, 0.45, 230, 200, 0.3, 1.3],
  [800, 0.02, 90, 260, 0.2, 1.5],
  [300, 0.78, 90, 260, 0.3, 2], [1270, 0.82, 110, 300, 0.3, 2], [780, 0.9, 30, 400, 0.3, 2],
]

function terrain(x: number, z: number): number {
  let h = 0
  for (const [px, pz, height, wx, wz, sharp] of MASSIFS) {
    const d = Math.pow(Math.abs(x - px) / wx, sharp) + Math.pow(Math.abs(z - pz) / wz, 2)
    h = Math.max(h, height * Math.exp(-d))
  }
  // Ridges and gullies: a little fine relief that grows with height, so the slopes read as rock, not as a bell.
  const relief = (8 * Math.sin(x / 23 + z * 17) + 6 * Math.sin(x / 41 - z * 9) + 4 * Math.sin(x / 13 + z * 29)) * (0.3 + h / 300)
  return h + relief * (0.35 + 0.65 * away(x))
}

function ridgelines(): string {
  const rows = 38
  let markup = ''
  for (let r = 0; r <= rows; r += 1) {
    const z = r / rows
    const base = 470 + Math.pow(z, 1.15) * 540
    let d = ''
    for (let x = -20; x <= W + 20; x += 14) {
      const y = base - terrain(x, z)
      d += `${x === -20 ? 'M' : 'L'}${x} ${f0(y)}`
    }
    markup += `<path d="${d}L${W + 20} ${H + 20}L-20 ${H + 20}Z"/>`
  }
  return markup
}

/** Prayer flags on a sagging rope: each flag a slightly ragged cloth with lines of print, fluttering from its top edge. */
function prayerFlags(x0: number, y0: number, x1: number, y1: number, sag: number, s: Stock, seed: number): string {
  let out = `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}" fill="none" stroke="${HIMALAYA.rope[s]}" stroke-width="2"/>`
  const count = 15
  for (let i = 1; i < count; i += 1) {
    const t = i / count
    const qx = (x0 + x1) / 2
    const qy = (y0 + y1) / 2 + sag
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * qx + t * t * x1
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * qy + t * t * y1
    const ink = FLAGS[(i + seed) % FLAGS.length]![s]
    const w = 24
    const h = 30 + hash(seed, i) * 6
    const rag = hash(seed + 1, i) * 4
    const print = s === 0 && ink === FLAGS[1]![0] ? '#6b6f76' : '#000'
    out += `<g transform="translate(${f1(x - w / 2)} ${f1(y)})"><g class="h-flag" style="animation-delay:-${(i * 0.29).toFixed(2)}s">
      <path d="M0 0H${w}V${f1(h - rag)}L${f1(w * 0.7)} ${f1(h)}L${f1(w * 0.35)} ${f1(h - 2)}L0 ${f1(h + rag * 0.5)}Z" fill="${ink}"/>
      <path d="M5 8h${w - 10}M5 13h${w - 12}M5 18h${w - 10}M5 23h${w - 14}" stroke="${print}" stroke-opacity="0.22" stroke-width="1.2"/>
      <circle cx="${w / 2}" cy="${f1(h * 0.5 + 4)}" r="3.5" fill="none" stroke="${print}" stroke-opacity="0.2" stroke-width="1"/>
    </g></g>`
  }
  return out
}

/** A sun or a moon engraved as rings: a disc, then thinner rings spreading out that slowly breathe. */
function orb(x: number, y: number, r: number, s: Stock): string {
  const color = HIMALAYA.orb[s]
  let rings = ''
  for (let k = 1; k <= 7; k += 1) rings += `<circle cx="${x}" cy="${y}" r="${f1(r + k * 13)}" stroke-opacity="${(0.42 - k * 0.05).toFixed(2)}" stroke-width="${(1.6 - k * 0.15).toFixed(2)}"/>`
  let disc = ''
  // The disc itself is hatched, like an engraver fills a shape: horizontal cuts, closer at the foot for shading.
  for (let yy = -r + 3; yy < r; yy += 4.5) {
    const half = Math.sqrt(r * r - yy * yy)
    disc += `M${f1(x - half)} ${f1(y + yy)}h${f1(half * 2)}`
  }
  return `<g fill="none" stroke="${color}"><g class="h-breathe">${rings}</g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${color}" fill-opacity="${s === 0 ? 0.18 : 0.12}" stroke-width="2"/>
    <path d="${disc}" stroke-width="1.6" stroke-opacity="${s === 0 ? 0.55 : 0.7}"/>
    ${s === 1 ? `<circle cx="${x - 14}" cy="${y - 10}" r="9" stroke-width="1.5" stroke-opacity="0.6"/><circle cx="${x + 16}" cy="${y + 14}" r="6" stroke-width="1.5" stroke-opacity="0.6"/>` : ''}</g>`
}

/** Clouds as bundles of engraved strokes, drifting. */
function cloudBands(s: Stock): string {
  let out = ''
  const spots: [number, number, number][] = [[230, 250, 300], [1250, 215, 340], [640, 330, 200], [1500, 360, 220]]
  spots.forEach(([x, y, w], i) => {
    let d = ''
    for (let k = 0; k < 5; k += 1) {
      const lw = w * (1 - Math.abs(k - 1.5) * 0.22) * (0.85 + hash(91, i * 7 + k) * 0.3)
      d += `M${f1(x - lw / 2 + hash(92, i * 7 + k) * 30)} ${y + k * 7}h${f1(lw)}`
    }
    out += `<g class="h-cloud" style="animation-duration:${110 + i * 30}s;animation-delay:-${i * 35}s"><path d="${d}" fill="none" stroke="${HIMALAYA.cloud[s]}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="${s === 0 ? 0.8 : 0.9}"/></g>`
  })
  return out
}

function himalaya(s: Stock): string {
  const c = (k: keyof typeof HIMALAYA) => HIMALAYA[k][s]
  let stars = ''
  if (s === 1) {
    let dim = ''
    let bright = ''
    for (let i = 0; i < 220; i += 1) {
      const x = hash(101, i) * W
      const y = Math.pow(hash(102, i), 1.5) * 560
      const mark = `M${f0(x)} ${f0(y)}h0`
      if (hash(103, i) < 0.82) dim += mark
      else bright += `M${f0(x - 4)} ${f0(y)}h8M${f0(x)} ${f0(y - 4)}v8`
    }
    stars = `<path d="${dim}" stroke="#dfe6f2" stroke-width="2" stroke-linecap="round" stroke-opacity="0.55"/>
      <path class="h-twinkle" d="${bright}" stroke="#f3f6fb" stroke-width="1.2" stroke-linecap="round"/>
      <g class="h-shoot"><path d="M150 110l150 70" stroke="url(#h-tail)" stroke-width="2.2" stroke-linecap="round"/></g>`
  }
  const birds = s === 0
    ? `<g class="h-birds">${[[0, 0, 1], [34, 14, 0.8], [62, -6, 0.9], [90, 20, 0.7]].map(([x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="h-wing" style="animation-delay:-${i * 0.2}s" d="M-12 0q6 -7 12 0q6 -7 12 0" fill="none" stroke="#4b5563" stroke-width="2"/></g>`).join('')}</g>`
    : ''
  return svg(
    `.h-flag{animation:h-flutter 1.6s steps(3) infinite alternate}
     .h-cloud{animation:h-drift ease-in-out infinite alternate}
     .h-breathe{transform-origin:1000px 190px;animation:h-breathe 9s ease-in-out infinite alternate}
     .h-twinkle{animation:h-twinkle 3.5s steps(2) infinite alternate}
     .h-shoot{animation:h-shoot 16s linear infinite}
     .h-birds{animation:h-glide 70s linear infinite}
     .h-wing{transform-origin:center;animation:h-flap 0.8s ease-in-out infinite alternate}
     @keyframes h-flutter{from{transform:skewY(-6deg) scaleX(0.93)}to{transform:skewY(5deg) scaleX(1.03)}}
     @keyframes h-drift{from{transform:translateX(-70px)}to{transform:translateX(70px)}}
     @keyframes h-breathe{from{transform:scale(0.97);opacity:0.75}to{transform:scale(1.03);opacity:1}}
     @keyframes h-twinkle{from{opacity:0.35}to{opacity:1}}
     @keyframes h-shoot{0%,90%{transform:translate(0,0);opacity:0}92%{opacity:1}100%{transform:translate(560px,260px);opacity:0}}
     @keyframes h-glide{from{transform:translate(-160px,300px)}to{transform:translate(1800px,170px)}}
     @keyframes h-flap{from{transform:scaleY(1)}to{transform:scaleY(0.35)}}`,
    `${vertical('h-sky', [[0, c('skyTop')], [1, c('skyFoot')]])}
     ${vertical('h-ink', [[0, c('high')], [0.42, c('high')], [0.62, c('low')], [1, c('low')]], 120, 1000)}
     <linearGradient id="h-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0.2" stop-color="#fff"/><stop offset="0.36" stop-color="#fff" stop-opacity="0.45"/><stop offset="0.64" stop-color="#fff" stop-opacity="0.45"/><stop offset="0.8" stop-color="#fff"/></linearGradient>
     <mask id="h-column" maskUnits="userSpaceOnUse" x="-40" y="0" width="${W + 80}" height="${H + 40}"><rect x="-40" y="0" width="${W + 80}" height="${H + 40}" fill="url(#h-fade)"/></mask>
     <linearGradient id="h-tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.95"/></linearGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#h-sky)"/>
     ${fibres(17, 360, c('fibre'), s === 0 ? 0.1 : 0.06)}
     ${stars}
     ${orb(1000, 190, 40, s)}
     ${cloudBands(s)}
     ${birds}
     <g mask="url(#h-column)" fill="url(#h-sky)" stroke="url(#h-ink)" stroke-width="1.5" stroke-linejoin="round">${ridgelines()}</g>
     ${prayerFlags(-20, 40, 540, 175, 40, s, 0)}${prayerFlags(1060, 175, 1620, 40, 40, s, 2)}`,
  )
}

export function himalayaSvg(): string {
  return himalaya(0)
}

export function himalayaNightSvg(): string {
  return himalaya(1)
}
