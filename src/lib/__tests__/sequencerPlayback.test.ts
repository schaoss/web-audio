import { createApp, nextTick } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import { getDraw, getTransport, Synth } from 'tone'
import Sequencer from '@/views/Sequencer.vue'
import { leadNotes, stepCount } from '../sequencerQuery'

vi.mock('vue-router', () => ({
  useRouter: () => ({}),
  useRoute: () => ({
    query: { bpm: '300', d: '0000-0000-ffff', l: leadNotes.map(() => 'ffff').join('-') },
  }),
}))

vi.mock('tone', () => {
  class Node {
    volume = { value: 0 }
    connect = vi.fn().mockReturnThis()
    toDestination = vi.fn().mockReturnThis()
    triggerAttack = vi.fn()
    triggerAttackRelease = vi.fn()
    dispose = vi.fn()
  }
  const transport = { bpm: { value: 0 }, scheduleRepeat: vi.fn(), start: vi.fn(), stop: vi.fn(), clear: vi.fn() }
  const draw = { schedule: vi.fn() }
  return {
    start: vi.fn(),
    getDraw: () => draw,
    getTransport: () => transport,
    Synth: vi.fn(Node),
    Filter: Node,
    NoiseSynth: Node,
    MembraneSynth: Node,
  }
})

afterEach(() => { vi.clearAllMocks() })

function mountSequencer() {
  const app = createApp(Sequencer)
  const root = document.createElement('div')
  app.mount(root)
  const playPause = root.querySelector<HTMLButtonElement>('#play button')!
  playPause.click()
  return { app, root, playPause }
}

it('reuses a separate voice for each lead and snare pitch across consecutive steps and loops', () => {
  const { app } = mountSequencer()
  const transport = getTransport()
  const [tick, interval] = vi.mocked(transport.scheduleRepeat).mock.calls[0]
  expect(interval).toBe('16n')
  expect(transport.bpm.value).toBe(300)
  const times = Array.from({ length: stepCount * 2 }, (_, i) => i * 0.05)
  times.forEach(time => tick(time))
  app.unmount()

  const voices = vi.mocked(Synth).mock.instances
  const pitches = voices.map(voice => {
    const calls = vi.mocked(voice.triggerAttackRelease).mock.calls
    const pitch = calls[0][0]
    expect(calls).toEqual(times.map(time => [pitch, '16n', time]))
    expect(voice.toDestination).toHaveBeenCalledOnce()
    expect(voice.dispose).toHaveBeenCalledOnce()
    return pitch
  })
  expect(pitches.sort()).toEqual([...leadNotes, 'C2', 'D#2', 'G2'].sort())
})

it('draws each scheduled step at playback time and ignores stale frames after restarting', async () => {
  const { app, root, playPause } = mountSequencer()
  const [tick] = vi.mocked(getTransport().scheduleRepeat).mock.calls[0]
  const frames = vi.mocked(getDraw().schedule).mock.calls
  const active = () => root.querySelector('#timeLine .active')
  tick(1)
  tick(1.05)
  await nextTick()
  expect(active()).toBeNull()
  expect(frames.map(([, time]) => time)).toEqual([1, 1.05])
  frames[0][0]()
  await nextTick()
  expect(active()).toBe(root.querySelector('#timeLine .time:first-child'))
  playPause.click()
  playPause.click()
  frames[1][0]()
  await nextTick()
  expect(active()).toBeNull()
  tick(2)
  frames[2][0]()
  await nextTick()
  expect(active()).toBe(root.querySelector('#timeLine .time:first-child'))
  app.unmount()
})
