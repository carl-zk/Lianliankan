import { describe, it, expect } from 'vitest'
import { createBoard, shuffleBoard } from '../board'

describe('Board Creation', () => {
    describe('Easy Mode (emptySpaceRatio: 0)', () => {
        it('creates fully populated board', () => {
            const board = createBoard(4, 4, 'Easy')
            const totalTiles = board.length
            const emptyTiles = board.filter(t => t.isEmpty).length
            const activeTiles = board.filter(t => !t.matched && !t.isEmpty).length

            expect(totalTiles).toBe(16) // 4x4 grid
            expect(emptyTiles).toBe(0) // Should have no empty tiles
            expect(activeTiles).toBeGreaterThan(0) // Should have active tiles
            expect(activeTiles % 2).toBe(0) // Should have even number of tiles for pairing
        })

        it('creates valid tile structure', () => {
            const board = createBoard(4, 4, 'Easy')

            board.forEach((tile, index) => {
                expect(tile).toHaveProperty('id', index)
                expect(tile).toHaveProperty('x')
                expect(tile).toHaveProperty('y')
                expect(tile).toHaveProperty('matched', false)
                expect(tile).toHaveProperty('isEmpty', false)
                expect(tile).toHaveProperty('emoji')
                expect(tile.emoji).toBeTruthy()
            })
        })

        it('has equal number of each emoji (paired)', () => {
            const board = createBoard(4, 4, 'Easy')
            const activeTiles = board.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
            })

            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0) // Each emoji should appear even number of times
            })
        })
    })

    describe('Medium Mode (emptySpaceRatio: 0.2)', () => {
        it('creates board with some empty spaces', () => {
            const board = createBoard(6, 6, 'Medium')
            const totalTiles = board.length
            const emptyTiles = board.filter(t => t.isEmpty).length

            expect(totalTiles).toBe(36) // 6x6 grid
            expect(emptyTiles).toBeGreaterThan(0) // Should have some empty tiles
        })
    })

    describe('Hard Mode (emptySpaceRatio: 0.2)', () => {
        it('creates board with some empty spaces', () => {
            const board = createBoard(4, 4, 'Hard')
            const totalTiles = board.length
            const emptyTiles = board.filter(t => t.isEmpty).length
            const activeTiles = board.filter(t => !t.matched && !t.isEmpty).length

            expect(totalTiles).toBe(16)
            expect(emptyTiles).toBeGreaterThan(0) // Should have empty spaces
            expect(activeTiles % 2).toBe(0) // Active tiles should be even
        })
    })

    describe('Board Consistency', () => {
        it('creates same shaped board on multiple calls for Easy mode', () => {
            const board1 = createBoard(4, 4, 'Easy')
            const board2 = createBoard(4, 4, 'Easy')

            const empty1 = board1.filter(t => t.isEmpty).map(t => `(${t.x},${t.y})`)
            const empty2 = board2.filter(t => t.isEmpty).map(t => `(${t.x},${t.y})`)

            expect(empty1).toEqual(empty2) // Empty positions should be identical
        })

        it('generates different emoji arrangements each time', () => {
            const board1 = createBoard(4, 4, 'Easy')
            const board2 = createBoard(4, 4, 'Easy')

            const emojis1 = board1.filter(t => !t.isEmpty).map(t => `${t.x},${t.y}:${t.emoji}`)
            const emojis2 = board2.filter(t => !t.isEmpty).map(t => `${t.x},${t.y}:${t.emoji}`)

            // Boards should have same empty positions but different emoji arrangements
            expect(emojis1).not.toEqual(emojis2)
        })
    })
})

describe('Board Shuffling', () => {
    it('preserves board structure when shuffling', () => {
        const board = createBoard(4, 4, 'Easy')
        const shuffledBoard = shuffleBoard(board, 4, 4)

        // Check structure preservation
        expect(shuffledBoard.length).toBe(board.length)

        board.forEach((tile, index) => {
            expect(shuffledBoard[index].id).toBe(tile.id)
            expect(shuffledBoard[index].x).toBe(tile.x)
            expect(shuffledBoard[index].y).toBe(tile.y)
            expect(shuffledBoard[index].isEmpty).toBe(tile.isEmpty)
            expect(shuffledBoard[index].matched).toBe(tile.matched)
        })
    })

    it('only shuffles emoji positions, not empty spaces', () => {
        const board = createBoard(4, 4, 'Hard')
        const emptyPositions = board.filter(t => t.isEmpty).map(t => `(${t.x},${t.y})`)

        const shuffledBoard = shuffleBoard(board, 4, 4)
        const shuffledEmptyPositions = shuffledBoard.filter(t => t.isEmpty).map(t => `(${t.x},${t.y})`)

        expect(shuffledEmptyPositions.sort()).toEqual(emptyPositions.sort())
    })

    it('preserves matched tiles during shuffle', () => {
        const board = createBoard(4, 4, 'Easy')

        // Mark some tiles as matched
        const modifiedBoard = board.map(tile =>
            tile.id < 4 ? { ...tile, matched: true } : tile
        )

        const originalMatched = modifiedBoard.filter(t => t.matched)
        const shuffledBoard = shuffleBoard(modifiedBoard, 4, 4)

        originalMatched.forEach(tile => {
            const shuffledTile = shuffledBoard.find(t => t.id === tile.id)
            expect(shuffledTile.matched).toBe(true)
            expect(shuffledTile.isEmpty).toBe(tile.isEmpty)
        })
    })

    it('shuffles emoji distribution among active tiles', () => {
        const board = createBoard(4, 4, 'Easy')
        const originalEmojis = board.filter(t => !t.matched && !t.isEmpty).map(t => t.emoji)

        const shuffledBoard = shuffleBoard(board, 4, 4)
        const shuffledEmojis = shuffledBoard.filter(t => !t.matched && !t.isEmpty).map(t => t.emoji)

        // Should have same emojis but in different positions
        expect(shuffledEmojis.sort()).toEqual(originalEmojis.sort())
    })

    it('maintains emoji pairing integrity after shuffle', () => {
        const board = createBoard(4, 4, 'Easy')
        const shuffledBoard = shuffleBoard(board, 4, 4)

        const emojiCounts = {}
        shuffledBoard.filter(t => !t.matched && !t.isEmpty).forEach(tile => {
            emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
        })

        Object.values(emojiCounts).forEach(count => {
            expect(count % 2).toBe(0) // Each emoji should appear even number of times
        })
    })
})
