import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { act } from 'react'
import { useGameState } from '../useGameState'
import * as boardModule from '../../game/board'

// Mock the board module
vi.mock('../../game/board', () => ({
    createBoard: vi.fn((rows, cols, difficulty) => {
        if (difficulty === 'test') {
            // Return a minimal test board
            return Array.from({ length: rows * cols }, (_, i) => ({
                id: i,
                x: i % cols,
                y: Math.floor(i / cols),
                emoji: `emoji${Math.floor(i / 2)}`, // Create pairs
                matched: false,
                isEmpty: false
            })).slice(0, rows * cols - (rows * cols % 2)) // Ensure even number
        }
        return []
    }),
    shuffleBoard: vi.fn((board) => {
        // Simple shuffle that just swaps a few emojis
        const shuffled = [...board]
        if (shuffled.length > 1) {
            [shuffled[0].emoji, shuffled[1].emoji] = [shuffled[1].emoji, shuffled[0].emoji]
        }
        return shuffled
    })
}))

// Mock timer hook
vi.mock('../useTimer', () => ({
    useTimer: vi.fn(() => ({
        timeLeft: 300,
        isRunning: false,
        start: vi.fn(),
        pause: vi.fn(),
        reset: vi.fn()
    }))
}))

// Mock modes
vi.mock('../../modes', () => ({
    createGameMode: vi.fn(() => ({
        getConfig: () => ({ boardSize: { rows: 4, cols: 4 } })
    })),
    isValidMode: vi.fn(() => true)
}))

