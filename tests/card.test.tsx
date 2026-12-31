import { expect, test } from 'claude-code/testing'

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
