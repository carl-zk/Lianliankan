import { useEffect } from 'react'
import GameBoard from '../components/GameBoard'
import TimerBar from '../components/TimerBar'
import HintButton from '../components/HintButton'
import ShuffleButton from '../components/ShuffleButton'
import AutoConnectButton from '../components/AutoConnectButton'
import PathOverlay from '../components/PathOverlay'
import MusicControl from '../components/MusicControl'
import { useSimpleAudio } from '../hooks/useSimpleAudio'
import { useGameState } from '../hooks/useGameState'
import { useTileClick } from '../hooks/useTileClick'
import { useAutoConnect } from '../hooks/useAutoConnect'
import { useHint } from '../hooks/useHint'
import { checkForConnectablePairs } from '../utils/gameUtils'
import { GameSettings } from '../types/game'

interface GameProps {
    settings: GameSettings
    onExit: () => void
}

export default function Game({ settings, onExit }: GameProps) {
    const audio = useSimpleAudio()

    // Use custom hooks for state management
    const gameState = useGameState({ settings })

    const {
        tiles,
        selected,
        path,
        timeLeft,
        hintTiles,
        score,
        gameWon,
        isAutoConnecting,
        gameState: currentGameState,
        setTiles,
        setSelected,
        setPath,
        setHintTiles,
        setScore,
        setGameState,
        setIsAutoConnecting,
        tilesRef,
        selectedRef,
        pathTimeoutRef,
        isAutoConnectingRef,
        recentlyMatchedPairsRef,
        isProcessingConnectionRef,
        handleShuffle,
        handleNextLevel,
        rows,
        cols,
        timeLimit,
        modeInstance
    } = gameState

    // Create a wrapper for checkForConnectablePairs with current game dimensions
    const checkConnectablePairs = (boardTiles: typeof tiles) =>
        checkForConnectablePairs(boardTiles, rows, cols)

    // Use custom hooks for game functionality
    const { handleClick } = useTileClick({
        tiles,
        selected,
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
        checkForConnectablePairs: checkConnectablePairs,
        handleShuffle
    })

    const { handleAutoConnect } = useAutoConnect({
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
        checkForConnectablePairs: checkConnectablePairs,
        handleShuffle,
        modeInstance
    })

    const { handleHint } = useHint({
        tiles,
        rows,
        cols,
        modeInstance,
        setHintTiles,
        setGameState
    })

    // Get mode-specific CSS classes
    const modeClasses = modeInstance?.getCSSClasses ? modeInstance.getCSSClasses() : ''

    // Preload audio and start background music when game component mounts
    useEffect(() => {
        audio.preload()
        // Start background music with a slight delay to ensure user interaction context
        const bgmTimer = setTimeout(() => {
            audio.playBGM(true)
        }, 1000)

        return () => {
            clearTimeout(bgmTimer)
            audio.stopBGM()
        }
    }, []) // Remove audio dependency to prevent re-triggering

    // Play win sound when game is won
    useEffect(() => {
        if (gameWon) {
            audio.play('win')
        }
    }, [gameWon, audio])

    // Handle music control toggle
    const handleMusicToggle = () => {
        if (audio.isPlaying()) {
            audio.pauseBGM()
        } else {
            audio.playBGM(true)
        }
    }

    // Handle volume changes
    const handleBGMVolumeChange = (volume: number) => {
        audio.setBGMVolume(volume)
    }

    const handleSFXVolumeChange = (volume: number) => {
        audio.setVolume(volume)
    }

    const handleLoadCustomBGM = async (file: File) => {
        await audio.loadCustomBGM(file)
    }

    const handleTestAudio = () => {
        audio.testAudio()
    }

    const handleResetBGM = () => {
        audio.resetBGM()
    }

    if (gameWon) {
        return (
            <div className="victory-overlay">
                <div className="victory-modal">
                    <div className="victory-content">
                        <div className="victory-icon">🏆</div>
                        <h1 className="victory-title">Victory!</h1>

                        <div className="victory-celebration">
                            <span className="celebration-emoji">🎉</span>
                            <span className="celebration-emoji">✨</span>
                            <span className="celebration-emoji">🎊</span>
                        </div>

                        <p className="victory-message">Congratulations! You've completed the level!</p>

                        <div className="score-display">
                            <span className="score-label">Final Score</span>
                            <span className="score-value">{score}</span>
                        </div>

                        <div className="victory-stats">
                            <div className="stat-item">
                                <span className="stat-label">Time Cost</span>
                                <span className="stat-value">{Math.floor((timeLimit - timeLeft) / 60)}:{((timeLimit - timeLeft) % 60).toString().padStart(2, '0')}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Hints Used</span>
                                <span className="stat-value">{currentGameState.hintsUsed}</span>
                            </div>
                        </div>

                        <div className="victory-buttons">
                            <button className="victory-btn victory-btn-primary" onClick={handleNextLevel}>
                                <span>🎯</span>
                                Next Level
                            </button>
                            <button className="victory-btn victory-btn-secondary" onClick={onExit}>
                                <span>🏠</span>
                                Back to Menu
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className={`game-container ${modeClasses}`}>
            {/* Game Header */}
            <div className="game-header">
                {/* Left Side - Exit Button */}
                <div className="header-left">
                    <button onClick={onExit} className="exit-btn">
                        <span>🏠</span>
                        Exit
                    </button>
                </div>

                {/* Center - Score and Timer */}
                <div className="header-center">
                    <div className="score-container">
                        <span className="score-label">Score</span>
                        <span className="score-value">{score}</span>
                    </div>
                    <div className="timer-container">
                        <TimerBar timeLeft={timeLeft} timeLimit={timeLimit} />
                    </div>
                </div>

                {/* Right Side - Game Action Buttons */}
                <div className="header-right">
                    <div className="game-controls">
                        <AutoConnectButton onClick={handleAutoConnect} disabled={gameWon} isActive={isAutoConnecting} />
                        <ShuffleButton onClick={handleShuffle} />
                        <HintButton onClick={handleHint} />
                        <MusicControl
                            bgmVolume={audio.getBGMVolume()}
                            sfxVolume={audio.getVolume()}
                            isPlaying={audio.isPlaying()}
                            onTogglePlay={handleMusicToggle}
                            onBGMVolumeChange={handleBGMVolumeChange}
                            onSFXVolumeChange={handleSFXVolumeChange}
                            onLoadCustomBGM={handleLoadCustomBGM}
                            currentBGMSource={audio.getCurrentBGMSource()}
                            onTestAudio={handleTestAudio}
                            onResetBGM={handleResetBGM}
                        />
                    </div>
                </div>
            </div>

            {/* Game Board Area */}
            <div className="game-board-container">
                <GameBoard
                    rows={rows}
                    cols={cols}
                    tiles={tiles}
                    onClick={handleClick}
                    selected={selected}
                    hintTiles={hintTiles}
                    modeClasses={modeClasses}
                />
                {path && (
                    <PathOverlay
                        path={path}
                        cols={cols}
                        rows={rows}
                        modeClasses={modeClasses}
                    />
                )}
            </div>

            {/* Background Music Player */}
            {audio.bgmAudioElement}
        </div>
    )
}