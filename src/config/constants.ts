// ===== APPLICATION CONSTANTS =====
// Environment and runtime configuration only

import {
    BOARD_CONFIG,
    TILE_DENSITY,
    GAME_TIMING,
    SCORING,
    GAME_LIMITS,
    AUDIO_CONFIG,
    UI_CONFIG
} from '../constants/gameConstants'

// Environment variables with fallbacks
export const ENV = {
    API_URL: (import.meta.env.VITE_API_URL as string) || 'http://localhost:3001',
    SOCKET_URL: (import.meta.env.VITE_SOCKET_URL as string) || 'http://localhost:3001',
    DEBUG_MODE: import.meta.env.VITE_DEBUG_MODE === 'true',
    ENABLE_CONSOLE_LOGS: import.meta.env.VITE_ENABLE_CONSOLE_LOGS !== 'false',
    DEFAULT_DIFFICULTY: (import.meta.env.VITE_DEFAULT_DIFFICULTY as string) || 'Easy',
    MAX_HINTS: parseInt((import.meta.env.VITE_MAX_HINTS as string) || '5'),
    TIME_LIMIT: parseInt((import.meta.env.VITE_TIME_LIMIT as string) || '300')
} as const

// Re-export game constants for backward compatibility
export {
    BOARD_CONFIG as GAME_CONFIG,
    TILE_DENSITY,
    GAME_TIMING,
    SCORING,
    GAME_LIMITS,
    AUDIO_CONFIG,
    UI_CONFIG
}
