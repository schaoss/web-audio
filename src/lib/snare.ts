import type { Unit } from 'tone'
import { Filter, NoiseSynth, Synth } from 'tone'

const snareNotes = ['C2', 'D#2', 'G2'] as const

interface SnareOptions {
  volume: number
}

export default class Snare {
  private lowPass: Filter
  private noise: NoiseSynth
  private voices: Synth[]

  constructor({ volume }: SnareOptions) {
    const lowPass = new Filter({
      frequency: 11000
    })

    const noise = new NoiseSynth({
      volume: volume,
      noise: {
        type: 'pink',
        playbackRate: 3
      },
      envelope: {
        attack: 0.001,
        decay: 0.15,
        sustain: 0.0001,
        release: 0.05
      }
    }).connect(lowPass)

    this.voices = snareNotes.map(() => new Synth({
      volume: volume + 6,
      oscillator: {
        partials: [0, 2, 3, 4]
      },
      envelope: {
        attack: 0.001,
        decay: 0.17,
        sustain: 0.0001,
        release: 0.08,
        releaseCurve: 'exponential'
      }
    }))

    this.lowPass = lowPass
    this.noise = noise
  }

  trigger(time: Unit.Time): this {
    this.noise.triggerAttack(time)
    snareNotes.forEach((note, i) => this.voices[i].triggerAttackRelease(note, '16n', time))
    return this
  }

  dispose() {
    this.noise.dispose()
    this.lowPass.dispose()
    this.voices.forEach(voice => voice.dispose())
  }

  toDestination(): this {
    this.lowPass.toDestination()
    this.voices.forEach(voice => voice.toDestination())
    return this
  }
}
