// ===== CHAOS GAME MODE =====
// Dynamic gameplay with rotating tiles and unpredictable challenges

import BaseMode from './BaseMode'
import { GameState, MatchInfo, ModeConfig, Tile, Position } from '../types/game'
import { calculateTargetTileCount } from '../config/tileDensity'

export default class ChaosMode extends BaseMode {
    // ===== MODE CONFIGURATION =====
    getConfig(): ModeConfig {
        return {
            name: 'Chaos',
            description: 'Tiles rotate after matches - expect the unexpected!',
            difficulty: 'Medium',
            icon: '🌪️',
            features: this.getFeatures(),
            tips: this.getTips(),
            timeLimit: 240, // 4 minutes
            boardSize: {
                rows: 6,
                cols: 8
            }
        }
    }

    getDescription(): string {
        return 'Embrace the chaos! Tiles rotate after each match, creating dynamic and unpredictable gameplay.'
    }

    getDifficulty(): string {
        return 'Medium'
    }

    getIcon(): string {
        return '🌪️'
    }

    // ===== MODE-SPECIFIC BEHAVIOR =====

    /**
     * Generate a random chaotic shape for the board
     * @param rows - Number of rows
     * @param cols - Number of columns
     * @returns Array of positions that form a chaotic shape
     */
    private generateChaoticShape(rows: number, cols: number): Position[] {
        const positions: Position[] = []
        const totalCells = rows * cols
        const targetCells = calculateTargetTileCount(totalCells, 'Chaos')

        // Start with a random seed position
        const startX = Math.floor(Math.random() * cols)
        const startY = Math.floor(Math.random() * rows)
        positions.push({ x: startX, y: startY })

        // Use cellular automata-like growth to create organic shapes
        const visited = new Set<string>()
        visited.add(`${startX},${startY}`)

        while (positions.length < targetCells) {
            // Pick a random existing position to grow from
            const seedPos = positions[Math.floor(Math.random() * positions.length)]

            // Try to add adjacent cells
            const directions = [
                { dx: -1, dy: 0 }, { dx: 1, dy: 0 }, // left, right
                { dx: 0, dy: -1 }, { dx: 0, dy: 1 }, // up, down
                { dx: -1, dy: -1 }, { dx: 1, dy: -1 }, // diagonals
                { dx: -1, dy: 1 }, { dx: 1, dy: 1 }
            ]

            // Shuffle directions for randomness
            const shuffledDirections = directions.sort(() => Math.random() - 0.5)

            let added = false
            for (const dir of shuffledDirections) {
                const newX = seedPos.x + dir.dx
                const newY = seedPos.y + dir.dy
                const key = `${newX},${newY}`

                // Check bounds and if not already visited
                if (newX >= 0 && newX < cols && newY >= 0 && newY < rows && !visited.has(key)) {
                    // Add some randomness to make it more chaotic
                    if (Math.random() < 0.7) { // 70% chance to add this cell
                        positions.push({ x: newX, y: newY })
                        visited.add(key)
                        added = true
                        break
                    }
                }
            }

            // If we couldn't add any cells, try a completely random position
            if (!added && positions.length < targetCells) {
                const randomX = Math.floor(Math.random() * cols)
                const randomY = Math.floor(Math.random() * rows)
                const randomKey = `${randomX},${randomY}`

                if (!visited.has(randomKey)) {
                    positions.push({ x: randomX, y: randomY })
                    visited.add(randomKey)
                }
            }
        }

        // Ensure we have an even number of positions for pairing
        if (positions.length % 2 !== 0) {
            // Remove one random position
            const removeIndex = Math.floor(Math.random() * positions.length)
            positions.splice(removeIndex, 1)
        }

        console.log(`ChaosMode: Generated chaotic shape with ${positions.length} positions`)
        return positions
    }

    /**
     * Override board creation to use chaotic shapes
     */
    createBoard(rows: number, cols: number): Tile[] {
        console.log('ChaosMode: Creating board with chaotic shape')

        // Generate a random chaotic shape
        const shapePositions = this.generateChaoticShape(rows, cols)

        // Create tiles from the shape positions
        return this.createBoardFromPositions(shapePositions, rows, cols)
    }

