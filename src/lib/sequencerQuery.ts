import type { LocationQuery } from 'vue-router'

// Day 23 links encode each 16-step row as four hex digits, leftmost step first.
// Keep the original six drum rows in order. Clap is an optional final row.
export const drumNames = ['kick', 'hihat', 'snare', 'tomL', 'tomM', 'tomH', 'clap'] as const
export const leadNotes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'C5'] as const
export const stepCount = 16

function decodeRows(value: LocationQuery[string] | undefined, count: number) {
  const rows = typeof value === 'string' ? value.split('-', count) : []
  return Array.from({ length: count }, (_, row) => {
    const hex = rows[row] ?? ''
    const bits = /^[0-9a-f]{1,4}$/i.test(hex) ? Number.parseInt(hex, 16) : 0
    return Array.from({ length: stepCount }, (_, i) => Boolean(bits & (0x8000 >> i)))
  })
}

export function decodeSequence(query: Partial<LocationQuery>) {
  const bpm = typeof query.bpm === 'string' ? Number(query.bpm) : 0
  const drums = decodeRows(query.d, drumNames.length)
  const drum = Object.fromEntries(
    drumNames.map((name, i) => [name, drums[i]]),
  ) as Record<typeof drumNames[number], boolean[]>
  return {
    bpm: Number.isFinite(bpm) && bpm > 0 ? Math.min(300, Math.max(40, Math.round(bpm))) : 120,
    drum,
    lead: decodeRows(query.l, leadNotes.length),
  }
}

function encodeRows(rows: boolean[][]) {
  if (!rows.some(row => row.some(Boolean))) return undefined
  return rows.map(row => {
    const bits = row.reduce((value, active) => (value << 1) | Number(active), 0)
    return bits.toString(16).padStart(4, '0')
  }).join('-')
}

export function encodeSequence({ bpm, drum, lead }: ReturnType<typeof decodeSequence>) {
  const drums = drumNames.map(name => drum[name])
  if (!drum.clap.some(Boolean)) drums.pop()
  return { bpm: String(bpm), d: encodeRows(drums), l: encodeRows(lead) }
}