describe('useGameState', () => {
    const defaultSettings = {
        boardSize: { rows: 4, cols: 4 },
        difficulty: 'test',
        timeLimit: 300,
        mode: 'classic'
    }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('Initial State', () => {
        it('initializes with correct default values', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            expect(result.current.tiles).toHaveLength(16) // 4x4 grid
            expect(result.current.selected).toBeNull()
            expect(result.current.score).toBe(0)
            expect(result.current.gameWon).toBe(false)
            expect(result.current.isAutoConnecting).toBe(false)
            expect(result.current.timeLeft).toBe(300)
            expect(result.current.hintTiles).toEqual([])
        })

        it('marks tiles as matched when win condition is met', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            // Mark all tiles as matched
            act(() => {
                result.current.setTiles(prev =>
                    prev.map(tile => ({ ...tile, matched: true }))
                )
            })

            expect(result.current.gameWon).toBe(true)
        })

        it('initializes game state correctly', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            expect(result.current.gameState).toEqual({
                score: 0,
                timeLeft: 300,
                hintsUsed: 0,
                shufflesUsed: 0,
                totalClicks: 0,
                successfulMatches: 0,
                rotationsTriggered: 0,
                consecutiveMatches: 0,
                rows: 4,
                cols: 4
            })
        })
    })

    describe('State Updates', () => {
        it('updates score correctly', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            act(() => {
                result.current.setScore(100)
            })

            expect(result.current.score).toBe(100)
        })

        it('updates selected tile correctly', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))
            const testTile = result.current.tiles[0]

            act(() => {
                result.current.setSelected(testTile)
            })

            expect(result.current.selected).toEqual(testTile)
        })

        it('clears selected tile when set to null', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))
            const testTile = result.current.tiles[0]

            act(() => {
                result.current.setSelected(testTile)
                result.current.setSelected(null)
            })

            expect(result.current.selected).toBeNull()
        })

        it('updates hint tiles correctly', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            act(() => {
                result.current.setHintTiles([0, 1])
            })

            expect(result.current.hintTiles).toEqual([0, 1])
        })
    })

    describe('Shuffle Functionality', () => {
        it('shuffles board correctly', async () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))
            const originalTiles = result.current.tiles

            await act(() => {
                return result.current.handleShuffle()
            })

            expect(boardModule.shuffleBoard).toHaveBeenCalledWith(
                originalTiles,
                4,
                4
            )
            expect(result.current.gameState.shufflesUsed).toBe(1)
        })

        it('clears selection and hints after shuffle', async () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            // Set some state
            act(() => {
                result.current.setSelected(result.current.tiles[0])
                result.current.setHintTiles([0, 1])
                result.current.setPath([{ x: 1, y: 1 }])
            })

            await act(() => {
                return result.current.handleShuffle()
            })

            expect(result.current.selected).toBeNull()
            expect(result.current.hintTiles).toEqual([])
            expect(result.current.path).toBeNull()
        })

        it('increments shuffle count in game state', async () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            await act(() => {
                return result.current.handleShuffle()
            })

            expect(result.current.gameState.shufflesUsed).toBe(1)

            await act(() => {
                return result.current.handleShuffle()
            })

            expect(result.current.gameState.shufflesUsed).toBe(2)
        })
    })

    describe('Next Level Functionality', () => {
        it('resets all state for next level', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            // Set various state
            act(() => {
                result.current.setScore(500)
                result.current.setSelected(result.current.tiles[0])
                result.current.setHintTiles([0, 1])
                // Set game won by marking all tiles as matched
                result.current.setTiles(prev =>
                    prev.map(tile => ({ ...tile, matched: true }))
                )
            })

            act(() => {
                result.current.handleNextLevel()
            })

            expect(result.current.score).toBe(0)
            expect(result.current.selected).toBeNull()
            expect(result.current.hintTiles).toEqual([])
            expect(result.current.gameWon).toBe(false)
            expect(boardModule.createBoard).toHaveBeenCalledWith(4, 4, 'test')
        })

        it('resets game state counters', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            // Set counters
            act(() => {
                result.current.setGameState(prev => ({
                    ...prev,
                    hintsUsed: 5,
                    shufflesUsed: 3,
                    totalClicks: 20
                }))
            })

            act(() => {
                result.current.handleNextLevel()
            })

            expect(result.current.gameState).toEqual({
                score: 0,
                timeLeft: 300,
                hintsUsed: 0,
                shufflesUsed: 0,
                totalClicks: 0,
                successfulMatches: 0,
                rotationsTriggered: 0,
                consecutiveMatches: 0,
                rows: 4,
                cols: 4
            })
        })
    })

    describe('Referential Stability', () => {
        it('provides stable references', () => {
            const { result, rerender } = renderHook(() => useGameState({ settings: defaultSettings }))

            const refs1 = {
                tilesRef: result.current.tilesRef,
                selectedRef: result.current.selectedRef,
                pathTimeoutRef: result.current.pathTimeoutRef,
                isAutoConnectingRef: result.current.isAutoConnectingRef,
                recentlyMatchedPairsRef: result.current.recentlyMatchedPairsRef,
                isProcessingConnectionRef: result.current.isProcessingConnectionRef
            }

            rerender()

            const refs2 = {
                tilesRef: result.current.tilesRef,
                selectedRef: result.current.selectedRef,
                pathTimeoutRef: result.current.pathTimeoutRef,
                isAutoConnectingRef: result.current.isAutoConnectingRef,
                recentlyMatchedPairsRef: result.current.recentlyMatchedPairsRef,
                isProcessingConnectionRef: result.current.isProcessingConnectionRef
            }

            expect(refs1.tilesRef).toBe(refs2.tilesRef)
            expect(refs1.selectedRef).toBe(refs2.selectedRef)
            expect(refs1.pathTimeoutRef).toBe(refs2.pathTimeoutRef)
            expect(refs1.isAutoConnectingRef).toBe(refs2.isAutoConnectingRef)
            expect(refs1.recentlyMatchedPairsRef).toBe(refs2.recentlyMatchedPairsRef)
            expect(refs1.isProcessingConnectionRef).toBe(refs2.isProcessingConnectionRef)
        })
    })

    describe('Edge Cases', () => {
        it('handles win condition with empty boards', () => {
            const { result } = renderHook(() => useGameState({ settings: defaultSettings }))

            act(() => {
                result.current.setTiles([])
            })

            expect(result.current.gameWon).toBe(false) // Empty board shouldn't trigger win
        })

        it('handles invalid settings gracefully', () => {
            const invalidSettings = {
                boardSize: { rows: 4, cols: 4 },
                difficulty: 'Easy',
                timeLimit: 300,
                mode: 'classic'
            }
            expect(() => {
                renderHook(() => useGameState({ settings: invalidSettings }))
            }).not.toThrow()
        })
    })
})
