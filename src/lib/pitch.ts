const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// Locate the first strong autocorrelation peak, then interpolate the period
// before converting to cents. Rounding to whole Hz first distorts low notes.
export function detectPitch(samples: Float32Array, rate: number) {
  const size = samples.length >> 1
  let power = 0
  for (let i = 0; i < size; i++) power += samples[i] ** 2
  if (power / size < 0.0001) return null

  let previous = 1
  let before = 1
  for (let lag = 1; lag <= size; lag++) {
    let product = 0
    let shiftedPower = 0
    for (let i = 0; i < size; i++) {
      product += samples[i] * samples[i + lag]
      shiftedPower += samples[i + lag] ** 2
    }
    const current = 2 * product / (power + shiftedPower)
    if (previous > 0.9 && previous > before && previous >= current) {
      const shift = 0.5 * (before - current) / (before - 2 * previous + current)
      const frequency = rate / (lag - 1 + shift)
      const midi = 69 + 12 * Math.log2(frequency / 440)
      const note = Math.round(midi)
      return { frequency, note: noteNames[note % 12], cents: Math.round((midi - note) * 100) || 0 }
    }
    before = previous
    previous = current
  }
  return null
}
