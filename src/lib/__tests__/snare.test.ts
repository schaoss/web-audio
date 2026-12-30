import { describe, it, expect, vi, beforeAll } from 'vitest'

vi.mock('tone', () => ({
  Filter: class {
    toDestination = vi.fn()
    dispose = vi.fn()
  },
  NoiseSynth: class {
    connect = vi.fn().mockReturnThis()
    triggerAttack = vi.fn()
    dispose = vi.fn()
  },
  Synth: class {
    triggerAttackRelease = vi.fn()
    toDestination = vi.fn()
    dispose = vi.fn()
  }
}))

describe('Snare', () => {
  let Snare: typeof import('../snare').default

  beforeAll(async () => {
    const module = await import('../snare')
    Snare = module.default
  })

  it('should create a Snare instance with given volume', () => {
    const snare = new Snare({ volume: -6 })
    expect(snare).toBeInstanceOf(Snare)
  })

  it('should return this from toDestination() for chaining', () => {
    const snare = new Snare({ volume: -6 })
    const result = snare.toDestination()
    expect(result).toBe(snare)
  })

  it('should return this from trigger() for chaining', () => {
    const snare = new Snare({ volume: -6 })
    const result = snare.trigger(0)
    expect(result).toBe(snare)
  })
})
