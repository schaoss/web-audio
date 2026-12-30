import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { decodeSequence, encodeSequence } from '../sequencerQuery'

const article = readFileSync('iron-man-30-days/23-sequencer-2.md', 'utf8')
const query = article.match(/#\/sequencer\?([^)]+)/)?.[1]
const original = Object.fromEntries(new URLSearchParams(query))

describe('sequencer share links', () => {
  it('round-trips the Day 23 demo without adding a seventh drum code', () => {
    const sequence = decodeSequence(original)
    expect(sequence.bpm).toBe(100)
    expect(sequence.drum.kick.flatMap((on, i) => on ? [i] : [])).toEqual([4, 6, 14])
    expect(sequence.drum.tomH.flatMap((on, i) => on ? [i] : [])).toEqual([0, 10, 12])
    expect(sequence.lead[6][13]).toBe(true)
    expect(sequence.drum.clap).toEqual(Array(16).fill(false))
    expect(encodeSequence(sequence)).toEqual(original)
  })

  it('appends Clap after the six original rows and removes it when cleared', () => {
    const sequence = decodeSequence(original)
    sequence.drum.clap[0] = true
    sequence.drum.clap[15] = true
    const encoded = encodeSequence(sequence)
    expect(encoded).toEqual({ ...original, d: original.d + '-8001' })
    const restored = decodeSequence(encoded)
    expect(restored).toEqual(sequence)
    restored.drum.clap.fill(false)
    expect(encodeSequence(restored)).toEqual(original)
  })

  it('keeps silent rows in position and omits empty tracks', () => {
    const sequence = decodeSequence({ bpm: '95' })
    sequence.drum.clap[15] = true
    expect(encodeSequence(sequence)).toStrictEqual({
      bpm: '95', d: '0000-0000-0000-0000-0000-0000-0001', l: undefined,
    })
    sequence.drum.clap.fill(false)
    sequence.lead[3][0] = true
    expect(encodeSequence(sequence)).toStrictEqual({
      bpm: '95', d: undefined, l: '0000-0000-0000-8000-0000-0000-0000',
    })
  })

  it('ignores malformed, repeated and extra data without shifting the remaining rows', () => {
    const sequence = decodeSequence({ bpm: 'invalid', d: 'FFFF-nope-8000--10000-0001-0002-ffff', l: ['bad', 'data'] })
    expect(encodeSequence(sequence)).toStrictEqual({
      bpm: '120', d: 'ffff-0000-8000-0000-0000-0001-0002', l: undefined,
    })
  })
})
