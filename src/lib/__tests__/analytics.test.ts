import { afterEach, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { installAnalytics } from '../analytics'

function setup(hostname = 'webaudio.garyc.fyi') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { name: 'index', path: '/', component: {} },
      { name: 'Sequencer', path: '/sequencer', component: {} },
    ],
  })
  vi.stubGlobal('location', new URL('https://' + hostname))
  const commands = vi.fn()
  vi.stubGlobal('gtag', commands)
  const script = vi.spyOn(document.head, 'appendChild').mockImplementation(node => node)
  return { router, commands, script }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it.each([
  ['localhost', 'G-TEST123456'],
  ['schaoss.github.io', 'G-TEST123456'],
  ['webaudio.garyc.fyi', 'UA-123-1'],
  ['webaudio.garyc.fyi', undefined],
])('keeps analytics off on %s without the production combination', (host, id) => {
  const { router, commands, script } = setup(host)
  installAnalytics(router, id)
  expect(script).not.toHaveBeenCalled()
  expect(commands).not.toHaveBeenCalled()
})

it('counts each successful route once and drops the query string', async () => {
  const { router, commands, script } = setup()
  installAnalytics(router, 'G-TEST123456')
  await router.push('/')
  await router.push('/sequencer?bpm=80')
  await router.push('/sequencer?bpm=90')
  await router.push('/sequencer?bpm=90')
  expect(script).toHaveBeenCalledOnce()
  expect(commands).toHaveBeenCalledWith('config', 'G-TEST123456', { send_page_view: false })
  const views = commands.mock.calls.filter(([type]) => type === 'event')
  expect(views.map(([, event, data]) => [event, data.page_location])).toEqual([
    ['page_view', 'https://webaudio.garyc.fyi/'],
    ['page_view', 'https://webaudio.garyc.fyi/sequencer'],
  ])
})
