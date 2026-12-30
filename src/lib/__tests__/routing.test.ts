import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { demos, pageInfo } from '../demos'
import { legacyRoute } from '../routing'
import { decodeSequence, encodeSequence } from '../sequencerQuery'

it('maps the original hash routes and keeps the Day 23 composition', () => {
  const urls = readFileSync('iron-man-30-days/23-sequencer-2.md', 'utf8')
  const hash = urls.match(/#\/sequencer\?[^)]+/)![0]
  const route = legacyRoute(hash, { ref: 'article' })!
  expect(route.path).toBe('/sequencer/')
  expect(route.query.ref).toBe('article')
  expect(encodeSequence(decodeSequence(route.query))).toEqual(Object.fromEntries(new URLSearchParams(hash.split('?')[1])))
  const clap = legacyRoute(hash.replace('&l=', '-8001&l='), {})!
  expect(decodeSequence(clap.query).drum.clap[15]).toBe(true)
  for (const demo of demos) {
    expect(legacyRoute('#' + demo.path.slice(0, -1), {})?.path).toBe(demo.path)
  }
  expect(legacyRoute('#//other.example', {})).toBeUndefined()
  expect(legacyRoute('#part-1', {})).toBeUndefined()
})

it('preserves both referral parameters and escaped text in legacy shares', () => {
  const route = legacyRoute('#/sequencer?bpm=95&ref=A%26B%23C', { via: '2018', bpm: '60' })
  expect(route?.query).toEqual({ via: '2018', bpm: '95', ref: 'A&B#C' })
})

it('assigns every example a distinct canonical URL, title and description', () => {
  const pages = [pageInfo(), ...demos.map(pageInfo)]
  expect(pages).toHaveLength(12)
  for (const key of ['url', 'title', 'description'] as const) {
    expect(new Set(pages.map(page => page[key])).size).toBe(pages.length)
  }
})
