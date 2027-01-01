// Original work by NectarScript (2027), Apache-2.0. Not derived from theme-examples.
// A wallpaper made from a person's own logo, say their company's, in one of three animated styles.
// The backdrop takes pure vector SVG only (no pictures, no data: URLs, no links out), so a logo must be an SVG file.

export const LOGO_STYLES = ['corner', 'watermark', 'pattern'] as const
export type LogoStyle = (typeof LOGO_STYLES)[number]
export const DEFAULT_BACKGROUND = '#0f172a'

const W = 1600
const H = 1000
// The backdrop refuses an Svg source past 131,072 characters; the scene around the logo needs a little of that.
const LOGO_ROOM = 120_000
const STILL = '@media (prefers-reduced-motion: reduce) { * { animation: none !important } }'

export function isLogoStyle(value: unknown): value is LogoStyle {
  return typeof value === 'string' && (LOGO_STYLES as readonly string[]).includes(value)
}

/** `#rgb` or `#rrggbb` as `#rrggbb`, or nothing where it is neither. */
export function hexColor(value: string): string | undefined {
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value)

  if (short !== null) {
    return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase()
  }

  return /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : undefined
}

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
}

/** Whether dark text reads on this color: the window a logo scene is made for. */
export function isLightColor(hex: string): boolean {
  const [r, g, b] = channels(hex).map(c => {
    const s = c / 255

    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]

  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4
}

/** A color moved toward white (amount > 0) or black (amount < 0). */
function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0

  return `#${channels(hex)
    .map(c => Math.round(c + (target - c) * Math.abs(amount)).toString(16).padStart(2, '0'))
    .join('')}`
}

