// ===== HARDCORE GAME MODE =====
// Ultimate challenge with limited time, no hints, and complex layouts

import BaseMode from './BaseMode'
import { GameState, MatchInfo, ModeConfig, Tile } from '../types/game'

export default class HardcoreMode extends BaseMode {
    // ===== MODE CONFIGURATION =====
    getConfig(): ModeConfig {
        return {
            name: 'Hardcore',
            description: 'Ultimate challenge - limited time, no hints, complex layouts',
            difficulty: 'Extreme',
            icon: '💀',
            features: this.getFeatures(),
            tips: this.getTips(),
            timeLimit: 180, // 3 minutes
            boardSize: {
                rows: 8,
                cols: 10
            }
        }
    }

    getDescription(): string {
        return 'The ultimate test of skill and speed. No mercy, no hints, just pure challenge.'
    }

    getDifficulty(): string {
        return 'Extreme'
    }

    getIcon(): string {
        return '💀'
    }

    // ===== MODE-SPECIFIC BEHAVIOR =====


    /**
     * Hardcore mode match handling - high risk, high reward
     */
    onMatch(gameState: GameState, _matchInfo: MatchInfo): GameState {
        // Higher base score but with time pressure penalty
        const timeBonus = Math.max(1, gameState.timeLeft / 60) // Bonus for remaining time
        const baseScore = this.calculateScore(25, gameState.consecutiveMatches)
        const finalScore = Math.floor(baseScore * timeBonus)

        return {
            ...gameState,
            score: gameState.score + finalScore,
            consecutiveMatches: gameState.consecutiveMatches + 1,
            board: gameState.board
        }
    }

    /**
     * Hardcore mode hint - DISABLED
     */
    onHint(_board: Tile[], _rows: number, _cols: number): number[] | null {
        // No hints allowed in hardcore mode!
        return null
    }

    /**
     * Hardcore mode shuffle - limited uses
     */
    onShuffle(board: Tile[], rows: number, cols: number): Tile[] {
        // Only allow shuffle if player hasn't used too many
        // This would need to be tracked in game state
        return super.onShuffle(board, rows, cols)
    }

    /**
     * Get mode-specific CSS classes
     */
    getCSSClasses(): string {
        return 'hardcore-mode extreme-difficulty danger-zone small-tiles'
    }

    /**
     * Get mode features
     */
    getFeatures(): string[] {
        return [
            'No hints available',
            'Extreme time pressure',
            'Complex board layouts',
            'High scoring potential',
            'Ultimate skill test',
            'Limited shuffle uses'
        ]
    }

    /**
     * Get gameplay tips
     */
    getTips(): string[] {
        return [
            'Speed is everything - think fast, act faster',
            'Memorize tile positions quickly',
            'No hints means perfect pattern recognition',
            'Every second counts - no hesitation',
            'Master the art of rapid scanning',
            'Use shuffles strategically and sparingly'
        ]
    }

    /**
     * Get mode-specific statistics
     */
    getStatistics(gameState: GameState): Record<string, any> {
        const baseStats = super.getStatistics(gameState)

        return {
            ...baseStats,
            speedScore: gameState.timeLeft > 0
                ? Math.round((gameState.score / (180 - gameState.timeLeft)) * 100) / 100
                : 0,
            survivalRate: Math.round((gameState.timeLeft / 180) * 100),
            perfectRun: gameState.hintsUsed === 0 && gameState.shufflesUsed === 0,
            eliteStatus: gameState.score > 1000 && gameState.timeLeft > 60
        }
    }

    /**
     * Check if player qualifies for hardcore achievements
     */
    checkAchievements(gameState: GameState): string[] {
        const achievements: string[] = []

        if (gameState.score > 2000) {
            achievements.push('Hardcore Master')
        }

        if (gameState.timeLeft > 120) {
            achievements.push('Speed Demon')
        }

        if (gameState.consecutiveMatches > 10) {
            achievements.push('Combo King')
        }

        if (gameState.hintsUsed === 0 && gameState.shufflesUsed === 0) {
            achievements.push('Pure Skill')
        }

        return achievements
    }
}
