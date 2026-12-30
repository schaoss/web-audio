import { expect, it } from 'vitest'
import { paintLine } from '../stroke'

it('fills missing samples, including the last column, and leaves backtracking intact', () => {
  const row = Array<boolean>(16).fill(false)
  row[4] = true
  paintLine([row], { row: 0, step: 0 }, { row: 0, step: 15 }, true)
  paintLine([row], { row: 0, step: 15 }, { row: 0, step: 3 }, true)
  expect(row).toEqual(Array(16).fill(true))
})

it('erases a diagonal without toggling already empty cells', () => {
  const rows = [[true, true, true], [true, false, true], [true, true, true]]
  paintLine(rows, { row: 2, step: 2 }, { row: 0, step: 0 }, false)
  expect(rows).toEqual([[false, true, true], [true, false, true], [true, true, false]])
})
