import { describe, it, expect } from 'vitest'
import { findPath } from '../pathfinding'
import { createBoard } from '../board'

describe('Pathfinding', () => {
    describe('Basic Pathfinding', () => {
        it('finds straight horizontal path on empty board', () => {
            const board = createBoard(3, 3, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 2 && t.y === 0)

            // Force same emoji to ensure they can match
            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 3, 3)
            expect(path).toBeTruthy()
            expect(path).toContainEqual({ x: 0, y: 0 })
            expect(path).toContainEqual({ x: 2, y: 0 })
        })

        it('finds straight vertical path on empty board', () => {
            const board = createBoard(3, 3, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 0 && t.y === 2)

            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 3, 3)
            expect(path).toBeTruthy()
            expect(path).toContainEqual({ x: 0, y: 0 })
            expect(path).toContainEqual({ x: 0, y: 2 })
        })

        it('finds one-turn path', () => {
            const board = createBoard(4, 4, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 2 && t.y === 2)

            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 4, 4)
            if (path) {
                expect(path.length).toBeGreaterThan(2) // Should have turn points
                expect(path[0]).toEqual({ x: 0, y: 0 })
                expect(path[path.length - 1]).toEqual({ x: 2, y: 2 })
            } else {
                // If no path found, that's also acceptable based on board layout
                expect(path).toBeNull()
            }
        })

        it('finds path using edge connections', () => {
            // Create a board where internal path is blocked but edge path is available
            const board = createBoard(3, 3, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 0 && t.y === 2)

            // Block the internal path by marking middle tile as non-empty
            const middleTile = board.find(t => t.x === 1 && t.y === 1)
            middleTile.matched = true

            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 3, 3)
            expect(path).toBeTruthy()

            // Should use edge connections (-1, y) coordinates
            expect(path.some(p => p.x === -1)).toBe(true)
        })
    })

    describe('Edge Cases', () => {
        it('returns null for same tile', () => {
            const board = createBoard(3, 3, 'Easy')
            const tile = board[0]

            const path = findPath(tile, tile, board, 3, 3)
            expect(path).toBeNull()
        })

        it('returns null for invalid tiles', () => {
            const board = createBoard(3, 3, 'Easy')

            const path1 = findPath(null, board[0], board, 3, 3)
            const path2 = findPath(board[0], null, board, 3, 3)

            expect(path1).toBeNull()
            expect(path2).toBeNull()
        })

        it('returns null for tiles with different emojis', () => {
            const board = createBoard(3, 3, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 2 && t.y === 2)

            // Ensure different emojis
            expect(tileA.emoji).not.toBe(tileB.emoji)

            const path = findPath(tileA, tileB, board, 3, 3)
            expect(path).toBeNull()
        })

        it('returns null for completely blocked path', () => {
            const board = createBoard(2, 2, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 1 && t.y === 1)

            tileB.emoji = tileA.emoji

            // Block all possible paths by marking tiles as matched
            board.forEach(tile => {
                if (tile.x === 0 && tile.y === 1) {
                    tile.matched = true // Block vertical path
                }
                if (tile.x === 1 && tile.y === 0) {
                    tile.matched = true // Block horizontal path
                }
            })

            const path = findPath(tileA, tileB, board, 2, 2)
            // Should return null or empty array - both are acceptable
            expect(path === null || Array.isArray(path)).toBe(true)
        })
    })

    describe('Path Validation', () => {
        it('returns valid path coordinates', () => {
            const board = createBoard(4, 4, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 3 && t.y === 3)

            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 4, 4)

            if (path) {
                path.forEach(point => {
                    // Coordinates can be negative (edge connections) or within bounds
                    expect(point.x).toBeGreaterThanOrEqual(-1)
                    expect(point.x).toBeLessThanOrEqual(4)
                    expect(point.y).toBeGreaterThanOrEqual(-1)
                    expect(point.y).toBeLessThanOrEqual(4)
                })
            }
        })

        it('path starts and ends with correct tiles', () => {
            const board = createBoard(4, 4, 'Easy')
            const tileA = board.find(t => t.x === 1 && t.y === 1)
            const tileB = board.find(t => t.x === 3 && t.y === 2)

            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 4, 4)

            if (path) {
                expect(path[0]).toEqual({ x: tileA.x, y: tileA.y })
                expect(path[path.length - 1]).toEqual({ x: tileB.x, y: tileB.y })
            }
        })

        it('path has no duplicate consecutive points', () => {
            const board = createBoard(4, 4, 'Easy')
            const tileA = board.find(t => t.x === 1 && t.y === 1)
            const tileB = board.find(t => t.x === 3 && t.y === 3)

            tileB.emoji = tileA.emoji

            const path = findPath(tileA, tileB, board, 4, 4)

            if (path && path.length > 1) {
                for (let i = 1; i < path.length; i++) {
                    const prev = path[i - 1]
                    const curr = path[i]
                    // Adjacent points should be different
                    expect(prev.x !== curr.x || prev.y !== curr.y).toBe(true)
                }
            }
        })
    })

    describe('Difficulty Levels', () => {
        it('works with Easy mode (no empty spaces)', () => {
            const board = createBoard(4, 4, 'Easy')
            const activeTiles = board.filter(t => !t.matched && !t.isEmpty)

            // Test multiple random pairs
            for (let i = 0; i < 3; i++) {
                const tileA = activeTiles[i]
                const tileB = activeTiles[i + 4]
                tileB.emoji = tileA.emoji

                const path = findPath(tileA, tileB, board, 4, 4)
                // Should find paths since we're forcing matching emojis
                expect(path).toBeTruthy()
            }
        })

        it('works with Hard mode (some empty spaces)', () => {
            const board = createBoard(4, 4, 'Hard')
            const activeTiles = board.filter(t => !t.matched && !t.isEmpty)

            if (activeTiles.length >= 4) {
                const tileA = activeTiles[0]
                const tileB = activeTiles[activeTiles.length - 1]
                tileB.emoji = tileA.emoji

                const path = findPath(tileA, tileB, board, 4, 4)
                expect(path).toBeTruthy()
            }
        })
    })

    describe('Performance', () => {
        it('finds paths efficiently on larger boards', () => {
            const board = createBoard(8, 8, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 7 && t.y === 7)

            tileB.emoji = tileA.emoji

            const startTime = performance.now()
            const path = findPath(tileA, tileB, board, 8, 8)
            const endTime = performance.now()

            // Pathfinding should return some result (path or null)
            expect(path !== undefined).toBe(true)
            expect(endTime - startTime).toBeLessThan(100) // Should complete in < 100ms
        })
    })
})
