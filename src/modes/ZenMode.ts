// ===== ZEN GAME MODE =====
// Relaxed gameplay with no time pressure and unlimited hints

import BaseMode from './BaseMode'
import { GameState, MatchInfo, ModeConfig, Tile } from '../types/game'

export default class ZenMode extends BaseMode {
    // ===== MODE CONFIGURATION =====
    getConfig(): ModeConfig {
        return {
            name: 'Zen',
            description: 'Relaxed gameplay with no time pressure and unlimited hints',
            difficulty: 'Relaxed',
            icon: '🧘',
            features: this.getFeatures(),
            tips: this.getTips(),
            timeLimit: 0, // No time limit
            boardSize: {
                rows: 6,
                cols: 8
            }
        }
    }

    getDescription(): string {
        return 'Find your inner peace with relaxed, pressure-free gameplay. Take your time and enjoy the journey.'
    }

    getDifficulty(): string {
        return 'Relaxed'
    }

    getIcon(): string {
        return '🧘'
    }

    // ===== MODE-SPECIFIC BEHAVIOR =====

    /**
     * Zen mode match handling - focus on mindfulness over speed
     */
    onMatch(gameState: GameState, matchInfo: MatchInfo): GameState {
        // Consistent scoring without time pressure
        const baseScore = this.calculateScore(8, Math.min(gameState.consecutiveMatches, 3)) // Cap combo bonus

        return {
            ...gameState,
            score: gameState.score + baseScore,
            consecutiveMatches: gameState.consecutiveMatches + 1,
            mindfulnessPoints: (gameState.mindfulnessPoints || 0) + 1,
            board: gameState.board
        }
    }

    /**
     * Zen mode hint - unlimited and encouraged
     */
    onHint(board: Tile[], rows: number, cols: number): number[] | null {
        // Use the base hint logic but don't penalize usage
        return super.onHint(board, rows, cols)
    }

    /**
     * Zen mode shuffle - gentle and helpful
     */
    onShuffle(board: Tile[], rows: number, cols: number): Tile[] {
        // Standard shuffle without penalties
        return super.onShuffle(board, rows, cols)
    }

    /**
     * Get mode-specific CSS classes
     */
    getCSSClasses(): string {
        return 'zen-mode peaceful-layout mindful-design'
    }

    /**
     * Get mode features
     */
    getFeatures(): string[] {
        return [
            'No time pressure',
            'Unlimited hints',
            'Peaceful gameplay',
            'Focus on mindfulness',
            'Stress-free experience',
            'Perfect for relaxation'
        ]
    }

    /**
     * Get gameplay tips
     */
    getTips(): string[] {
        return [
            'Take your time and breathe deeply',
            'Focus on the present moment',
            'Use hints freely to learn patterns',
            'Enjoy the process, not just the result',
            'Let go of perfectionism',
            'Find peace in each successful match'
        ]
    }

    /**
     * Get mode-specific statistics
     */
    getStatistics(gameState: GameState): Record<string, any> {
        const baseStats = super.getStatistics(gameState)

        return {
            ...baseStats,
            mindfulnessPoints: gameState.mindfulnessPoints || 0,
            peaceLevel: this.calculatePeaceLevel(gameState),
            hintsUsedWisely: gameState.hintsUsed, // In Zen mode, hints are wisdom
            meditationTime: gameState.totalTime || 0
        }
    }

    /**
     * Calculate peace level based on gameplay style
     */
    private calculatePeaceLevel(gameState: GameState): string {
        const hintsPerMatch = gameState.successfulMatches > 0
            ? gameState.hintsUsed / gameState.successfulMatches
            : 0

        if (hintsPerMatch > 0.5) return 'Deeply Mindful'
        if (hintsPerMatch > 0.2) return 'Thoughtfully Aware'
        if (hintsPerMatch > 0) return 'Gently Focused'
        return 'Naturally Flowing'
    }

    /**
     * Get encouraging messages for zen gameplay
     */
    getEncouragementMessage(gameState: GameState): string {
        const messages = [
            'Breathe deeply and continue your journey',
            'Each match brings inner peace',
            'You are exactly where you need to be',
            'Progress, not perfection',
            'Find joy in the simple connections',
            'Your mindful approach is beautiful'
        ]

        return messages[Math.floor(Math.random() * messages.length)]
    }

    /**
     * Check for zen achievements (focused on mindfulness)
     */
    checkZenAchievements(gameState: GameState): string[] {
        const achievements: string[] = []

        if (gameState.hintsUsed > 20) {
            achievements.push('Wisdom Seeker')
        }

        if (gameState.successfulMatches > 50) {
            achievements.push('Patient Master')
        }

        if ((gameState.totalTime || 0) > 1800) { // 30 minutes
            achievements.push('Meditation Marathon')
        }

        return achievements
    }
}
