import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface MusicPanelProps {
    isVisible: boolean
    onClose: () => void
    bgmVolume: number
    sfxVolume: number
    isPlaying: boolean
    onTogglePlay: () => void
    onBGMVolumeChange: (volume: number) => void
    onSFXVolumeChange: (volume: number) => void
    onLoadCustomBGM: (file: File) => Promise<void>
    currentBGMSource: string
    onTestAudio: () => void
    onResetBGM: () => void
}

export default function MusicPanel({
    isVisible,
    onClose,
    bgmVolume,
    sfxVolume,
    isPlaying,
    onTogglePlay,
    onBGMVolumeChange,
    onSFXVolumeChange,
    onLoadCustomBGM,
    currentBGMSource,
    onTestAudio,
    onResetBGM
}: MusicPanelProps) {
    const [internalBGMVolume, setInternalBGMVolume] = useState(bgmVolume)
    const [internalSFXVolume, setInternalSFXVolume] = useState(sfxVolume)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [fileName, setFileName] = useState<string>('')
    const [audioBlocked, setAudioBlocked] = useState(false)
    const panelRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Close panel when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
                onClose()
            }
        }

        if (isVisible) {
            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isVisible, onClose])

    // Close panel with Escape key
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose()
            }
        }

        if (isVisible) {
            document.addEventListener('keydown', handleKeyDown)
            return () => document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isVisible, onClose])

    const handleBGMVolumeChange = (volume: number) => {
        setInternalBGMVolume(volume)
        onBGMVolumeChange(volume)
    }

    const handleSFXVolumeChange = (volume: number) => {
        setInternalSFXVolume(volume)
        onSFXVolumeChange(volume)
    }

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        setIsLoading(true)
        setError(null)
        setFileName(file.name)

        try {
            await onLoadCustomBGM(file)
            // Don't auto-play - let user manually control playback
            console.log('Custom music loaded. Use the play button to start music.')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load music file')
            setFileName('')
        } finally {
            setIsLoading(false)
        }
    }

    const handleFileButtonClick = () => {
        fileInputRef.current?.click()
    }

    const isCustomMusic = currentBGMSource && !currentBGMSource.includes('/sounds/')
    const displayFileName = fileName || (isCustomMusic ? 'Custom Music' : 'Default Music')

    if (!isVisible) return null

    return createPortal(
        <div className="music-panel-overlay">
            <div ref={panelRef} className="music-panel">
                <div className="music-panel-header">
                    <h3>🎵 Audio Settings</h3>
                    <button
                        className="music-panel-close"
                        onClick={onClose}
                        aria-label="Close audio settings"
                    >
                        ✕
                    </button>
                </div>

                <div className="music-panel-content">
                    {/* Background Music Section */}
                    <div className="music-section">
                        <div className="music-section-header">
                            <span className="music-label">Background Music</span>
                            <button
                                className="music-toggle"
                                onClick={() => {
                                    console.log('User clicked play/pause button')
                                    setAudioBlocked(false)
                                    onTogglePlay()
                                }}
                                aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
                            >
                                {isPlaying ? '⏸️' : '▶️'}
                            </button>
                        </div>

                        {/* File Selection */}
                        <div className="file-selection">
                            <div className="file-info">
                                <span className="file-name">{displayFileName}</span>
                                {isLoading && <span className="loading-indicator">⏳ Loading...</span>}
                            </div>
                            <button
                                className="file-select-btn"
                                onClick={handleFileButtonClick}
                                disabled={isLoading}
                            >
                                📁 Choose Music File
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="audio/*,.mp3,.wav,.ogg,.m4a"
                                onChange={handleFileSelect}
                                style={{ display: 'none' }}
                            />
                        </div>

                        {/* Error Display */}
                        {error && (
                            <div className="error-message">
                                ❌ {error}
                            </div>
                        )}

                        {/* Audio Blocked Warning */}
                        {audioBlocked && (
                            <div className="warning-message">
                                ⚠️ Audio blocked by browser. Click the play button to start music.
                            </div>
                        )}
                        <div className="volume-control">
                            <span className="volume-icon">🔇</span>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={internalBGMVolume}
                                onChange={(e) => handleBGMVolumeChange(parseFloat(e.target.value))}
                                className="volume-slider"
                                aria-label="Background music volume"
                            />
                            <span className="volume-icon">🔊</span>
                            <span className="volume-value">{Math.round(internalBGMVolume * 100)}%</span>
                        </div>
                    </div>

                    {/* Sound Effects Section */}
                    <div className="music-section">
                        <div className="music-section-header">
                            <span className="music-label">Sound Effects</span>
                        </div>
                        <div className="volume-control">
                            <span className="volume-icon">🔇</span>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={internalSFXVolume}
                                onChange={(e) => handleSFXVolumeChange(parseFloat(e.target.value))}
                                className="volume-slider"
                                aria-label="Sound effects volume"
                            />
                            <span className="volume-icon">🔊</span>
                            <span className="volume-value">{Math.round(internalSFXVolume * 100)}%</span>
                        </div>
                    </div>

                    {/* Preset Buttons */}
                    <div className="music-presets">
                        <button
                            className="preset-btn"
                            onClick={() => {
                                handleBGMVolumeChange(0.3)
                                handleSFXVolumeChange(0.7)
                            }}
                        >
                            Default
                        </button>
                        <button
                            className="preset-btn"
                            onClick={() => {
                                handleBGMVolumeChange(0.8)
                                handleSFXVolumeChange(1.0)
                            }}
                        >
                            Loud
                        </button>
                        <button
                            className="preset-btn"
                            onClick={() => {
                                handleBGMVolumeChange(0.1)
                                handleSFXVolumeChange(0.3)
                            }}
                        >
                            Quiet
                        </button>
                        <button
                            className="preset-btn"
                            onClick={onTestAudio}
                            style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.3)' }}
                        >
                            🔊 Test Audio
                        </button>
                        <button
                            className="preset-btn"
                            onClick={onResetBGM}
                            style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                        >
                            🔄 Reset
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    )
}
