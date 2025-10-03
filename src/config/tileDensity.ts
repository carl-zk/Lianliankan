// ===== TILE DENSITY CONFIGURATION =====
// Single source of truth for all tile density settings

import { TILE_DENSITY, type TileDensityConfig, type GameModeDensityConfig } from '../constants/gameConstants'

// ===== CENTRALIZED TILE DENSITY SETTINGS =====
export const TILE_DENSITY_CONFIG: GameModeDensityConfig = TILE_DENSITY

// ===== UTILITY FUNCTIONS =====

/**
 * Get tile density configuration for a specific mode
 * @param modeName - Name of the game mode
 * @returns Tile density configuration
 */
export function getTileDensityConfig(modeName: string): TileDensityConfig {
    return TILE_DENSITY_CONFIG[modeName] || TILE_DENSITY_CONFIG.Easy
}

/**
 * Calculate target tile count based on mode configuration
 * @param totalCells - Total number of cells on the board
 * @param modeName - Name of the game mode
 * @returns Number of cells that should have tiles
 */
export function calculateTargetTileCount(totalCells: number, modeName: string): number {
    const config = getTileDensityConfig(modeName)

    // If min and max are the same, use fixed ratio
    if (config.min === config.max) {
        return Math.floor(totalCells * config.min)
    }

    // Use random ratio between min and max
    const ratio = config.min + Math.random() * (config.max - config.min)
    return Math.floor(totalCells * ratio)
}

/**
 * Calculate empty space ratio (for backward compatibility)
 * @param modeName - Name of the game mode
 * @returns Empty space ratio (0.0 = no empty spaces, 1.0 = all empty)
 */
export function getEmptySpaceRatio(modeName: string): number {
    const config = getTileDensityConfig(modeName)
    // Return the average empty space ratio
    const avgFillRatio = (config.min + config.max) / 2
    return 1.0 - avgFillRatio
}