// What the backdrop refuses, checked here first so the person hears why in plain words.
const REFUSED: readonly [RegExp, string][] = [
  [/<image\b/i, 'an embedded picture (<image>)'],
  [/data:/i, 'a data: URL'],
  [/base64/i, 'base64 data'],
  [/<foreignObject\b/i, 'a foreignObject'],
  [/<feImage\b/i, 'an feImage filter'],
  [/<script\b/i, 'a script'],
  [/@import|@font-face/i, 'an @import or @font-face'],
  [/\shref\s*=\s*["'](?!#)/i, 'a link to another file'],
  [/url\(\s*["']?(?!#)/i, 'a url() that points outside the file'],
  [/\\/, 'a backslash'],
  [/&(?!amp;|lt;|gt;|quot;|apos;)#?[a-z0-9]+;/i, 'a character reference'],
  [/<!\[CDATA\[|<!ENTITY/i, 'CDATA or an ENTITY'],
  [/<\?/, 'a processing instruction'],
]

export type ParsedLogo = { symbol: string; ratio: number }

/**
 * A logo's SVG made ready to draw: export leftovers (XML header, DOCTYPE, comments, editor metadata and namespaced
 * attributes) dropped, the rest checked against what the backdrop refuses, and the drawing wrapped as a `<symbol>`
 * that the scene places, once or many times. A fault says in plain words what to change.
 */
export function parseLogo(text: string): ParsedLogo | { fault: string } {
  const cleaned = text
    .replace(/^\uFEFF/, '')
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<!DOCTYPE[^>[]*(\[[\s\S]*?\])?\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata\b[\s\S]*?<\/metadata>/gi, '')
    .replace(/<([\w.-]+:[\w.-]+)\b[^>]*\/>/g, '')
    .replace(/<([\w.-]+:[\w.-]+)\b[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/\sxlink:href\s*=/gi, ' href=')
    .replace(/\s(?:xmlns(?::[\w.-]+)?|[\w.-]+:[\w.-]+)\s*=\s*("[^"]*"|'[^']*')/g, '')
    .trim()

  const open = /^<svg\b([^>]*)>/i.exec(cleaned)
  const close = cleaned.lastIndexOf('</svg>')

  if (open === null || close < 0) {
    return { fault: "That file isn't an SVG: it has no <svg> … </svg>." }
  }

  for (const [pattern, what] of REFUSED) {
    if (pattern.test(cleaned)) {
      return {
        fault: `The logo holds ${what}, which the app won't draw behind the chat. Export it as a plain vector SVG: text as outlines, no embedded pictures.`,
      }
    }
  }

  const attrs = open[1] ?? ''
  const attr = (name: string) => new RegExp(`(?:^|\\s)${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(attrs)?.[1]
  const width = parseFloat(attr('width') ?? '')
  const height = parseFloat(attr('height') ?? '')
  const box = (attr('viewBox') ?? (width > 0 && height > 0 ? `0 0 ${width} ${height}` : ''))
    .trim()
    .split(/[\s,]+/)
    .map(Number)

  if (box.length !== 4 || box.some(Number.isNaN) || (box[2] ?? 0) <= 0 || (box[3] ?? 0) <= 0) {
    return { fault: 'The logo has no size: its <svg> has no viewBox, width or height.' }
  }

  // What the root paints its children with (fill, stroke, style, class) moves onto a group inside the symbol.
  const paint = attrs
    .replace(/\s(?:width|height|x|y|viewBox|version|id|preserveAspectRatio|enable-background|baseProfile|style)\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .trim()
  const style = attr('style')
  const symbol = `<symbol id="tc-logo" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid meet"><g ${paint}${style === undefined ? '' : ` style="${style}"`}>${cleaned.slice(open[0].length, close)}</g></symbol>`

  if (symbol.length > LOGO_ROOM) {
    return { fault: `The logo is too detailed to draw behind the chat (${symbol.length} characters; about ${LOGO_ROOM} fit). Try a simplified version.` }
  }

  return { symbol, ratio: (box[2] ?? 1) / (box[3] ?? 1) }
}

/** The largest width and height of the logo's shape that fit in a box. */
function fit(ratio: number, maxW: number, maxH: number): [number, number] {
  return ratio > maxW / maxH ? [maxW, maxW / ratio] : [maxH * ratio, maxH]
}

const f = (value: number): string => value.toFixed(1)

/** The wallpaper: the logo on a soft gradient of the background color, in the style asked for. */
export function logoScene(logo: ParsedLogo, style: LogoStyle, background: string): string {
  const light = shade(background, isLightColor(background) ? 0.35 : 0.12)
  const deep = shade(background, -0.25)
  let css = ''
  let body = ''

  if (style === 'corner') {
    const [w, h] = fit(logo.ratio, 300, 150)
    const x = W - 80 - w
    const y = H - 80 - h
    css = `.tc-float{animation:tc-float 6s ease-in-out infinite alternate}
      .tc-halo{animation:tc-halo 6s ease-in-out infinite alternate}
      @keyframes tc-float{from{transform:translateY(0)}to{transform:translateY(-12px)}}
      @keyframes tc-halo{from{opacity:0.55}to{opacity:0.9}}`
    body = `<ellipse class="tc-halo" cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" rx="${f(w * 0.9)}" ry="${f(h * 1.1)}" fill="url(#tc-halo)"/>
      <g class="tc-float"><use href="#tc-logo" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></g>`
  } else if (style === 'watermark') {
    const [w, h] = fit(logo.ratio, 680, 380)
    css = `.tc-breathe{transform-origin:800px 500px;animation:tc-breathe 12s ease-in-out infinite alternate}
      @keyframes tc-breathe{from{opacity:0.07;transform:scale(1)}to{opacity:0.13;transform:scale(1.04)}}`
    body = `<g class="tc-breathe"><use href="#tc-logo" x="${f(800 - w / 2)}" y="${f(500 - h / 2)}" width="${f(w)}" height="${f(h)}"/></g>`
  } else {
    const [w, h] = fit(logo.ratio, 120, 64)
    const cellW = 240
    const cellH = 170
    let tiles = ''

    for (let row = -3; row < 10; row++) {
      for (let col = -3; col < 10; col++) {
        const x = col * cellW + (row % 2 === 0 ? 0 : cellW / 2) + (cellW - w) / 2
        tiles += `<use href="#tc-logo" x="${f(x)}" y="${f(row * cellH + (cellH - h) / 2)}" width="${f(w)}" height="${f(h)}"/>`
      }
    }

    // One drift is two rows down and one column across: the staggered grid lands on itself, so the loop has no seam.
    css = `.tc-drift{animation:tc-drift 48s linear infinite}
      @keyframes tc-drift{from{transform:translate(0,0)}to{transform:translate(${cellW}px,${cellH * 2}px)}}`
    body = `<g transform="rotate(-12 800 500)" opacity="0.08"><g class="tc-drift">${tiles}</g></g>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><style>${css} ${STILL}</style><defs>${logo.symbol}
    <radialGradient id="tc-bg" cx="0.3" cy="0.2" r="1.1"><stop offset="0" stop-color="${light}"/><stop offset="0.55" stop-color="${background}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
    <radialGradient id="tc-halo"><stop offset="0" stop-color="${light}" stop-opacity="0.6"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#tc-bg)"/>${body}</svg>`
}