    /**
     * Create board from given positions
     */
    private createBoardFromPositions(positions: Position[], rows: number, cols: number): Tile[] {
        // Generate emoji pairs
        const pairCount = positions.length / 2
        const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🍎', '🍊', '🍉', '🍇', '🍓', '🍒', '🍍', '🥭', '🥝', '🍌', '🥥']

        const picks: string[] = []
        for (let i = 0; i < pairCount; i++) {
            picks.push(emojis[i % emojis.length])
        }

        // Shuffle the emoji pairs
        const emojiPool = [...picks, ...picks].sort(() => Math.random() - 0.5)

        // Create the board
        const board: Tile[] = []
        let emojiIndex = 0

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const hasPosition = positions.some(pos => pos.x === x && pos.y === y)

                if (hasPosition && emojiIndex < emojiPool.length) {
                    // Place tile with emoji
                    board.push({
                        id: board.length,
                        emoji: emojiPool[emojiIndex++],
                        matched: false,
                        x,
                        y,
                        isEmpty: false
                    })
                } else {
                    // Empty space
                    board.push({
                        id: board.length,
                        emoji: null,
                        matched: true,
                        x,
                        y,
                        isEmpty: true
                    })
                }
            }
        }

        console.log(`ChaosMode: Created board with ${board.filter(t => !t.isEmpty).length} active tiles`)
        return board
    }

    /**
     * Private rotation method for Chaos mode only
     * @param tiles - Array of tiles to rotate
     * @param rows - Number of rows in the board
     * @param cols - Number of columns in the board
     * @param type - Type of rotation: 'row' or 'col'
     * @returns New array of rotated tiles
     */
    private rotateTiles(tiles: Tile[], rows: number, cols: number, type: 'row' | 'col'): Tile[] {
        console.log(`ChaosMode rotateTiles: ${type} rotation with ${tiles.length} tiles`)

        // Create a deep copy of all tiles
        const rotatedTiles = tiles.map(tile => ({ ...tile }))

        if (type === 'row') {
            // Row rotation: move bottom row to top (circular shift down)
            console.log('ChaosMode: Circular row rotation - bottom row moves to top')

            // Create a 2D grid for easier manipulation
            const grid: Tile[][] = []
            for (let y = 0; y < rows; y++) {
                grid[y] = rotatedTiles.filter(tile => tile.y === y)
            }

            // Move bottom row to top (circular shift)
            const bottomRow = grid[rows - 1]
            for (let y = rows - 1; y > 0; y--) {
                grid[y] = grid[y - 1]
            }
            grid[0] = bottomRow

            // Update tile positions and flatten back to 1D array
            const result: Tile[] = []
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const tile = grid[y][x]
                    if (tile) {
                        result.push({
                            ...tile,
                            x,
                            y
                        })
                    }
                }
            }

            console.log('ChaosMode: Circular row rotation completed')
            return result

        } else {
            // Column rotation: move rightmost column to left (circular shift right)
            console.log('ChaosMode: Circular column rotation - rightmost column moves to left')

            // Create a 2D grid for easier manipulation
            const grid: Tile[][] = []
            for (let y = 0; y < rows; y++) {
                grid[y] = []
                for (let x = 0; x < cols; x++) {
                    grid[y][x] = rotatedTiles.find(tile => tile.x === x && tile.y === y)!
                }
            }

            // Move rightmost column to left (circular shift)
            for (let y = 0; y < rows; y++) {
                const rightmostTile = grid[y][cols - 1]
                for (let x = cols - 1; x > 0; x--) {
                    grid[y][x] = grid[y][x - 1]
                }
                grid[y][0] = rightmostTile
            }

            // Flatten back to 1D array
            const result: Tile[] = []
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const tile = grid[y][x]
                    if (tile) {
                        result.push({
                            ...tile,
                            x,
                            y
                        })
                    }
                }
            }

            console.log('ChaosMode: Circular column rotation completed')
            return result
        }
    }

    /**
     * Chaos mode match handling - includes rotation mechanics
     */
    onMatch(gameState: GameState, _matchInfo: MatchInfo): GameState {
        const baseScore = this.calculateScore(15, gameState.consecutiveMatches)
        let updatedBoard = gameState.board || []

        console.log('ChaosMode onMatch called:', {
            boardLength: updatedBoard.length,
            gameStateRows: gameState.rows,
            gameStateCols: gameState.cols
        })

        // Trigger rotation after match (70% chance)
        const shouldRotate = Math.random() < 0.7
        console.log('Should rotate:', shouldRotate)

        if (shouldRotate) {
            // Randomly choose between horizontal (row) or vertical (column) rotation
            const rotationType = Math.random() < 0.5 ? 'row' : 'col'
            console.log('Rotation type:', rotationType)

            try {
                updatedBoard = this.rotateTiles(updatedBoard, gameState.rows, gameState.cols, rotationType)
                console.log('ChaosMode: Rotation applied successfully')
            } catch (error) {
                console.error('ChaosMode: Rotation failed:', error)
            }
        }

        return {
            ...gameState,
            score: gameState.score + baseScore,
            consecutiveMatches: gameState.consecutiveMatches + 1,
            rotationsTriggered: gameState.rotationsTriggered + 1,
            board: updatedBoard
        }
    }

    /**
     * Chaos mode shuffle - more aggressive shuffling
     */
    onShuffle(board: Tile[], rows: number, cols: number): Tile[] {
        let shuffledBoard = super.onShuffle(board, rows, cols)

        // Apply additional rotations for extra chaos
        const rotationCount = 2 + Math.floor(Math.random() * 3) // 2-4 rotations

        for (let i = 0; i < rotationCount; i++) {
            // Randomly choose between horizontal (row) or vertical (column) rotation
            const rotationType = Math.random() < 0.5 ? 'row' : 'col'
            shuffledBoard = this.rotateTiles(shuffledBoard, rows, cols, rotationType)
        }

        return shuffledBoard
    }

    /**
     * Get mode-specific CSS classes
     */
    getCSSClasses(): string {
        return 'chaos-mode rotating-mode dynamic-layout'
    }

    /**
     * Get mode features
     */
    getFeatures(): string[] {
        return [
            'Dynamic horizontal & vertical rotation',
            'Unpredictable gameplay',
            'Higher scoring potential',
            'Adaptive strategy required',
            'Chaos-driven mechanics'
        ]
    }

    /**
     * Get gameplay tips
     */
    getTips(): string[] {
        return [
            'Adapt quickly to changing board layouts',
            'Focus on immediate matches rather than long-term planning',
            'Watch for both horizontal and vertical rotations',
            'Stay calm and flexible with your strategy',
            'Look for patterns that emerge after rotations'
        ]
    }

    /**
     * Get mode-specific statistics
     */
    getStatistics(gameState: GameState): Record<string, any> {
        const baseStats = super.getStatistics(gameState)

        return {
            ...baseStats,
            rotationsTriggered: gameState.rotationsTriggered || 0,
            chaosScore: Math.round((gameState.score / Math.max(1, gameState.rotationsTriggered)) * 10) / 10,
            adaptability: gameState.rotationsTriggered > 0
                ? Math.round((gameState.successfulMatches / gameState.rotationsTriggered) * 100) / 100
                : 0
        }
    }
}
