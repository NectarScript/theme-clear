import { expect, test } from 'claude-code/testing'

import { logoScene, parseLogo } from '../hooks/logo'
import { THEMES, sceneFault } from '../hooks/themes'

// /custom-theme must answer, and each run must place a new card that draws, while the one before it stops drawing.
test('each /custom-theme places a fresh card and only the newest draws', async ($, on) => {
  const placedIds: string[] = []
  let clock = 1000

  on('command.register', () => ({ value: { command: 'custom-theme' } }))
  on('clock.now', () => ({ value: (clock += 1) }))
  on('ui.place', (_, e) => {
    placedIds.push(e.id)

    return { value: { isPlaced: true as const, requestId: e.id } }
  })
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'r' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.log', () => ({ value: undefined }))
  on('clock.every', () => ({ value: undefined }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const run = { command: 'custom-theme', args: '', origin: { kind: 'composer' as const }, presentation: { isFullscreen: false, columns: 80 } }

  const first = await $.command.run(run)
  const second = await $.command.run(run)

  expect(first.text).toBe('Pick a theme on the card.')
  expect(second.text).toBe('Pick a theme on the card.')
  expect(placedIds.length).toBe(2)
  expect(placedIds[0] === placedIds[1]).toBe(false)

  const mount = (id: string) =>
    $.ui.mount({ plugin: 'theme-clear', component: 'Placed', props: { id, plugin: 'theme-clear' }, surface: 'desktop' })

  const newest = await mount(placedIds[1] ?? '')
  expect((await newest.find({ type: 'Text', text: /Snow Pines/ }))?.text).toBe('Snow Pines')
  await newest.unmount()

  const older = await mount(placedIds[0] ?? '')
  expect(await older.find({ type: 'Text', text: /Snow Pines/ })).toBe(undefined)
  await older.unmount()
})

// Clarity is one shared level: it changes the glass of what is shown, and the card marks it.
test('/custom-theme clarity changes the glass and the card marks the level', async ($, on) => {
  const glasses: unknown[] = []
  const placedIds: string[] = []
  let clock = 1000

  on('command.register', () => ({ value: { command: 'custom-theme' } }))
  on('clock.now', () => ({ value: (clock += 1) }))
  on('ui.place', (_, e) => {
    placedIds.push(e.id)

    return { value: { isPlaced: true as const, requestId: e.id } }
  })
  on('theme.set', (_, e) => {
    const backdrop = (e as { backdrop?: { glass?: unknown } }).backdrop
    glasses.push(backdrop?.glass)

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.log', () => ({ value: undefined }))
  on('clock.every', () => ({ value: undefined }))

  // The harness has no store; keep one in memory so the shared choice and clarity persist.
  const mem: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: mem[e.key] }))
  on('store.set', (_, e) => {
    mem[e.key] = e.value

    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    delete mem[e.key]

    return { value: undefined }
  })
  on('store.keys', () => ({ value: Object.keys(mem) }))
  on('env.get', () => ({ value: undefined }))
  on('session.id', () => ({ value: 'test' }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  // Snow Pines by default, fully clear.
  expect(glasses.at(-1)).toEqual({ blur: 0, tint: '#14143a', opacity: 0 })

  const run = (args: string) =>
    $.command.run({ command: 'custom-theme', args, origin: { kind: 'composer' as const }, presentation: { isFullscreen: false, columns: 80 } })

  expect((await run('clarity')).text).toBe('Clarity is clear. /custom-theme clarity clear | tint | frosted changes it for every chat.')
  expect((await run('clarity tint')).text).toBe('Clarity set to tint for every chat. Other open chats switch within a few seconds.')
  expect(glasses.at(-1)).toEqual({ blur: 0, tint: '#14143a', opacity: 0.35 })
  expect((await run('clarity frosted')).text).toBe('Clarity set to frosted for every chat. Other open chats switch within a few seconds.')
  expect(glasses.at(-1)).toEqual({ blur: 8, tint: '#14143a', opacity: 0.5 })
  expect((await run('clarity foggy')).text).toBe('No clarity named "foggy". Pick clear, tint, frosted.')

  await run('')
  const ui = await $.ui.mount({ plugin: 'theme-clear', component: 'Placed', props: { id: placedIds.at(-1) ?? '', plugin: 'theme-clear' }, surface: 'desktop' })
  expect((await ui.find({ type: 'Button', text: /Frosted/ }))?.text).toBe('✓ Frosted')
  await ui.unmount()
})

// Day/night swaps a theme for its twin by the local hour, follows the clock at the next check, and leaves themes with no twin alone.
test('/custom-theme daynight shows the night twin after dark and the day one in the morning', async ($, on) => {
  const shown: string[] = []
  let now = new Date(2027, 0, 1, 22).getTime()

  on('command.register', () => ({ value: { command: 'custom-theme' } }))
  on('clock.now', () => ({ value: now }))
  const placed: string[] = []
  on('ui.place', (_, e) => {
    placed.push(e.id)

    return { value: { isPlaced: true as const, requestId: e.id } }
  })
  on('theme.set', (_, e) => {
    const backdrop = (e as { backdrop?: { id?: string } }).backdrop
    shown.push(backdrop?.id ?? '')

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => e)
  on('ui.log', () => ({ value: undefined }))
  on('clock.every', () => ({ value: undefined }))

  const mem: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: mem[e.key] }))
  on('store.set', (_, e) => {
    mem[e.key] = e.value

    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    delete mem[e.key]

    return { value: undefined }
  })
  on('store.keys', () => ({ value: Object.keys(mem) }))
  on('env.get', () => ({ value: undefined }))
  on('session.id', () => ({ value: 'test' }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const run = (args: string) =>
    $.command.run({ command: 'custom-theme', args, origin: { kind: 'composer' as const }, presentation: { isFullscreen: false, columns: 80 } })

  const submit = () => $.prompt.submit({ text: 'hi', wait: false, origin: { kind: 'composer' as const } })

  await run('koi-pond')
  expect(shown.at(-1)).toBe('koi-pond')

  expect((await run('daynight on')).text).toBe('Day/night on for every chat: night versions from 19:00, day versions from 7:00. Themes with no twin stay as they are.')
  expect(shown.at(-1)).toBe('koi-pond-night')

  // Morning: the next check (here a prompt) brings the day version back.
  now = new Date(2027, 0, 2, 8).getTime()
  await submit()
  expect(shown.at(-1)).toBe('koi-pond')

  // A theme with no twin shows as it is, day or night.
  await run('snow-pines')
  now = new Date(2027, 0, 2, 23).getTime()
  await submit()
  expect(shown.at(-1)).toBe('snow-pines')

  expect((await run('daynight')).text).toBe('Day/night is on (night versions from 19:00, day versions from 7:00). /custom-theme daynight on | off changes it for every chat.')

  await run('koi-pond')
  expect(shown.at(-1)).toBe('koi-pond-night')

  await run('')
  const ui = await $.ui.mount({ plugin: 'theme-clear', component: 'Placed', props: { id: placed.at(-1) ?? '', plugin: 'theme-clear' }, surface: 'desktop' })
  expect((await ui.find({ type: 'Button', text: /On$/ }))?.text).toBe('✓ On')
  await ui.unmount()

  expect((await run('daynight off')).text).toBe('Day/night off for every chat: each theme shows as picked.')
  expect(shown.at(-1)).toBe('koi-pond')
})

// Every theme builds, and every twin points back, so day/night can always swap both ways.
test('every scene builds and every twin pairs both ways', async () => {
  for (const theme of THEMES) {
    expect(`${theme.id}: ${sceneFault(theme) ?? 'ok'}`).toBe(`${theme.id}: ok`)

    if (theme.twin !== undefined) {
      const twin = THEMES.find(other => other.id === theme.twin)
      expect(`${theme.id} -> ${twin?.twin} (${twin?.window})`).toBe(`${theme.id} -> ${theme.id} (${theme.window === 'light' ? 'dark' : 'light'})`)
    }
  }

  expect(THEMES.filter(theme => ['monsoon', 'marigold', 'himalaya'].includes(theme.id)).length).toBe(3)
})

// A logo file from a design tool: its leftovers are dropped, what the backdrop refuses is said plainly.
test('parseLogo cleans an exported SVG and refuses embedded pictures', () => {
  const exported = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<!-- Generator: a design tool -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org" inkscape:version="1" width="200" height="100" fill="#ff6600">
  <sodipodi:namedview id="base"/>
  <metadata>tool data</metadata>
  <rect inkscape:label="box" width="200" height="100" rx="12"/>
</svg>`
  const parsed = parseLogo(exported)

  expect('fault' in parsed).toBe(false)

  if (!('fault' in parsed)) {
    expect(parsed.ratio).toBe(2)
    expect(parsed.symbol).toBe('<symbol id="tc-logo" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet"><g fill="#ff6600">\n  \n  \n  <rect width="200" height="100" rx="12"/>\n</g></symbol>')

    for (const style of ['corner', 'watermark', 'pattern'] as const) {
      const scene = logoScene(parsed, style, '#0f172a')
      expect(/data:|<image|base64|href="(?!#)/.test(scene)).toBe(false)
      expect(scene.length < 131072).toBe(true)
    }
  }

  const photo = parseLogo('<svg viewBox="0 0 10 10"><image href="data:image/png;base64,AAAA"/></svg>')
  expect('fault' in photo ? photo.fault : '').toBe("The logo holds an embedded picture (<image>), which the app won't draw behind the chat. Export it as a plain vector SVG: text as outlines, no embedded pictures.")
  expect('fault' in parseLogo('hello') ? 'refused' : 'taken').toBe('refused')
})

// /custom-theme logo reads the file, applies it everywhere, and a style word alone restyles it.
test('/custom-theme logo applies your logo, restyles it and removes it', async ($, on) => {
  const shown: { id: string; tint?: string }[] = []

  on('command.register', () => ({ value: { command: 'custom-theme' } }))
  on('clock.now', () => ({ value: 5000 }))
  on('ui.place', (_, e) => ({ value: { isPlaced: true as const, requestId: e.id } }))
  on('theme.set', (_, e) => {
    const backdrop = (e as { backdrop?: { id?: string; glass?: { tint?: string } } }).backdrop
    shown.push({ id: backdrop?.id ?? '', tint: backdrop?.glass?.tint })

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.log', () => ({ value: undefined }))
  on('clock.every', () => ({ value: undefined }))
  on('fs.read', (_, e) => {
    // The engine hands the path on in the platform's own form, and off Windows `C:/` is a relative folder.
    if (e.path.replace(/\\/g, '/').endsWith('/brand/logo.svg')) {
      return { value: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40"><circle cx="20" cy="20" r="18" fill="#22c55e"/></svg>' }
    }

    throw new Error('no such file')
  })

  const mem: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: mem[e.key] }))
  on('store.set', (_, e) => {
    mem[e.key] = e.value

    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    delete mem[e.key]

    return { value: undefined }
  })
  on('store.keys', () => ({ value: Object.keys(mem) }))
  on('env.get', () => ({ value: undefined }))
  on('session.id', () => ({ value: 'test' }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const run = (args: string) =>
    $.command.run({ command: 'custom-theme', args, origin: { kind: 'composer' as const }, presentation: { isFullscreen: false, columns: 80 } })

  expect((await run('logo')).text?.slice(0, 12)).toBe('No logo set.')
  expect((await run('logo C:/missing.svg')).text?.slice(0, 29)).toBe('Could not read C:/missing.svg')

  expect((await run('logo C:/brand/logo.svg #1E293B')).text?.slice(0, 55)).toBe('Your logo is on in every chat: corner style on #1e293b.')
  expect(shown.at(-1)).toEqual({ id: 'logo', tint: '#1e293b' })
  expect(mem.global).toBe('logo')

  expect((await run('logo pattern')).text?.slice(0, 56)).toBe('Your logo is on in every chat: pattern style on #1e293b.')
  expect((await run('logo')).text?.slice(0, 60)).toBe('Logo: C:/brand/logo.svg (pattern style, background #1e293b).')

  expect((await run('logo off')).text).toBe('Logo removed. Chats showing it switch back to Snow Pines within a few seconds.')
  expect(shown.at(-1)?.id).toBe('snow-pines')
  expect(mem.logo).toBe(undefined)
})
