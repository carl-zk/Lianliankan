// ===== GAME MODES FACTORY =====
// Central registry and factory for all game modes

import BaseMode from './BaseMode'
import ClassicMode from './ClassicMode'
import ChaosMode from './ChaosMode'
import HardcoreMode from './HardcoreMode'
import ZenMode from './ZenMode'
import { GameMode } from '../types/game'

// ===== MODE REGISTRY =====
export const GAME_MODES = {
    classic: ClassicMode,
    chaos: ChaosMode,
    hardcore: HardcoreMode,
    zen: ZenMode
} as const

export type GameModeType = keyof typeof GAME_MODES

// ===== FACTORY FUNCTION =====
/**
 * Create a new instance of the specified game mode
 * @param modeName - Name of the mode to create
 * @returns New game mode instance
 */
export function createGameMode(modeName: GameModeType): GameMode {
    const ModeClass = GAME_MODES[modeName]

    if (!ModeClass) {
        throw new Error(`Unknown game mode: ${modeName}`)
    }

    return new ModeClass()
}

// ===== UTILITY FUNCTIONS =====

/**
 * Get all available game mode names
 * @returns Array of mode names
 */
export function getAvailableModes(): GameModeType[] {
    return Object.keys(GAME_MODES) as GameModeType[]
}

/**
 * Get mode configurations for all available modes
 * @returns Array of mode configurations
 */
export function getAllModeConfigs() {
    return getAvailableModes().map(modeName => {
        const mode = createGameMode(modeName)
        return {
            ...mode.getConfig(),
            key: modeName
        }
    })
}

/**
 * Check if a mode name is valid
 * @param modeName - Mode name to validate
 * @returns True if mode exists
 */
export function isValidMode(modeName: string): modeName is GameModeType {
    return modeName in GAME_MODES
}

// ===== EXPORTS =====
export { BaseMode, ClassicMode, ChaosMode, HardcoreMode, ZenMode }
export default createGameMode
