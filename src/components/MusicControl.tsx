import { useState } from 'react'
import MusicPanel from './MusicPanel'

interface MusicControlProps {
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

export default function MusicControl({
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
}: MusicControlProps) {
    const [showPanel, setShowPanel] = useState(false)

    const handleClick = () => {
        setShowPanel(true)
    }

    const handleClosePanel = () => {
        setShowPanel(false)
    }

    return (
        <>
            <button
                onClick={handleClick}
                className="music-control"
                aria-label="Open audio settings"
                title="Audio Settings"
            >
                {isPlaying ? '🔊' : '🔇'}
            </button>

            <MusicPanel
                isVisible={showPanel}
                onClose={handleClosePanel}
                bgmVolume={bgmVolume}
                sfxVolume={sfxVolume}
                isPlaying={isPlaying}
                onTogglePlay={onTogglePlay}
                onBGMVolumeChange={onBGMVolumeChange}
                onSFXVolumeChange={onSFXVolumeChange}
                onLoadCustomBGM={onLoadCustomBGM}
                currentBGMSource={currentBGMSource}
                onTestAudio={onTestAudio}
                onResetBGM={onResetBGM}
            />
        </>
    )
}
