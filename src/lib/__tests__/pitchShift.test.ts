import { expect, it } from 'vitest'
import { PitchShift } from '../pitchShift'

it.each([[0.5, 0.1], [1, 0.5], [1.77, 0.63], [2, 1]])('renders finite samples for pitch %d and overlap %d', (pitch, overlap) => {
  const shift = new PitchShift()
  const input = new Float32Array(128).fill(0.1)
  const output = new Float32Array(128)
  let peak = 0
  for (let i = 0; i < 48; i++) {
    shift.process(input, output, pitch, overlap)
    expect(output.every(Number.isFinite)).toBe(true)
    if (i < 16) expect(output.every(value => value === 0)).toBe(true)
    peak = Math.max(peak, ...output)
  }
  expect(peak).toBeGreaterThan(0)
})
