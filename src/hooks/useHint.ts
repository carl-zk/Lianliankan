import { useCallback } from 'react'
import { Tile, GameState } from '../types/game'
import { findPath } from '../game/pathfinding'
import { useSimpleAudio } from './useSimpleAudio'

interface UseHintProps {
    tiles: Tile[]
    rows: number
    cols: number
    modeInstance: any
    setHintTiles: (tiles: number[]) => void
    setGameState: React.Dispatch<React.SetStateAction<GameState>>
}

export function useHint({
    tiles,
    rows,
    cols,
    modeInstance,
    setHintTiles,
    setGameState
}: UseHintProps) {
    const audio = useSimpleAudio()

    const handleHint = useCallback(async () => {
        // Immediate UI feedback - show that hint is processing
        setHintTiles([])

        const findHintPair = async (boardTiles: Tile[]): Promise<number[] | null> => {
            const unmatched = boardTiles.filter(t => !t.matched && !t.isEmpty)

            // Process in chunks to avoid blocking the UI
            const chunkSize = 10
            for (let i = 0; i < unmatched.length; i += chunkSize) {
                const chunk = unmatched.slice(i, Math.min(i + chunkSize, unmatched.length))

                for (const tileA of chunk) {
                    for (let j = i + chunk.indexOf(tileA) + 1; j < unmatched.length; j++) {
                        const tileB = unmatched[j]
                        if (tileA.emoji === tileB.emoji) {
                            const pathResult = findPath(tileA, tileB, boardTiles, rows, cols)
                            if (pathResult) {
                                return [tileA.id, tileB.id]
                            }
                        }
                    }
                }

                // Yield control back to the browser every chunk
                if (i + chunkSize < unmatched.length) {
                    await new Promise(resolve => setTimeout(resolve, 0))
                }
            }
            return null
        }

        try {
            const hintPair = await findHintPair(tiles)

            if (hintPair) {
                setHintTiles(hintPair)
                setGameState(prev => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }))

                // Call mode-specific onHint if available (for mode-specific side effects only)
                // The actual hint is already found above, this is just for game mode logic
                if (modeInstance?.onHint && typeof modeInstance.onHint === 'function') {
                    try {
                        // Don't use the return value since we already have our hint
                        modeInstance.onHint(tiles, rows, cols)
                    } catch (error) {
                        console.warn('Mode onHint error (non-critical):', error)
                        // Continue normally even if mode onHint fails
                    }
                }

                audio.play('hint')

                // Clear hint after 3 seconds
                setTimeout(() => {
                    setHintTiles([])
                }, 3000)
            } else {
                // No hints available - maybe trigger shuffle or show message
            }
        } catch (error) {
            console.error('Error finding hint:', error)
            setHintTiles([])
        }
    }, [tiles, rows, cols, modeInstance, setHintTiles, setGameState, audio])

    return { handleHint }
}