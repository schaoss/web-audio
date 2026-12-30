import { PitchShift } from './pitchShift'

declare class AudioWorkletProcessor {
  readonly port: MessagePort
}
declare function registerProcessor(name: string, processor: typeof AudioWorkletProcessor): void

class VoiceProcessor extends AudioWorkletProcessor {
  private shift = new PitchShift()
  private pitch = 1
  private overlap = 0.5

  constructor() {
    super()
    this.port.onmessage = ({ data }) => {
      if (data.reset) this.shift = new PitchShift()
      this.pitch = data.pitch
      this.overlap = data.overlap
    }
  }

  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    const channel = inputs[0]?.[0]
    if (channel) this.shift.process(channel, outputs[0][0], this.pitch, this.overlap)
    return true
  }
}

registerProcessor('voice-processor', VoiceProcessor)
