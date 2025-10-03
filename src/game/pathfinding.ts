import { Tile, Position } from '../types/game'

export function findPath(a: Tile, b: Tile, board: Tile[], rows: number, cols: number): Position[] | null {
    if (!a || !b) return null
    if (a.id === b.id) return null

    // Pad grid with a border (rows+2 x cols+2) so outside is always empty
    const grid: (Tile | null)[][] = Array.from({ length: rows + 2 }, () => Array(cols + 2).fill(null))
    board.forEach(t => {
        if (!t.matched) grid[t.y + 1][t.x + 1] = t
    })

    // Utility to work with padded grid
    const isEmpty = (x: number, y: number): boolean => {
        // x, y are in padded space, 0..cols+1 and 0..rows+1
        if (x < 0 || x >= cols + 2 || y < 0 || y >= rows + 2) return false
        const c = grid[y][x]
        return !c || c.id === a.id || c.id === b.id
    }

    // Convert real {x, y} to padded: +1
    const toPad = (p: Position): Position => ({ x: p.x + 1, y: p.y + 1 })
    const fromPad = (p: Position): Position => ({ x: p.x - 1, y: p.y - 1 })
    const pa = toPad(a)
    const pb = toPad(b)

    // Straight line in padded grid
    function straight(p1: Position, p2: Position): Position[] | null {
        if (p1.x === p2.x) {
            const minY = Math.min(p1.y, p2.y)
            const maxY = Math.max(p1.y, p2.y)
            for (let y = minY + 1; y < maxY; y++) {
                if (!isEmpty(p1.x, y)) return null
            }
            return [p1, p2]
        }
        if (p1.y === p2.y) {
            const minX = Math.min(p1.x, p2.x)
            const maxX = Math.max(p1.x, p2.x)
            for (let x = minX + 1; x < maxX; x++) {
                if (!isEmpty(x, p1.y)) return null
            }
            return [p1, p2]
        }
        return null
    }

    // One turn in padded grid
    function oneTurn(p1: Position, p2: Position): Position[] | null {
        const c1: Position = { x: p1.x, y: p2.y }
        const c2: Position = { x: p2.x, y: p1.y }

        if (isEmpty(c1.x, c1.y) && straight(p1, c1) && straight(c1, p2)) {
            return [p1, c1, p2]
        }
        if (isEmpty(c2.x, c2.y) && straight(p1, c2) && straight(c2, p2)) {
            return [p1, c2, p2]
        }
        return null
    }

    // Two turns in padded grid
    function twoTurns(p1: Position, p2: Position): Position[] | null {
        for (let y = 0; y < rows + 2; y++) {
            for (let x = 0; x < cols + 2; x++) {
                if (!isEmpty(x, y)) continue
                const mid: Position = { x, y }
                if (straight(p1, mid) && oneTurn(mid, p2)) {
                    const r = oneTurn(mid, p2)
                    if (r) return [p1, mid, ...r.slice(1)]
                }
            }
        }
        return null
    }

    // Main logic in padded grid
    const result = straight(pa, pb) || oneTurn(pa, pb) || twoTurns(pa, pb)
    if (!result) return null

    // Return path in board coordinates
    return result.map(fromPad)
}
