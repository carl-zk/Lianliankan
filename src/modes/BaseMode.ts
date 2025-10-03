// ===== BASE GAME MODE CLASS =====
// Abstract base class for all game modes

import { GameMode, GameState, MatchInfo, ModeConfig, Tile } from '../types/game'
import { shuffleBoard, createBoard } from '../game/board'

export default abstract class BaseMode implements GameMode {
    constructor() {
        if (this.constructor === BaseMode) {
            throw new Error('BaseMode is abstract and cannot be instantiated directly')
        }
    }

    // ===== ABSTRACT METHODS (must be implemented by subclasses) =====

    abstract getConfig(): ModeConfig
    abstract getDescription(): string
    abstract getDifficulty(): string
    abstract getIcon(): string

    // ===== DEFAULT IMPLEMENTATIONS =====

    /**
     * Create board for this mode
     * @param rows - Number of rows
     * @param cols - Number of columns
     * @returns Array of tiles
     */
    createBoard(rows: number, cols: number): Tile[] {
        // Default: use standard board creation
        return createBoard(rows, cols, 'Easy')
    }

    /**
     * Called when tiles are matched successfully
     * @param gameState - Current game state
     * @param matchInfo - Information about the match
     * @returns Updated game state
     */
    onMatch(gameState: GameState, _matchInfo: MatchInfo): GameState {
        // Default: just return the current state
        // Subclasses can override for custom behavior
        return {
            ...gameState,
            score: gameState.score + 10
        }
    }

    /**
     * Called when board is shuffled
     * @param board - Current board state
     * @param rows - Number of rows
     * @param cols - Number of columns
     * @returns Shuffled board
     */
    onShuffle(board: Tile[], rows: number, cols: number): Tile[] {
        // Default: use standard shuffle logic
        return shuffleBoard(board, rows, cols)
    }

    /**
     * Called when a hint is requested (for mode-specific side effects)
     * @param board - Current board state
     * @param rows - Number of rows
     * @param cols - Number of columns
     * @returns Hint tiles or null if no hint available
     */
    onHint(_board?: Tile[], _rows?: number, _cols?: number): number[] | null {
        // Default: mode doesn't override hint behavior
        // This is mainly for mode-specific side effects when hints are used
        return null
    }

    /**
     * Get additional CSS classes for this mode
     * @returns CSS classes
     */
    getCSSClasses(): string {
        return ''
    }

    /**
     * Get mode-specific features list
     * @returns Array of feature descriptions
     */
    getFeatures(): string[] {
        return []
    }

    /**
     * Get gameplay tips for this mode
     * @returns Array of tips
     */
    getTips(): string[] {
        return []
    }

    /**
     * Get mode-specific statistics
     * @param gameState - Current game state
     * @returns Statistics object
     */
    getStatistics(gameState: GameState): Record<string, any> {
        return {
            score: gameState.score,
            hintsUsed: gameState.hintsUsed,
            totalClicks: gameState.totalClicks,
            successfulMatches: gameState.successfulMatches
        }
    }

    // ===== HELPER METHODS =====

    /**
     * Calculate base score for a match
     * @param basePoints - Base points for match
     * @param combo - Current combo multiplier
     * @returns Calculated score
     */
    protected calculateScore(basePoints: number = 10, combo: number = 1): number {
        return Math.floor(basePoints * Math.max(1, combo))
    }

    /**
     * Check if board has valid moves remaining
     * @param board - Current board state
     * @param rows - Number of rows
     * @param cols - Number of columns
     * @returns True if moves are available
     */
    protected hasValidMoves(board: Tile[], rows: number, cols: number): boolean {
        const hint = this.onHint(board, rows, cols)
        return hint !== null && hint.length >= 2
    }

    /**
     * Get count of remaining active tiles
     * @param board - Current board state
     * @returns Number of active tiles
     */
    protected getActiveTileCount(board: Tile[]): number {
        return board.filter(t => !t.matched && !t.isEmpty).length
    }
}
