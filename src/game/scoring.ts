// ===== SCORING SYSTEM =====

export interface ScoreCalculation {
    baseScore: number
    timeBonus: number
    comboBonus: number
    difficultyMultiplier: number
    totalScore: number
}

/**
 * Calculate score for a successful match
 * @param basePoints - Base points for the match
 * @param timeLeft - Time remaining
 * @param timeLimit - Total time limit
 * @param combo - Current combo count
 * @param difficulty - Game difficulty
 * @returns Score calculation breakdown
 */
export function calculateMatchScore(
    basePoints: number = 10,
    timeLeft: number = 0,
    timeLimit: number = 120,
    combo: number = 0,
    difficulty: string = 'Easy'
): ScoreCalculation {
    const timeBonus = Math.floor((timeLeft / timeLimit) * basePoints * 0.5)
    const comboBonus = combo > 1 ? Math.floor(basePoints * (combo - 1) * 0.2) : 0

    const difficultyMultipliers: Record<string, number> = {
        Easy: 1.0,
        Medium: 1.2,
        Hard: 1.5,
        Expert: 2.0,
        Chill: 0.8
    }

    const difficultyMultiplier = difficultyMultipliers[difficulty] || 1.0
    const totalScore = Math.floor((basePoints + timeBonus + comboBonus) * difficultyMultiplier)

    return {
        baseScore: basePoints,
        timeBonus,
        comboBonus,
        difficultyMultiplier,
        totalScore
    }
}

/**
 * Calculate penalty for using a hint
 * @param currentScore - Current player score
 * @param penalty - Penalty amount
 * @returns New score after penalty
 */
export function applyHintPenalty(currentScore: number, penalty: number = 5): number {
    return Math.max(0, currentScore - penalty)
}

/**
 * Calculate final game score with bonuses
 * @param score - Base game score
 * @param timeLeft - Time remaining
 * @param hintsUsed - Number of hints used
 * @param difficulty - Game difficulty
 * @returns Final calculated score
 */
export function calculateFinalScore(
    score: number,
    timeLeft: number,
    hintsUsed: number,
    difficulty: string = 'Easy'
): number {
    const timeBonus = Math.floor(timeLeft * 2)
    const hintPenalty = hintsUsed * 10

    const difficultyBonuses: Record<string, number> = {
        Easy: 0,
        Medium: 50,
        Hard: 100,
        Expert: 200,
        Chill: -20
    }

    const difficultyBonus = difficultyBonuses[difficulty] || 0

    return Math.max(0, score + timeBonus - hintPenalty + difficultyBonus)
}
