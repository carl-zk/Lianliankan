// ===== GAME TYPE DEFINITIONS =====

export interface Tile {
    id: number
    emoji: string | null
    matched: boolean
    isEmpty: boolean
    x: number
    y: number
}

export interface Position {
    x: number
    y: number
}

export interface GameState {
    score: number
    timeLeft: number
    hintsUsed: number
    shufflesUsed: number
    totalClicks: number
    successfulMatches: number
    rotationsTriggered: number
    consecutiveMatches: number
    mindfulnessPoints?: number
    totalTime?: number
    board?: Tile[]
    rows: number
    cols: number
}

export interface MatchInfo {
    selectedTile: Tile
    matchedTile: Tile
}

export interface GameSettings {
    mode: string
    difficulty: string
    timeLimit: number
    boardSize: {
        rows: number
        cols: number
    }
    rotateMode?: 'none' | 'horizontal' | 'vertical'
    modeInstance?: GameMode
}

export interface ModeConfig {
    name: string
    description: string
    difficulty: string
    icon: string
    features: string[]
    tips: string[]
    timeLimit: number
    boardSize: {
        rows: number
        cols: number
    }
}

export interface GameMode {
    getConfig(): ModeConfig
    getDescription(): string
    getDifficulty(): string
    getIcon(): string
    createBoard?(rows: number, cols: number): Tile[]
    onMatch?(gameState: GameState, matchInfo: MatchInfo): GameState
    onShuffle?(board: Tile[], rows: number, cols: number): Tile[]
    onHint?(board: Tile[], rows: number, cols: number): number[] | null
    getCSSClasses?(): string
    getFeatures?(): string[]
    getTips?(): string[]
    getStatistics?(gameState: GameState): Record<string, any>
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert' | 'Chill'

export type LayoutPattern = 'CLASSIC' | 'CROSS' | 'DIAMOND' | 'SPIRAL' | 'ISLANDS' | 'MAZE'

export interface DifficultyConfig {
    emptySpaceRatio: number
    layoutPattern: LayoutPattern
}

export interface AudioConfig {
    volume: number
    soundEffects: {
        [key: string]: string
    }
}
