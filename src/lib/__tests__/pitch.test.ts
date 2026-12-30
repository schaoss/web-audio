import { describe, expect, it } from 'vitest'
import { detectPitch } from '../pitch'

describe('guitar pitch', () => {
  it('does not assign a note to silence', () => {
    expect(detectPitch(new Float32Array(2048), 48000)).toBeNull()
  })

  it.each([
    [82.407, 'E', 0],
    [440, 'A', 0],
    [445, 'A', 20],
    [437, 'A', -12],
  ] as const)('measures %d Hz in cents before rounding', (hz, note, cents) => {
    const samples = Float32Array.from({ length: 2048 }, (_, i) => 0.2 * Math.sin(2 * Math.PI * hz * i / 48000))
    const result = detectPitch(samples, 48000)
    expect(result?.note).toBe(note)
    expect(result?.frequency).toBeCloseTo(hz, 1)
    expect(result?.cents).toBe(cents)
  })
})
