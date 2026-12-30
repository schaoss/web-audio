import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useMicrophone } from '@/composables/useMicrophone'

function setup(getUserMedia: () => Promise<MediaStream>) {
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  const scope = effectScope()
  const connect = vi.fn()
  const disconnect = vi.fn()
  const context = {
    createMediaStreamSource: (mediaStream: MediaStream) => ({ mediaStream, connect, disconnect }),
  } as unknown as AudioContext
  const mic = scope.run(() => useMicrophone(context, {} as AudioNode))!
  return { scope, mic, connect, disconnect }
}

function makeStream() {
  const tracks = [{ stop: vi.fn() }, { stop: vi.fn() }]
  return { tracks, stream: { getTracks: () => tracks } as unknown as MediaStream }
}

describe('microphone lifecycle', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('releases all tracks when the page closes', async () => {
    const { tracks, stream } = makeStream()
    const { scope, mic, connect, disconnect } = setup(async () => stream)
    expect(await mic.start()).toBe(true)
    expect(connect).toHaveBeenCalledOnce()
    scope.stop()
    expect(disconnect).toHaveBeenCalledOnce()
    tracks.forEach(track => expect(track.stop).toHaveBeenCalledOnce())
  })

  it('discards late permissions without disconnecting a new stream', async () => {
    const late = makeStream()
    const active = makeStream()
    const { mic, connect, scope } = setup(vi.fn().mockResolvedValueOnce(late.stream).mockResolvedValueOnce(active.stream))
    const first = mic.start()
    const second = mic.start()
    expect(await first).toBe(false)
    expect(await second).toBe(true)
    expect(connect).toHaveBeenCalledOnce()
    late.tracks.forEach(track => expect(track.stop).toHaveBeenCalledOnce())
    active.tracks.forEach(track => expect(track.stop).not.toHaveBeenCalled())
    scope.stop()
  })

  it('reports denial and clears the error when retried', async () => {
    const { scope, mic } = setup(vi.fn().mockRejectedValueOnce(new DOMException('', 'NotAllowedError'))
      .mockResolvedValueOnce(makeStream().stream))
    expect(await mic.start()).toBe(false)
    expect(mic.pending.value).toBe(false)
    expect(mic.error.value).toContain('權限')
    expect(await mic.start()).toBe(true)
    expect(mic.error.value).toBe('')
    scope.stop()
  })
})
