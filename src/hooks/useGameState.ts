import { useState, useEffect, useRef, useCallback } from 'react'
import { Tile, GameSettings, GameState } from '../types/game'
import { createBoard, shuffleBoard } from '../game/board'
import { useTimer } from './useTimer'
import { createGameMode, isValidMode } from '../modes'

interface UseGameStateProps {
    settings: GameSettings
}

export function useGameState({ settings }: UseGameStateProps) {
    const { boardSize: { rows, cols }, difficulty, timeLimit, mode } = settings

    // Initialize mode instance
    const modeInstance = isValidMode(mode) ? createGameMode(mode) : null

    // Core game state
    const [tiles, setTiles] = useState<Tile[]>(() => {
        // Use mode-specific board creation if available
        if (modeInstance?.createBoard) {
            return modeInstance.createBoard(rows, cols)
        }
        return createBoard(rows, cols, difficulty as any)
    })
    const [selected, setSelected] = useState<Tile | null>(null)
    const [path, setPath] = useState<Array<{ x: number; y: number }> | null>(null)
    const [hintTiles, setHintTiles] = useState<number[]>([])
    const [score, setScore] = useState(0)
    const [gameWon, setGameWon] = useState(false)
    const [isAutoConnecting, setIsAutoConnecting] = useState(false)
    const [gameState, setGameState] = useState<GameState>({
        score: 0,
        timeLeft: timeLimit,
        hintsUsed: 0,
        shufflesUsed: 0,
        totalClicks: 0,
        successfulMatches: 0,
        rotationsTriggered: 0,
        consecutiveMatches: 0,
        rows,
        cols,
        board: tiles
    })

    // Timer hook
    const { timeLeft, isRunning, start: startTimer, pause: pauseTimer, reset: resetTimer } = useTimer(timeLimit, () => {
        // Handle time up logic here if needed
    })

    // Refs for stable references
    const tilesRef = useRef(tiles)
    const selectedRef = useRef(selected)
    const pathTimeoutRef = useRef<NodeJS.Timeout | null>(null)
    const isAutoConnectingRef = useRef(isAutoConnecting)
    const recentlyMatchedPairsRef = useRef<Set<string>>(new Set())
    const isProcessingConnectionRef = useRef(false)

    // Update refs when state changes
    useEffect(() => {
        tilesRef.current = tiles
    }, [tiles])

    useEffect(() => {
        selectedRef.current = selected
    }, [selected])

    useEffect(() => {
        isAutoConnectingRef.current = isAutoConnecting
    }, [isAutoConnecting])

    // Note: Removed automatic board sync to prevent overwriting rotated boards
    // The board will be updated manually when needed

    // Start timer when game begins
    useEffect(() => {
        if (!isRunning && !gameWon && tiles.length > 0) {
            startTimer()
        }
    }, [tiles, isRunning, gameWon, startTimer])

    // Check for win condition and pause timer
    useEffect(() => {
        const unmatchedTiles = tiles.filter(t => !t.matched && !t.isEmpty)
        if (unmatchedTiles.length === 0 && tiles.length > 0) {
            setGameWon(true)
            // Pause timer when game is won
            pauseTimer()
        }
    }, [tiles, gameWon, pauseTimer])

    // Shuffle function
    const handleShuffle = useCallback(async (isAutoShuffle = false) => {
        // Remember if auto-connect was running before shuffle
        const wasAutoConnecting = isAutoConnecting

        // IMPORTANT: Stop auto-connect when user shuffles to prevent race conditions
        // But don't stop auto-connect for auto-shuffles
        if (!isAutoShuffle) {
            setIsAutoConnecting(false)
        }

        // Wait a brief moment for auto-connect to stop processing
        await new Promise(resolve => setTimeout(resolve, 50))

        const shuffledTiles = shuffleBoard(tilesRef.current, rows, cols)
        setTiles(shuffledTiles)

        setSelected(null)
        setPath(null)
        setHintTiles([])
        setGameState(prev => ({ ...prev, shufflesUsed: prev.shufflesUsed + 1 }))

        // Clear any pending timeouts
        if (pathTimeoutRef.current) {
            clearTimeout(pathTimeoutRef.current)
            pathTimeoutRef.current = null
        }

        // Reset processing flags
        isProcessingConnectionRef.current = false
        recentlyMatchedPairsRef.current.clear()

        // Auto-restart auto-connect if it was running before shuffle
        if (wasAutoConnecting && !gameWon) {
            // Wait a moment for the board state to settle after shuffle
            setTimeout(() => {
                setIsAutoConnecting(true)
            }, 100)
        }
    }, [rows, cols, isAutoConnecting, gameWon])

    // Next level function
    const handleNextLevel = useCallback(() => {
        // Reset game state for next level
        const newTiles = modeInstance?.createBoard ? modeInstance.createBoard(rows, cols) : createBoard(rows, cols, difficulty as any)
        setTiles(newTiles)
        setSelected(null)
        setPath(null)
        setHintTiles([])
        setScore(0)
        setGameWon(false)
        setIsAutoConnecting(false)
        resetTimer(timeLimit)
        setGameState({
            score: 0,
            timeLeft: timeLimit,
            hintsUsed: 0,
            shufflesUsed: 0,
            totalClicks: 0,
            successfulMatches: 0,
            rotationsTriggered: 0,
            consecutiveMatches: 0,
            rows,
            cols
        })

        // Clear refs
        if (pathTimeoutRef.current) {
            clearTimeout(pathTimeoutRef.current)
            pathTimeoutRef.current = null
        }
        isProcessingConnectionRef.current = false
        recentlyMatchedPairsRef.current.clear()
    }, [rows, cols, difficulty, timeLimit, resetTimer, modeInstance])

    return {
        // State
        tiles,
        selected,
        path,
        timeLeft,
        hintTiles,
        score,
        gameWon,
        isAutoConnecting,
        gameState,

        // Setters
        setTiles,
        setSelected,
        setPath,
        setHintTiles,
        setScore,
        setGameState,
        setIsAutoConnecting,

        // Refs
        tilesRef,
        selectedRef,
        pathTimeoutRef,
        isAutoConnectingRef,
        recentlyMatchedPairsRef,
        isProcessingConnectionRef,

        // Functions
        handleShuffle,
        handleNextLevel,

        // Timer controls
        startTimer,
        pauseTimer,
        isRunning,

        // Game config
        rows,
        cols,
        timeLimit,
        modeInstance
    }
}