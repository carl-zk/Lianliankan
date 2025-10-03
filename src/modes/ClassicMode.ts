// ===== CLASSIC GAME MODE =====
// Traditional Lianliankan gameplay with standard rules

import BaseMode from './BaseMode'
import { GameState, MatchInfo, ModeConfig } from '../types/game'

export default class ClassicMode extends BaseMode {
    // ===== MODE CONFIGURATION =====
    getConfig(): ModeConfig {
        return {
            name: 'Classic',
            description: 'Traditional Lianliankan with standard rules and scoring',
            difficulty: 'Easy',
            icon: '🎯',
            features: this.getFeatures(),
            tips: this.getTips(),
            timeLimit: 300, // 5 minutes
            boardSize: {
                rows: 6,
                cols: 8
            }
        }
    }

    getDescription(): string {
        return 'The original Lianliankan experience with classic rules and balanced gameplay.'
    }

    getDifficulty(): string {
        return 'Easy'
    }

    getIcon(): string {
        return '🎯'
    }

    // ===== MODE-SPECIFIC BEHAVIOR =====

    /**
     * Classic mode match handling - standard scoring
     */
    onMatch(gameState: GameState, matchInfo: MatchInfo): GameState {
        const baseScore = this.calculateScore(10, gameState.consecutiveMatches)

        return {
            ...gameState,
            score: gameState.score + baseScore,
            consecutiveMatches: gameState.consecutiveMatches + 1,
            // Preserve the board state that was passed in
            board: gameState.board
        }
    }

    /**
     * Get mode-specific CSS classes
     */
    getCSSClasses(): string {
        return 'classic-mode traditional-layout'
    }

    /**
     * Get mode features
     */
    getFeatures(): string[] {
        return [
            'Traditional gameplay',
            'Standard scoring system',
            'Balanced difficulty',
            'Perfect for beginners',
            'Classic tile layouts'
        ]
    }

    /**
     * Get gameplay tips
     */
    getTips(): string[] {
        return [
            'Look for matching pairs around the edges first',
            'Clear tiles systematically from outside to inside',
            'Use hints sparingly to maintain your score',
            'Plan your moves to avoid blocking future paths',
            'Focus on creating clear pathways between tiles'
        ]
    }

    /**
     * Get mode-specific statistics
     */
    getStatistics(gameState: GameState): Record<string, any> {
        const baseStats = super.getStatistics(gameState)

        return {
            ...baseStats,
            efficiency: gameState.totalClicks > 0
                ? Math.round((gameState.successfulMatches / gameState.totalClicks) * 100)
                : 0,
            averageMatchTime: gameState.successfulMatches > 0
                ? Math.round((300 - gameState.timeLeft) / gameState.successfulMatches)
                : 0
        }
    }
}
