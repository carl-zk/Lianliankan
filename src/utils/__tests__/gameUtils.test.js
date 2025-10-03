import { describe, it, expect } from 'vitest'
import { checkForConnectablePairs, findConnectablePair } from '../gameUtils'
import { createBoard } from '../../game/board'

describe('Game Utils', () => {
    describe('checkForConnectablePairs', () => {
        it('returns true when connectable pairs exist', async () => {
            const board = createBoard(4, 4, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 0 && t.y === 1)

            // Force same emoji for guaranteed connectivity
            tileB.emoji = tileA.emoji

            const hasPairs = await checkForConnectablePairs(board, 4, 4)
            expect(hasPairs).toBe(true)
        })

        it('returns false when no connectable pairs exist', async () => {
            // Create a board where all tiles have unique emojis
            const board = createBoard(2, 2, 'Easy').map((tile, index) => ({
                ...tile,
                emoji: `emoji_${index}` // Unique emoji for each tile
            }))

            const hasPairs = await checkForConnectablePairs(board, 2, 2)
            expect(hasPairs).toBe(false)
        })

        it('handles board with matched tiles correctly', async () => {
            const board = createBoard(3, 3, 'Easy')

            // Mark all tiles as matched (leaving no unmatched tiles)
            const modifiedBoard = board.map(tile => ({ ...tile, matched: true }))

            const hasPairs = await checkForConnectablePairs(modifiedBoard, 3, 3)
            // Should not find pairs among all matched tiles
            expect(hasPairs).toBe(false)
        })

        it('handles board with empty tiles correctly', async () => {
            const board = createBoard(3, 3, 'Hard') // Has empty spaces
            const unmatchedTiles = board.filter(t => !t.matched && !t.isEmpty)

            if (unmatchedTiles.length > 1) {
                const tileA = unmatchedTiles[0]
                const tileB = unmatchedTiles[1]
                tileB.emoji = tileA.emoji

                const hasPairs = await checkForConnectablePairs(board, 3, 3)
                expect(hasPairs).toBe(true)
            }
        })

        it('is async and handles chunking correctly', async () => {
            const board = createBoard(6, 6, 'Easy')
            const startTime = performance.now()

            const hasPairs = await checkForConnectablePairs(board, 6, 6)

            const endTime = performance.now()
            expect(endTime - startTime).toBeLessThan(1000) // Should complete reasonably fast
            expect(typeof hasPairs).toBe('boolean')
        })
    })

    describe('findConnectablePair', () => {
        it('finds a valid connectable pair when one exists', async () => {
            const board = createBoard(4, 4, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 0 && t.y === 1)

            tileB.emoji = tileA.emoji

            const pair = await findConnectablePair(board, 4, 4)
            expect(pair).toBeTruthy()
            expect(pair.tileA).toBeDefined()
            expect(pair.tileB).toBeDefined()
            expect(pair.tileA.emoji).toBe(pair.tileB.emoji)
        })

        it('returns null when no connectable pairs exist', async () => {
            const board = createBoard(2, 2, 'Easy').map((tile, index) => ({
                ...tile,
                emoji: `unique_${index}` // All unique emojis
            }))

            const pair = await findConnectablePair(board, 2, 2)
            expect(pair).toBeNull()
        })

        it('excludes specified pairs from search', async () => {
            const board = createBoard(4, 4, 'Easy')

            // Create two pairs
            const tileA1 = board.find(t => t.x === 0 && t.y === 0)
            const tileA2 = board.find(t => t.x === 0 && t.y === 1)
            tileA2.emoji = tileA1.emoji

            const tileB1 = board.find(t => t.x === 1 && t.y === 0)
            const tileB2 = board.find(t => t.x === 1 && t.y === 1)
            tileB2.emoji = tileB1.emoji

            const pairKey = [tileA1.id, tileA2.id].sort().join('-')
            const excludePairs = new Set([pairKey])

            const pair = await findConnectablePair(board, 4, 4, excludePairs)
            expect(pair).toBeTruthy()

            // Should not return the excluded pair
            const foundPairKey = [pair.tileA.id, pair.tileB.id].sort().join('-')
            expect(foundPairKey).not.toBe(pairKey)
        })

        it('handles performance with large boards', async () => {
            const board = createBoard(8, 8, 'Easy')
            const tileA = board.find(t => t.x === 0 && t.y === 0)
            const tileB = board.find(t => t.x === 7 && t.y === 7)
            tileB.emoji = tileA.emoji

            const startTime = performance.now()
            const pair = await findConnectablePair(board, 8, 8)
            const endTime = performance.now()

            expect(pair).toBeTruthy()
            expect(endTime - startTime).toBeLessThan(500) // Should complete in < 500ms
        })

        it('respects unmatched and non-empty tile restrictions', async () => {
            const board = createBoard(3, 3, 'Easy')

            // Mark some tiles as matched or empty
            const modifiedBoard = board.map(tile => {
                if (tile.id === 0) return { ...tile, matched: true } // Test matched exclusion
                if (tile.id === 1) return { ...tile, isEmpty: true } // Test empty exclusion
                return tile
            })

            const pair = await findConnectablePair(modifiedBoard, 3, 3)

            if (pair) {
                // Neither tile should be matched or empty
                expect(pair.tileA.matched).toBe(false)
                expect(pair.tileB.matched).toBe(false)
                expect(pair.tileA.isEmpty).toBe(false)
                expect(pair.tileB.isEmpty).toBe(false)
            }
        })
    })

    describe('Edge Cases and Error Handling', () => {
        it('handles empty board gracefully', async () => {
            const emptyBoard = []

            const hasPairs = await checkForConnectablePairs(emptyBoard, 4, 4)
            const pair = await findConnectablePair(emptyBoard, 4, 4)

            expect(hasPairs).toBe(false)
            expect(pair).toBeNull()
        })

        it('handles board with only matched tiles', async () => {
            const board = createBoard(3, 3, 'Easy').map(tile => ({
                ...tile,
                matched: true
            }))

            const hasPairs = await checkForConnectablePairs(board, 3, 3)
            const pair = await findConnectablePair(board, 3, 3)

            expect(hasPairs).toBe(false)
            expect(pair).toBeNull()
        })

        it('handles board with only empty tiles', async () => {
            const board = createBoard(3, 3, 'Easy').map(tile => ({
                ...tile,
                isEmpty: true,
                emoji: null
            }))

            const hasPairs = await checkForConnectablePairs(board, 3, 3)
            const pair = await findConnectablePair(board, 3, 3)

            expect(hasPairs).toBe(false)
            expect(pair).toBeNull()
        })

    })
})
