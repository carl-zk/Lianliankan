import { useCallback } from 'react'
import { Tile, GameState, MatchInfo } from '../types/game'
import { findPath } from '../game/pathfinding'
import { useSimpleAudio } from './useSimpleAudio'

interface UseTileClickProps {
    tiles: Tile[]
    selected: Tile | null
    setSelected: (tile: Tile | null) => void
    setPath: (path: Array<{ x: number; y: number }> | null) => void
    setTiles: React.Dispatch<React.SetStateAction<Tile[]>>
    setScore: React.Dispatch<React.SetStateAction<number>>
    setGameState: React.Dispatch<React.SetStateAction<GameState>>
    setHintTiles: (tiles: number[]) => void
    rows: number
    cols: number
    modeInstance: any
    tilesRef: React.MutableRefObject<Tile[]>
    selectedRef: React.MutableRefObject<Tile | null>
    pathTimeoutRef: React.MutableRefObject<NodeJS.Timeout | null>
    checkForConnectablePairs: (tiles: Tile[]) => Promise<boolean>
    handleShuffle: (isAutoShuffle?: boolean) => Promise<void>
}

export function useTileClick({
    tiles: _tiles,
    selected: _selected,
    setSelected,
    setPath,
    setTiles,
    setScore,
    setGameState,
    setHintTiles,
    rows,
    cols,
    modeInstance,
    tilesRef,
    selectedRef,
    pathTimeoutRef,
    checkForConnectablePairs,
    handleShuffle
}: UseTileClickProps) {
    const audio = useSimpleAudio()

    const handleClick = useCallback((tile: Tile) => {
        if (!tile || tile.matched || tile.isEmpty) return
        const tileId = tile.id

        setGameState(prev => ({ ...prev, totalClicks: prev.totalClicks + 1 }))

        const currentSelected = selectedRef.current
        const currentTiles = tilesRef.current

        if (currentSelected === null) {
            setSelected(tile)
            setHintTiles([])
            audio.play('click')
        } else if (currentSelected.id === tileId) {
            setSelected(null)
            audio.play('click')
        } else {
            if (currentSelected && currentSelected.emoji === tile.emoji) {
                const pathResult = findPath(currentSelected, tile, currentTiles, rows, cols)
                if (pathResult) {
                    setPath(pathResult)

                    // Capture the IDs at the time of the match to avoid stale closures
                    const selectedTileId = currentSelected.id
                    const matchedTileId = tileId

                    // Delay tile matching until path animation completes (1000ms to match path animation)
                    const matchTimeout = setTimeout(() => {
                        // Call mode-specific onMatch if available
                        if (modeInstance?.onMatch) {
                            console.log('Calling modeInstance.onMatch for:', modeInstance.constructor.name)
                            const matchInfo: MatchInfo = {
                                selectedTile: currentSelected,
                                matchedTile: tile
                            }

                            setGameState(prevGameState => {
                                // First mark the tiles as matched
                                const tilesWithMatched = currentTiles.map(t => {
                                    if ((t.id === selectedTileId || t.id === matchedTileId) && !t.matched) {
                                        return { ...t, matched: true }
                                    }
                                    return t
                                })

                                // Create updated game state with matched tiles
                                const gameStateWithMatched = {
                                    ...prevGameState,
                                    board: tilesWithMatched
                                }

                                console.log('Game state before onMatch:', {
                                    boardLength: gameStateWithMatched.board?.length,
                                    rows: gameStateWithMatched.rows,
                                    cols: gameStateWithMatched.cols
                                })

                                // Call mode-specific onMatch
                                const updatedGameState = modeInstance.onMatch(gameStateWithMatched, matchInfo)

                                console.log('Game state after onMatch:', {
                                    boardLength: updatedGameState.board?.length,
                                    rotationsTriggered: updatedGameState.rotationsTriggered
                                })

                                // Apply the updated game state if it includes board changes
                                if (updatedGameState.board) {
                                    console.log('Setting tiles from updated board:', updatedGameState.board.length)
                                    console.log('Board before update:', currentTiles.length)
                                    setTiles(updatedGameState.board)
                                    console.log('setTiles called with new board')
                                }
                                if (updatedGameState.score !== undefined) {
                                    setScore(updatedGameState.score)
                                }

                                return updatedGameState
                            })
                        } else {
                            // Default behavior when no mode-specific onMatch
                            setTiles(currentTiles => {
                                return currentTiles.map(t => {
                                    if ((t.id === selectedTileId || t.id === matchedTileId) && !t.matched) {
                                        return { ...t, matched: true }
                                    }
                                    return t
                                })
                            })
                            setScore(prev => prev + 10)
                            setGameState(prevGameState => ({
                                ...prevGameState,
                                score: prevGameState.score + 10,
                                successfulMatches: prevGameState.successfulMatches + 1,
                                consecutiveMatches: prevGameState.consecutiveMatches + 1
                            }))
                        }

                        audio.play('match')

                        // Clear path after tiles start disappearing
                        setTimeout(() => {
                            setPath(null)
                        }, 500)

                        // Check for connectable pairs after match and auto-reshuffle if none exist
                        setTimeout(async () => {
                            const currentTiles = tilesRef.current
                            const unmatchedTiles = currentTiles.filter(t => !t.matched && !t.isEmpty)

                            // Only check for connectable pairs if there are still tiles to match
                            if (unmatchedTiles.length > 0) {
                                const hasConnectablePairs = await checkForConnectablePairs(currentTiles)

                                if (!hasConnectablePairs) {
                                    await handleShuffle()
                                }
                            }
                        }, 1800) // Delay to allow path animation and tile matching to complete
                    }, 1000) // Wait for path animation to complete

                    // Store timeout reference for potential cleanup
                    if (pathTimeoutRef.current) {
                        clearTimeout(pathTimeoutRef.current)
                    }
                    pathTimeoutRef.current = matchTimeout

                    setSelected(null)
                    setHintTiles([])
                } else {
                    // No valid path found - check if any connectable pairs exist
                    setTimeout(async () => {
                        const hasConnectablePairs = await checkForConnectablePairs(tilesRef.current)
                        if (!hasConnectablePairs) {
                            await handleShuffle()
                        }
                    }, 100) // Small delay to allow UI feedback

                    setSelected(null)
                    setGameState(prev => ({ ...prev, consecutiveMatches: 0 }))
                    audio.play('click')
                }
            } else {
                setSelected(tile)
                setGameState(prev => ({ ...prev, consecutiveMatches: 0 }))
                audio.play('click')
            }
        }
    }, [
        rows,
        cols,
        modeInstance,
        audio,
        setSelected,
        setPath,
        setTiles,
        setScore,
        setGameState,
        setHintTiles,
        tilesRef,
        selectedRef,
        pathTimeoutRef,
        checkForConnectablePairs,
        handleShuffle
    ])

    return { handleClick }
}