// ===== GAME CONSTANTS =====
// Centralized configuration for all game-related constants

// ===== BOARD CONFIGURATION =====
export const BOARD_CONFIG = {
    MIN_BOARD_SIZE: { rows: 4, cols: 4 },
    MAX_BOARD_SIZE: { rows: 10, cols: 12 },
    DEFAULT_BOARD_SIZE: { rows: 6, cols: 8 }
} as const

// ===== TILE DENSITY CONFIGURATION =====
export const TILE_DENSITY = {
    // Standard difficulty-based modes
    Easy: { min: 1.0, max: 1.0 },      // 100% filled (no empty spaces)
    Medium: { min: 0.8, max: 0.8 },    // 80% filled (20% empty)
    Hard: { min: 0.7, max: 0.7 },      // 70% filled (30% empty)
    Expert: { min: 0.6, max: 0.8 },    // 60-80% filled (20-40% empty)
    Chill: { min: 0.95, max: 0.95 },   // 95% filled (5% empty)

    // Special game modes
    Chaos: { min: 0.9, max: 1.0 },     // 90-100% filled (0-10% empty)
    Classic: { min: 1.0, max: 1.0 },   // 100% filled
    Zen: { min: 0.85, max: 0.95 },     // 85-95% filled
    Speed: { min: 0.8, max: 0.9 },     // 80-90% filled
} as const

// ===== GAME TIMING =====
export const GAME_TIMING = {
    DEFAULT_TIME_LIMIT: 300,           // 5 minutes in seconds
    MATCH_ANIMATION_DURATION: 1000,    // 1 second
    PATH_ANIMATION_DURATION: 400,      // 0.4 seconds
    HINT_DELAY: 100,                   // 0.1 seconds
    AUTO_CONNECT_DELAY: 100,           // 0.1 seconds
} as const

// ===== SCORING SYSTEM =====
export const SCORING = {
    MATCH_POINTS: 10,
    HINT_PENALTY: 5,
    TIME_BONUS_MULTIPLIER: 0.1,
    CHAOS_MODE_BONUS: 15,
    CONSECUTIVE_MATCH_BONUS: 2,
} as const

// ===== GAME LIMITS =====
export const GAME_LIMITS = {
    MAX_HINTS: 5,
    MAX_SHUFFLES: 3,
    MAX_AUTO_CONNECT_ATTEMPTS: 10,
} as const

// ===== AUDIO CONFIGURATION =====
export const AUDIO_CONFIG = {
    DEFAULT_VOLUME: 0.3,
    SOUND_EFFECTS: {
        click: '/sounds/click.mp3',
        match: '/sounds/match.mp3',
        hint: '/sounds/hint.mp3',
        win: '/sounds/win.mp3',
        shuffle: '/sounds/shuffle.mp3',
        rotate: '/sounds/rotate.mp3'
    }
} as const

// ===== LAYOUT PATTERNS =====
export const LAYOUT_PATTERNS = {
    CLASSIC: 'CLASSIC',
    CROSS: 'CROSS',
    DIAMOND: 'DIAMOND',
    SPIRAL: 'SPIRAL',
    ISLANDS: 'ISLANDS',
    MAZE: 'MAZE'
} as const

// ===== DIFFICULTY CONFIGURATIONS =====
export const DIFFICULTY_CONFIGS = {
    Easy: {
        emptySpaceRatio: 0.0,
        layoutPattern: LAYOUT_PATTERNS.CLASSIC
    },
    Medium: {
        emptySpaceRatio: 0.2,
        layoutPattern: LAYOUT_PATTERNS.CROSS
    },
    Hard: {
        emptySpaceRatio: 0.3,
        layoutPattern: LAYOUT_PATTERNS.DIAMOND
    },
    Expert: {
        emptySpaceRatio: 0.4,
        layoutPattern: LAYOUT_PATTERNS.MAZE
    },
    Chill: {
        emptySpaceRatio: 0.05,
        layoutPattern: LAYOUT_PATTERNS.ISLANDS
    }
} as const

// ===== EMOJI SETS =====
export const EMOJI_SETS = {
    ANIMALS: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'],
    FRUITS: ['🍎', '🍊', '🍉', '🍇', '🍓', '🍒', '🍍', '🥭', '🥝', '🍌', '🥥'],
    MIXED: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🍎', '🍊', '🍉', '🍇', '🍓', '🍒', '🍍', '🥭', '🥝', '🍌', '🥥']
} as const

// ===== DEFAULT EMOJI SET =====
export const DEFAULT_EMOJI_SET = EMOJI_SETS.MIXED

// ===== ROTATION CONFIGURATION =====
export const ROTATION_CONFIG = {
    CHAOS_ROTATION_CHANCE: 0.7,        // 70% chance of rotation after match
    SHUFFLE_ROTATION_COUNT: { min: 2, max: 4 }, // 2-4 rotations during shuffle
    ROTATION_TYPES: {
        HORIZONTAL: 'row',
        VERTICAL: 'col'
    }
} as const

// ===== UI CONFIGURATION =====
export const UI_CONFIG = {
    ANIMATION_DURATION: 400,
    TRANSITION_DURATION: 300,
    HOVER_SCALE: 1.05,
    CLICK_SCALE: 0.95,
    TILE_BORDER_RADIUS: 8,
    BOARD_PADDING: 20
} as const

// ===== TYPE DEFINITIONS =====
export type TileDensityConfig = {
    min: number
    max: number
}

export type GameModeDensityConfig = {
    [modeName: string]: TileDensityConfig
}

export type DifficultyConfig = {
    emptySpaceRatio: number
    layoutPattern: string
}

export type BoardSize = {
    rows: number
    cols: number
}
