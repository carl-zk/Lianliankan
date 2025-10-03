import { useCallback } from 'react'
import { Tile, GameState, MatchInfo, GameMode } from '../types/game'
import { findPath } from '../game/pathfinding'
import { useSimpleAudio } from './useSimpleAudio'

interface UseAutoConnectProps {
    isAutoConnecting: boolean
    setIsAutoConnecting: (value: boolean) => void
    gameWon: boolean
    setTiles: React.Dispatch<React.SetStateAction<Tile[]>>
    setSelected: (tile: Tile | null) => void
    setPath: (path: Array<{ x: number; y: number }> | null) => void
    setHintTiles: (tiles: number[]) => void
    setScore: React.Dispatch<React.SetStateAction<number>>
    setGameState: React.Dispatch<React.SetStateAction<GameState>>
    rows: number
    cols: number
    tilesRef: React.MutableRefObject<Tile[]>
    isAutoConnectingRef: React.MutableRefObject<boolean>
    isProcessingConnectionRef: React.MutableRefObject<boolean>
    recentlyMatchedPairsRef: React.MutableRefObject<Set<string>>
    pathTimeoutRef: React.MutableRefObject<NodeJS.Timeout | null>
    checkForConnectablePairs: (boardTiles: Tile[]) => Promise<boolean>
    handleShuffle: (isAutoShuffle?: boolean) => Promise<void>
    modeInstance: GameMode | null
}

