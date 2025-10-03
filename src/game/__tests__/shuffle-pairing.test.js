import { describe, it, expect } from 'vitest'
import { shuffleBoard } from '../board'

describe('Shuffle Pairing Integrity', () => {
    describe('Basic Pairing Preservation', () => {
        it('maintains even emoji counts after shuffle', () => {
            // Create a board with known pairs
            const testBoard = Array.from({ length: 6 }, (_, i) => ({
                id: i,
                x: i % 3,
                y: Math.floor(i / 3),
                emoji: Math.floor(i / 2) % 2 === 0 ? '🐶' : '🐱', // Two pairs: 🐶🐶🐱🐱🐶🐶
                matched: false,
                isEmpty: false
            }))

            const shuffledBoard = shuffleBoard(testBoard, 3, 2)

            // Count emojis after shuffle
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            // All emoji counts should be even
            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0)
            })
        })

        it('handles odd-numbered emojis by marking unmatched tiles', () => {
            // Create a board with one unpaired emoji
            const testBoard = Array.from({ length: 5 }, (_, i) => ({
                id: i,
                x: i % 3,
                y: Math.floor(i / 3),
                emoji: Math.floor(i / 2) % 2 === 0 ? '🐶' : '🐱', // One unpaired: 🐶🐶🐱🐱🐶
                matched: false,
                isEmpty: false
            }))

            const shuffledBoard = shuffleBoard(testBoard, 3, 2)

            // Count emojis after shuffle
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            // All emoji counts should be even (extra tiles should be marked as matched)
            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0)
            })

            // Verify that some tiles were marked as matched to fix pairing
            const matchedTiles = shuffledBoard.filter(t => t.matched)
            expect(matchedTiles.length).toBeGreaterThan(0)
        })

        it('preserves already matched tiles during shuffle', () => {
            // Create a board with some matched tiles
            const testBoard = Array.from({ length: 6 }, (_, i) => ({
                id: i,
                x: i % 3,
                y: Math.floor(i / 3),
                emoji: Math.floor(i / 2) % 2 === 0 ? '🐶' : '🐱',
                matched: i < 2, // First two tiles are matched
                isEmpty: false
            }))

            const shuffledBoard = shuffleBoard(testBoard, 3, 2)

            // Check that matched tiles remain matched
            const originalMatchedTiles = testBoard.filter(t => t.matched)
            originalMatchedTiles.forEach(originalTile => {
                const shuffledTile = shuffledBoard.find(t => t.id === originalTile.id)
                expect(shuffledTile.matched).toBe(true)
                expect(shuffledTile.isEmpty).toBe(false)
            })

            // Check pairing integrity of remaining active tiles
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0)
            })
        })
    })

    describe('Auto-Connect Interruption Scenarios', () => {
        it('handles partial match states', () => {
            // Simulate a board where auto-connect was interrupted mid-process
            const interruptedBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: true },  // Was being matched
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false }
            ]

            const shuffledBoard = shuffleBoard(interruptedBoard, 2, 2)

            // Verify pairing integrity
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0)
            })
        })

        it('handles empty spaces correctly', () => {
            // Board with empty spaces
            const boardWithEmptySpaces = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 2, x: 2, y: 0, emoji: null, matched: true, isEmpty: true },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false },
                { id: 4, x: 1, y: 1, emoji: '🐱', matched: false, isEmpty: false },
                { id: 5, x: 2, y: 1, emoji: null, matched: true, isEmpty: true }
            ]

            const shuffledBoard = shuffleBoard(boardWithEmptySpaces, 2, 3)

            // Empty spaces should be preserved
            const emptyTiles = shuffledBoard.filter(t => t.isEmpty)
            expect(emptyTiles.length).toBe(2)

            // Active tiles should maintain pairing
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0)
            })
        })
    })

    describe('Edge Cases', () => {
        it('handles empty boards gracefully', () => {
            const emptyBoard = []
            const shuffledBoard = shuffleBoard(emptyBoard, 0, 0)
            expect(shuffledBoard).toEqual([])
        })

        it('handles boards with only one active tile', () => {
            const singleTileBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false }
            ]

            const shuffledBoard = shuffleBoard(singleTileBoard, 1, 1)

            // Single tile should be marked as matched (since it can't have a pair)
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            expect(activeTiles.length).toBe(0)

            const unmatchedTile = shuffledBoard.find(t => t.id === 0)
            expect(unmatchedTile.matched).toBe(true)
        })

        it('handles boards with all matched tiles', () => {
            const allMatchedBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: true, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: true, isEmpty: false }
            ]

            const shuffledBoard = shuffleBoard(allMatchedBoard, 1, 2)

            // All tiles should remain matched
            shuffledBoard.forEach(tile => {
                expect(tile.matched).toBe(true)
            })
        })
    })
})
