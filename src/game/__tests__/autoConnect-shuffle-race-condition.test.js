import { describe, it, expect, vi } from 'vitest'
import { shuffleBoard } from '../board'

describe('Auto-Connect Shuffle Race Condition Prevention', () => {
    describe('Shuffling During Auto-Connect Simulation', () => {
        it('maintains pairing when shuffled during partial match process', () => {
            // Simulate a board where auto-connect was interrupted mid-match
            const partiallyMatchedBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false }, // Being matched
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false },
                { id: 4, x: 1, y: 1, emoji: '🐨', matched: false, isEmpty: false },
                { id: 5, x: 2, y: 1, emoji: '🐨', matched: false, isEmpty: false }
            ]

            const shuffledBoard = shuffleBoard(partiallyMatchedBoard, 2, 3)

            // Verify pairing integrity
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            // All emoji counts should be even (no orphaned tiles)
            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0)
            })
        })

        it('handles interruption at different stages of auto-connect', () => {
            // Stage 1: Just found pair, about to match
            const stage1Board = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false }
            ]

            // Stage 2: One tile matched, other still processing
            const stage2Board = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: true, isEmpty: false },  // Matched
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false },  // Still processing
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false }
            ]

            // Stage 3: Path found, waiting to complete match
            const stage3Board = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false }
            ]

                // Test each stage
                ;[stage1Board, stage2Board, stage3Board].forEach((board, index) => {
                    const shuffledBoard = shuffleBoard(board, 2, 2)

                    // Verify pairing integrity at each stage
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

        it('handles rapid shuffle clicks during auto-connect', () => {
            const originalBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false },
                { id: 4, x: 1, y: 1, emoji: '🐨', matched: false, isEmpty: false },
                { id: 5, x: 2, y: 1, emoji: '🐨', matched: false, isEmpty: false }
            ]

            // Simulate multiple rapid shuffles
            let currentBoard = originalBoard
            for (let i = 0; i < 5; i++) {
                currentBoard = shuffleBoard(currentBoard, 2, 3)

                // Verify pairing integrity after each shuffle
                const activeTiles = currentBoard.filter(t => !t.matched && !t.isEmpty)
                const emojiCounts = {}

                activeTiles.forEach(tile => {
                    if (tile.emoji) {
                        emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                    }
                })

                Object.values(emojiCounts).forEach(count => {
                    expect(count % 2).toBe(0)
                })
            }
        })

        it('maintains pairing with edge cases', () => {
            // Board with some already matched pairs
            const mixedBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: true, isEmpty: false },   // Already matched
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: true, isEmpty: false },  // Already matched
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false },
                { id: 4, x: 1, y: 1, emoji: '🐨', matched: false, isEmpty: false },
                { id: 5, x: 2, y: 1, emoji: '🐨', matched: false, isEmpty: false },
                { id: 6, x: 0, y: 2, emoji: null, matched: true, isEmpty: true },    // Empty space
                { id: 7, x: 1, y: 2, emoji: null, matched: true, isEmpty: true }     // Empty space
            ]

            const shuffledBoard = shuffleBoard(mixedBoard, 3, 3)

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

            // Empty spaces should be preserved
            const emptyTiles = shuffledBoard.filter(t => t.isEmpty)
            expect(emptyTiles.length).toBe(2)
        })

        it('prevents orphaned tiles creation', () => {
            // Most challenging case: odd number of emojis
            const oddEmojiBoard = [
                { id: 0, x: 0, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 1, x: 1, y: 0, emoji: '🐶', matched: false, isEmpty: false },
                { id: 2, x: 2, y: 0, emoji: '🐱', matched: false, isEmpty: false },
                { id: 3, x: 0, y: 1, emoji: '🐱', matched: false, isEmpty: false },
                { id: 4, x: 1, y: 1, emoji: '🐨', matched: false, isEmpty: false }  // Only one 🐨
            ]

            const shuffledBoard = shuffleBoard(oddEmojiBoard, 2, 3)

            // Check that orphaned tile is marked as matched
            const activeTiles = shuffledBoard.filter(t => !t.matched && !t.isEmpty)
            const emojiCounts = {}

            activeTiles.forEach(tile => {
                if (tile.emoji) {
                    emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
                }
            })

            Object.values(emojiCounts).forEach(count => {
                expect(count % 2).toBe(0) // No odd counts should remain
            })

            // At least one tile should be marked as matched
            const matchedTiles = shuffledBoard.filter(t => t.matched)
            expect(matchedTiles.length).toBeGreaterThan(0)
        })
    })
})