export function useAutoConnect({
    isAutoConnecting,
    setIsAutoConnecting,
    gameWon,
    setTiles,
    setSelected,
    setPath,
    setHintTiles,
    setScore,
    setGameState,
    rows,
    cols,
    tilesRef,
    isAutoConnectingRef,
    isProcessingConnectionRef,
    recentlyMatchedPairsRef,
    pathTimeoutRef,
    checkForConnectablePairs,
    handleShuffle,
    modeInstance
}: UseAutoConnectProps) {
    const audio = useSimpleAudio()

    // Helper function to find connectable pairs
    const findConnectablePair = useCallback(async (boardTiles: Tile[]): Promise<{ tileA: Tile; tileB: Tile } | null> => {
        const unmatched = boardTiles.filter(t => !t.matched && !t.isEmpty)

        // Create a function to generate a unique pair key
        const getPairKey = (tileA: Tile, tileB: Tile) => {
            const ids = [tileA.id, tileB.id].sort()
            return `${ids[0]}-${ids[1]}`
        }

        // Process in chunks to avoid blocking the UI
        const chunkSize = 10
        for (let i = 0; i < unmatched.length; i += chunkSize) {
            const chunk = unmatched.slice(i, Math.min(i + chunkSize, unmatched.length))

            for (const tileA of chunk) {
                for (let j = i + chunk.indexOf(tileA) + 1; j < unmatched.length; j++) {
                    const tileB = unmatched[j]
                    if (tileA.emoji === tileB.emoji) {
                        const pairKey = getPairKey(tileA, tileB)

                        // Skip if this pair was recently matched
                        if (recentlyMatchedPairsRef.current.has(pairKey)) {
                            continue
                        }

                        const pathResult = findPath(tileA, tileB, boardTiles, rows, cols)
                        if (pathResult) {
                            return { tileA, tileB }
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
    }, [rows, cols, recentlyMatchedPairsRef])

    const handleAutoConnect = useCallback(async () => {
        if (gameWon) return

        if (isAutoConnecting) {
            // Stop auto-connect
            isAutoConnectingRef.current = false
            setIsAutoConnecting(false)

            // Clear any pending operations
            setPath(null)
            setSelected(null)
            setHintTiles([])
            isProcessingConnectionRef.current = false

            // Clear path timeout
            if (pathTimeoutRef.current) {
                clearTimeout(pathTimeoutRef.current)
                pathTimeoutRef.current = null
            }

            return
        }

        // Start auto-connect
        setIsAutoConnecting(true)
        setSelected(null)
        setHintTiles([])

        // Manually set the ref to true since setState is async
        isAutoConnectingRef.current = true


        const autoConnectLoop = async () => {
            while (isAutoConnectingRef.current && !gameWon) {
                if (isProcessingConnectionRef.current) {
                    await new Promise(resolve => setTimeout(resolve, 100))
                    continue
                }

                const currentTiles = tilesRef.current
                const pair = await findConnectablePair(currentTiles)

                if (!pair || !isAutoConnectingRef.current) {
                    // No more pairs found - check if we should auto-shuffle
                    const currentTiles = tilesRef.current
                    const unmatchedTiles = currentTiles.filter(t => !t.matched && !t.isEmpty)

                    // Only auto-shuffle if there are still tiles to match
                    if (unmatchedTiles.length > 0 && isAutoConnectingRef.current) {
                        // Auto-shuffle when no pairs found
                        await handleShuffle(true) // Pass true to indicate this is an auto-shuffle
                        // Wait for state to update after shuffle
                        await new Promise(resolve => setTimeout(resolve, 200))

                        // Clear recently matched pairs to allow fresh detection
                        recentlyMatchedPairsRef.current.clear()
                        // Reset processing flag
                        isProcessingConnectionRef.current = false
                        // Continue the loop after shuffle - don't break
                        continue
                    }
                    break
                }

                const { tileA, tileB } = pair
                const pathResult = findPath(tileA, tileB, currentTiles, rows, cols)

                if (pathResult && isAutoConnectingRef.current) {
                    isProcessingConnectionRef.current = true
                    setPath(pathResult)

                    // Add this pair to recently matched to avoid immediate re-selection
                    const pairKey = [tileA.id, tileB.id].sort().join('-')
                    recentlyMatchedPairsRef.current.add(pairKey)

                    // Remove from recently matched after some time
                    setTimeout(() => {
                        recentlyMatchedPairsRef.current.delete(pairKey)
                    }, 2000)

                    // Wait for path animation, then match tiles
                    await new Promise(resolve => {
                        setTimeout(() => {
                            if (isAutoConnectingRef.current) {
                                // Call mode-specific onMatch if available
                                if (modeInstance?.onMatch) {
                                    const matchInfo: MatchInfo = {
                                        selectedTile: tileA,
                                        matchedTile: tileB
                                    }

                                    setGameState(prevGameState => {
                                        // First mark the tiles as matched
                                        const tilesWithMatched = tilesRef.current.map((t: Tile) => {
                                            if ((t.id === tileA.id || t.id === tileB.id) && !t.matched) {
                                                return { ...t, matched: true }
                                            }
                                            return t
                                        })

                                        // Create updated game state with matched tiles
                                        const gameStateWithMatched = {
                                            ...prevGameState,
                                            board: tilesWithMatched
                                        }

                                        // Call mode-specific onMatch
                                        const updatedGameState = modeInstance!.onMatch!(gameStateWithMatched, matchInfo)

                                        // Apply the updated game state if it includes board changes
                                        if (updatedGameState.board) {
                                            setTiles(updatedGameState.board)
                                        }
                                        if (updatedGameState.score !== undefined) {
                                            setScore(updatedGameState.score)
                                        }

                                        return updatedGameState
                                    })
                                } else {
                                    // Default behavior when no mode-specific onMatch
                                    setTiles(prevTiles => {
                                        const emptyBefore = prevTiles.filter(t => t.isEmpty).length
                                        const newTiles = prevTiles.map(t => {
                                            if ((t.id === tileA.id || t.id === tileB.id) && !t.matched) {
                                                return { ...t, matched: true }
                                            }
                                            return t
                                        })
                                        // Validate empty space preservation
                                        const emptyAfter = newTiles.filter(t => t.isEmpty).length
                                        if (emptyAfter !== emptyBefore) {
                                            console.error('Empty spaces changed during tile matching - this should not happen!')
                                        }
                                        return newTiles
                                    })
                                    setScore(prev => prev + 10)
                                    setGameState(prev => ({
                                        ...prev,
                                        score: prev.score + 10,
                                        successfulMatches: prev.successfulMatches + 1
                                    }))
                                }

                                audio.play('match')

                                // Clear path after tiles disappear
                                setTimeout(() => {
                                    setPath(null)
                                    isProcessingConnectionRef.current = false
                                    resolve(undefined)
                                }, 500)
                            } else {
                                resolve(undefined)
                            }
                        }, 1000) // Wait for path animation
                    })

                    // Wait a bit before next connection
                    if (isAutoConnectingRef.current) {
                        await new Promise(resolve => setTimeout(resolve, 800))
                    }
                } else {
                    break
                }
            }

            // Auto-connect finished
            if (isAutoConnectingRef.current) {
                isAutoConnectingRef.current = false
                setIsAutoConnecting(false)
            }
        }

        autoConnectLoop()
    }, [
        isAutoConnecting,
        gameWon,
        setIsAutoConnecting,
        setSelected,
        setHintTiles,
        setPath,
        setTiles,
        setScore,
        setGameState,
        findConnectablePair,
        checkForConnectablePairs,
        handleShuffle,
        rows,
        cols,
        audio,
        tilesRef,
        isAutoConnectingRef,
        isProcessingConnectionRef,
        recentlyMatchedPairsRef,
        pathTimeoutRef
    ])

    return { handleAutoConnect }
}