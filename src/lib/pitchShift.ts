// Keep the original 2048-sample grain size independent of render quantum size.
export class PitchShift {
  private readonly size = 2048
  private readonly hann = Float32Array.from({ length: this.size },
    (_, i) => 0.5 * (1 - Math.cos((2 * Math.PI * i) / (this.size - 1))))
  private readonly input = new Float32Array(this.size)
  private readonly output = new Float32Array(this.size * 2)
  private readonly grain = new Float32Array(this.size)
  private index = 0

  process(input: Float32Array, output: Float32Array, pitch: number, overlap: number) {
    for (let i = 0; i < output.length; i++) {
      output[i] = this.output[this.index]
      this.input[this.index] = input[i] * this.hann[this.index]
      if (++this.index === this.size) {
        this.renderGrain(pitch, overlap)
        this.index = 0
      }
    }
  }

  private renderGrain(pitch: number, overlap: number) {
    const { input, output, size, grain, hann } = this
    output.copyWithin(0, size)
    output.fill(0, size)
    for (let i = 0; i < size; i++) {
      const position = i * pitch
      const index = Math.floor(position) % size
      const a = input[index]
      const b = input[(index + 1) % size]
      grain[i] = (a + (b - a) * (position % 1)) * hann[i]
    }

    const step = Math.max(1, Math.round(size * overlap))
    for (let start = 0; start < size; start += step) {
      for (let i = 0; i < size; i++) output[start + i] += grain[i]
    }
  }
}
