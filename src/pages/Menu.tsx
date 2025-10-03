import { useState } from 'react'
import { getAllModeConfigs, createGameMode } from '../modes/index'
import { GameSettings } from '../types/game'

interface MenuProps {
    onStart: (settings: GameSettings) => void
}

// ===== GAME MODES CONFIGURATION =====
// Load all game modes dynamically from the modes system
const gameModeConfigs = getAllModeConfigs()

// Transform mode configs into the format expected by the UI
const presets: Record<string, any> = {}
gameModeConfigs.forEach(config => {
    const mode = createGameMode(config.key)

    presets[config.key] = {
        ...config,
        description: mode.getDescription(),
        difficulty: mode.getDifficulty(),
        icon: mode.getIcon(),
        features: mode.getFeatures ? mode.getFeatures() : [],
        tips: mode.getTips ? mode.getTips() : []
    }
})

// ===== MENU COMPONENT =====
export default function Menu({ onStart }: MenuProps) {
    const [preset, setPreset] = useState('classic')

    const handleStart = () => {
        const selectedMode = createGameMode(preset as any)
        const config = selectedMode.getConfig()

        // Add mode instance and additional metadata to the config
        onStart({
            ...config,
            mode: preset,
            modeName: preset,
            modeInstance: selectedMode,
            description: selectedMode.getDescription(),
            difficulty: selectedMode.getDifficulty(),
            icon: selectedMode.getIcon()
        } as GameSettings)
    }

    const handlePresetChange = (newPreset: string) => {
        setPreset(newPreset)
    }

    return (
        <div className="menu-container">
            {/* Menu Header */}
            <div className="menu-header">
                <h1 className="menu-title">Choose Your Challenge</h1>
                <p className="menu-subtitle">Select a game mode and start your adventure</p>
            </div>

            {/* Start Button */}
            <button className="start-btn" onClick={handleStart}>
                <span className="start-icon">🚀</span>
                Start Game
            </button>

            {/* Preset Grid */}
            <div className="preset-grid">
                {Object.keys(presets).map(modeName => (
                    <div
                        key={modeName}
                        className={`preset-card ${preset === modeName ? 'preset-card-selected' : ''}`}
                        onClick={() => handlePresetChange(modeName)}
                    >
                        <div className="preset-icon">{presets[modeName].icon}</div>
                        <h3 className="preset-name">{presets[modeName].name}</h3>
                        <span className="preset-difficulty">{presets[modeName].difficulty}</span>
                        <p className="preset-description">{presets[modeName].description}</p>

                        <div className="preset-stats">
                            <div className="preset-stat">
                                <span className="stat-label">Time</span>
                                <span className="stat-value">
                                    {presets[modeName].timeLimit > 0
                                        ? `${Math.floor(presets[modeName].timeLimit / 60)}:${(presets[modeName].timeLimit % 60).toString().padStart(2, '0')}`
                                        : 'Unlimited'
                                    }
                                </span>
                            </div>
                            <div className="preset-stat">
                                <span className="stat-label">Size</span>
                                <span className="stat-value">
                                    {presets[modeName].boardSize.rows}×{presets[modeName].boardSize.cols}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
