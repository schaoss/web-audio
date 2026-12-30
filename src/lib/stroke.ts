// Interpolate in grid coordinates so skipped pointer samples still paint a continuous stroke.
export interface Cell { row: number, step: number }

export function paintLine(rows: boolean[][], from: Cell, to: Cell, active: boolean) {
  const dx = to.step - from.step
  const dy = to.row - from.row
  const count = Math.max(Math.abs(dx), Math.abs(dy), 1)
  for (let i = 0; i <= count; i++) {
    const row = Math.round(from.row + dy * i / count)
    const step = Math.round(from.step + dx * i / count)
    rows[row][step] = active
  }
}
