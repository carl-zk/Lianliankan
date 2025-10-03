import { shuffle } from './utils'
import { findPath } from './pathfinding'
import { Tile, Position, Difficulty, LayoutPattern, DifficultyConfig } from '../types/game'
import { getEmptySpaceRatio } from '../config/tileDensity'
import { LAYOUT_PATTERNS, DEFAULT_EMOJI_SET } from '../constants/gameConstants'

// ===== EMOJI SETS =====
const EMOJI = DEFAULT_EMOJI_SET

// ===== LAYOUT PATTERNS =====
const LAYOUT_PATTERN_FUNCTIONS: Record<LayoutPattern, (rows: number, cols: number) => Position[]> = {
    // Classic full grid (original)
    CLASSIC: (rows: number, cols: number): Position[] => {
        const positions: Position[] = []
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                positions.push({ x, y })
            }
        }
        return positions
    },

    // Cross pattern with empty corners
    CROSS: (rows: number, cols: number): Position[] => {
        const positions: Position[] = []
        const centerX = Math.floor(cols / 2)
        const centerY = Math.floor(rows / 2)

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                // Include center row, center column, and some adjacent areas
                if (x === centerX || y === centerY ||
                    (Math.abs(x - centerX) <= 1 && Math.abs(y - centerY) <= 1)) {
                    positions.push({ x, y })
                }
            }
        }

        // Ensure even number of positions
        if (positions.length % 2 !== 0) {
            positions.pop()
        }
        return positions
    },

    // Diamond/rhombus pattern
    DIAMOND: (rows: number, cols: number): Position[] => {
        const positions: Position[] = []
        const centerX = Math.floor(cols / 2)
        const centerY = Math.floor(rows / 2)
        const maxRadius = Math.min(centerX, centerY)

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const distance = Math.abs(x - centerX) + Math.abs(y - centerY)
                if (distance <= maxRadius) {
                    positions.push({ x, y })
                }
            }
        }

        // Ensure even number of positions
        if (positions.length % 2 !== 0) {
            positions.pop()
        }
        return positions
    },

    // Spiral pattern from center outward
    SPIRAL: (rows: number, cols: number): Position[] => {
        const positions: Position[] = []
        const centerX = Math.floor(cols / 2)
        const centerY = Math.floor(rows / 2)

        // Create spiral from center
        const visited = new Set<string>()
        const queue: Position[] = [{ x: centerX, y: centerY }]

        while (queue.length > 0 && positions.length < rows * cols * 0.7) {
            const pos = queue.shift()!
            const key = `${pos.x},${pos.y}`

            if (visited.has(key) || pos.x < 0 || pos.x >= cols || pos.y < 0 || pos.y >= rows) {
                continue
            }

            visited.add(key)
            positions.push(pos)

            // Add neighbors in spiral order
            const neighbors = [
                { x: pos.x + 1, y: pos.y },
                { x: pos.x, y: pos.y + 1 },
                { x: pos.x - 1, y: pos.y },
                { x: pos.x, y: pos.y - 1 }
            ]

            queue.push(...neighbors)
        }

        // Ensure even number of positions
        if (positions.length % 2 !== 0) {
            positions.pop()
        }
        return positions
    },

    // Islands pattern - scattered groups
    ISLANDS: (rows: number, cols: number): Position[] => {
        const positions: Position[] = []
        const islandCount = Math.min(4, Math.floor((rows * cols) / 20))

        for (let i = 0; i < islandCount; i++) {
            const centerX = Math.floor(Math.random() * cols)
            const centerY = Math.floor(Math.random() * rows)
            const radius = 2 + Math.floor(Math.random() * 2)

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const x = centerX + dx
                    const y = centerY + dy

                    if (x >= 0 && x < cols && y >= 0 && y < rows) {
                        const distance = Math.abs(dx) + Math.abs(dy)
                        if (distance <= radius && Math.random() > 0.3) {
                            positions.push({ x, y })
                        }
                    }
                }
            }
        }

        // Remove duplicates
        const unique = positions.filter((pos, index, arr) =>
            arr.findIndex(p => p.x === pos.x && p.y === pos.y) === index
        )

        // Ensure even number of positions
        if (unique.length % 2 !== 0) {
            unique.pop()
        }
        return unique
    },

    // Maze-like corridors
    MAZE: (rows: number, cols: number): Position[] => {
        const positions: Position[] = []

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                // Create corridor pattern
                if ((x % 2 === 0 && y % 2 === 0) || // Intersections
                    (x % 2 === 1 && y % 2 === 0) || // Horizontal corridors
                    (x % 2 === 0 && y % 2 === 1)) { // Vertical corridors
                    positions.push({ x, y })
                }
            }
        }

        // Ensure even number of positions
        if (positions.length % 2 !== 0) {
            positions.pop()
        }
        return positions
    }
}

// ===== DIFFICULTY CONFIGURATIONS =====
const DIFFICULTY_CONFIGS_LOCAL: Record<Difficulty, DifficultyConfig> = {
    Easy: { emptySpaceRatio: getEmptySpaceRatio('Easy'), layoutPattern: LAYOUT_PATTERNS.CLASSIC },
    Medium: { emptySpaceRatio: getEmptySpaceRatio('Medium'), layoutPattern: LAYOUT_PATTERNS.CROSS },
    Hard: { emptySpaceRatio: getEmptySpaceRatio('Hard'), layoutPattern: LAYOUT_PATTERNS.DIAMOND },
    Expert: { emptySpaceRatio: getEmptySpaceRatio('Expert'), layoutPattern: LAYOUT_PATTERNS.MAZE },
    Chill: { emptySpaceRatio: getEmptySpaceRatio('Chill'), layoutPattern: LAYOUT_PATTERNS.ISLANDS }
}

// ===== ENHANCED BOARD CREATION =====
export function createBoard(rows: number, cols: number, difficulty: Difficulty = 'Easy'): Tile[] {
    const config = DIFFICULTY_CONFIGS_LOCAL[difficulty] || DIFFICULTY_CONFIGS_LOCAL.Easy

    // For Easy and Medium modes, create fully populated boards without randomization
    if (config.emptySpaceRatio === 0) {
        const totalPositions = rows * cols

        // Ensure we have an even number of positions by making the last one empty if needed
        const tilePositions = totalPositions % 2 === 0 ? totalPositions : totalPositions - 1

        // Create positions for all tiles (no shuffling for consistent shape)
        const availablePositions: Position[] = []
        let positionCount = 0
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (positionCount < tilePositions) {
                    availablePositions.push({ x, y })
                    positionCount++
                }
            }
        }

        return createBoardFromPositions(availablePositions, rows, cols)
    }

    // Original logic for harder difficulties with empty spaces
    // Get layout pattern positions
    const patternFunc = LAYOUT_PATTERN_FUNCTIONS[config.layoutPattern] || LAYOUT_PATTERN_FUNCTIONS.CLASSIC
    let availablePositions = patternFunc(rows, cols)

    // Ensure the pattern itself has an even number of positions
    if (availablePositions.length % 2 !== 0) {
        availablePositions.pop()
    }

    // Calculate how many positions to remove (must result in even number)
    const emptyCount = Math.floor(availablePositions.length * config.emptySpaceRatio)
    const adjustedEmptyCount = emptyCount % 2 === 0 ? emptyCount : emptyCount + 1

    // Remove positions to create empty spaces, ensuring even number remains
    availablePositions = shuffle(availablePositions)
    const finalPositionCount = availablePositions.length - adjustedEmptyCount

    // Double-check we have an even number
    const actualPositionCount = finalPositionCount % 2 === 0 ? finalPositionCount : finalPositionCount - 1
    availablePositions = availablePositions.slice(0, actualPositionCount)

    return createBoardFromPositions(availablePositions, rows, cols)
}

// Helper function to create board from given positions
function createBoardFromPositions(availablePositions: Position[], rows: number, cols: number): Tile[] {
    // Generate emoji pairs
    const pairCount = availablePositions.length / 2
    const picks: string[] = []
    for (let i = 0; i < pairCount; i++) {
        picks.push(EMOJI[i % EMOJI.length])
    }
    const emojiPool = shuffle([...picks, ...picks])

    // Create the board with all positions (including empty ones)
    const board: Tile[] = []
    let emojiIndex = 0

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const hasPosition = availablePositions.some(pos => pos.x === x && pos.y === y)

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
                    matched: true, // Treated as matched so it's not clickable
                    x,
                    y,
                    isEmpty: true
                })
            }
        }
    }

    // Final validation for unpaired emojis
    const activeTiles = board.filter(t => !t.isEmpty && !t.matched)
    const emojiCounts: Record<string, number> = {}
    activeTiles.forEach(tile => {
        if (tile.emoji) {
            emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
        }
    })

    // Check for unpaired emojis (validation)
    const unpairedEmojis = Object.entries(emojiCounts).filter(([_emoji, count]) => count % 2 !== 0)
    if (unpairedEmojis.length > 0) {
        console.error('CRITICAL: Unpaired emojis detected!', unpairedEmojis)
        console.error('Active tiles:', activeTiles.length)
        console.error('Emoji counts:', emojiCounts)

        // Emergency fix: remove unpaired tiles
        unpairedEmojis.forEach(([emoji, count]) => {
            const tilesToRemove = count % 2
            let removed = 0
            for (let i = board.length - 1; i >= 0 && removed < tilesToRemove; i--) {
                if (board[i].emoji === emoji && !board[i].matched && !board[i].isEmpty) {
                    board[i].matched = true
                    board[i].isEmpty = true
                    board[i].emoji = null
                    removed++
                }
            }
        })
    }

    // Validate that at least one connectable pair exists
    return ensureConnectablePairs(board, rows, cols)
}

/**
 * Ensures the board has at least one connectable pair
 * If not, regenerates the board up to a maximum number of attempts
 */
function ensureConnectablePairs(board: Tile[], rows: number, cols: number, maxAttempts: number = 10): Tile[] {
    let attempts = 0
    let currentBoard = board

    while (attempts < maxAttempts) {
        if (hasConnectablePairs(currentBoard, rows, cols)) {
            return currentBoard
        }

        attempts++

        // Regenerate by reshuffling the emojis only (keep positions)
        currentBoard = regenerateBoardEmojis(currentBoard)
    }

    // If we still don't have connectable pairs after max attempts, 
    // force create a simple connectable pair
    console.warn('Max attempts reached, forcing connectable pair creation')
    return forceConnectablePair(currentBoard, rows, cols)
}

/**
 * Check if board has at least one connectable pair
 */
function hasConnectablePairs(board: Tile[], rows: number, cols: number): boolean {
    const unmatched = board.filter(t => !t.matched && !t.isEmpty)

    for (let i = 0; i < unmatched.length; i++) {
        for (let j = i + 1; j < unmatched.length; j++) {
            const tileA = unmatched[i]
            const tileB = unmatched[j]

            if (tileA.emoji === tileB.emoji) {
                // Check if these tiles can connect using pathfinding
                const pathResult = findPath(tileA, tileB, board, rows, cols)
                if (pathResult) {
                    return true // Found at least one connectable pair
                }
            }
        }
    }

    return false // No connectable pairs found
}

/**
 * Regenerate board by reshuffling emojis while keeping positions
 */
function regenerateBoardEmojis(board: Tile[]): Tile[] {
    const activeTiles = board.filter(t => !t.matched && !t.isEmpty)
    const emojis = activeTiles.map(t => t.emoji).filter(Boolean) as string[]
    const shuffledEmojis = shuffle(emojis)

    const newBoard = board.map(tile => ({ ...tile }))
    let emojiIndex = 0

    newBoard.forEach(tile => {
        if (!tile.matched && !tile.isEmpty && emojiIndex < shuffledEmojis.length) {
            tile.emoji = shuffledEmojis[emojiIndex++]
        }
    })

    return newBoard
}

/**
 * Force create at least one connectable pair by placing matching emojis in connectable positions
 */
function forceConnectablePair(board: Tile[], _rows: number, _cols: number): Tile[] {
    const activeTiles = board.filter(t => !t.matched && !t.isEmpty)
    if (activeTiles.length < 2) return board

    // Find two positions that can definitely connect (adjacent or in same row/column with clear path)
    for (let i = 0; i < activeTiles.length; i++) {
        for (let j = i + 1; j < activeTiles.length; j++) {
            const tileA = activeTiles[i]
            const tileB = activeTiles[j]

            // Check if these positions can connect (simple adjacency or clear line)
            const canConnect =
                // Adjacent tiles
                (Math.abs(tileA.x - tileB.x) === 1 && tileA.y === tileB.y) ||
                (Math.abs(tileA.y - tileB.y) === 1 && tileA.x === tileB.x) ||
                // Same row with potential clear path
                (tileA.y === tileB.y) ||
                // Same column with potential clear path
                (tileA.x === tileB.x)

            if (canConnect) {
                // Force these tiles to have the same emoji
                const emoji = tileA.emoji || '🐶' // Use existing emoji or default
                const boardTileA = board.find(t => t.id === tileA.id)
                const boardTileB = board.find(t => t.id === tileB.id)

                if (boardTileA && boardTileB) {
                    boardTileA.emoji = emoji
                    boardTileB.emoji = emoji
                    return board
                }
            }
        }
    }

    return board
}

// ===== ENHANCED BOARD SHUFFLING =====
export function shuffleBoard(board: Tile[], _rows: number, _cols: number): Tile[] {
    // CRITICAL: Only shuffle emoji types, never modify board structure
    const newBoard = board.map(tile => ({ ...tile })) // Deep copy

    // Get only the active (non-empty) tiles that aren't matched
    const activeTiles = newBoard.filter(t => !t.matched && !t.isEmpty)

    if (activeTiles.length === 0) return newBoard

    // Collect emoji types and shuffle them
    const emojis = activeTiles.map(t => t.emoji).filter(Boolean) as string[]
    const shuffledEmojis = shuffle(emojis)

    // Apply shuffled emojis to the EXACT same tile positions
    // Empty spaces and matched tiles remain completely unchanged
    let emojiIndex = 0
    for (const tile of activeTiles) {
        if (emojiIndex < shuffledEmojis.length) {
            // Only modify the emoji property, everything else stays the same
            tile.emoji = shuffledEmojis[emojiIndex++]
        }
    }

    // CRITICAL: Validate pairing integrity after shuffle
    const finalActiveTiles = newBoard.filter(t => !t.matched && !t.isEmpty)
    const emojiCounts: Record<string, number> = {}

    finalActiveTiles.forEach(tile => {
        if (tile.emoji) {
            emojiCounts[tile.emoji] = (emojiCounts[tile.emoji] || 0) + 1
        }
    })

    // Ensure all emojis have even counts for pairing
    const unpairedEmojis = Object.entries(emojiCounts).filter(([_, count]) => count % 2 !== 0)
    if (unpairedEmojis.length > 0) {
        // Emergency fix: mark extra tiles as matched to ensure pairing
        unpairedEmojis.forEach(([emoji, count]) => {
            const oddCount = count % 2
            const tilesWithEmoji = finalActiveTiles.filter(t => t.emoji === emoji)

            // Mark the last tile(s) as matched to fix pairing
            for (let i = 0; i < oddCount; i++) {
                if (tilesWithEmoji[i]) {
                    tilesWithEmoji[i].matched = true
                }
            }
        })
    }

    // Return board with identical structure and guaranteed pairing integrity
    return newBoard
}

// ===== ROTATION HELPER FUNCTIONS =====

/**
 * Rotates tiles by circular shifting entire rows or columns
 * @param tiles - Array of tiles to rotate
 * @param rows - Number of rows in the board
 * @param cols - Number of columns in the board
 * @param type - Type of rotation: 'row' or 'col'
 * @returns New array of rotated tiles
 */
export function rotateTiles(tiles: Tile[], rows: number, cols: number, type: 'row' | 'col'): Tile[] {
    console.log(`rotateTiles called: ${type} rotation with ${tiles.length} tiles`)

    // Create a deep copy of all tiles
    const rotatedTiles = tiles.map(tile => ({ ...tile }))

    if (type === 'row') {
        // Row rotation: move bottom row to top (circular shift down)
        console.log('Circular row rotation: bottom row moves to top')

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

        console.log('Circular row rotation completed')
        return result

    } else {
        // Column rotation: move rightmost column to left (circular shift right)
        console.log('Circular column rotation: rightmost column moves to left')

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

        console.log('Circular column rotation completed')
        return result
    }
}

// Legacy functions for backward compatibility
export function rotateRow(board: Tile[], rows: number, cols: number): Tile[] {
    return rotateTiles(board, rows, cols, 'row')
}

export function rotateCol(board: Tile[], rows: number, cols: number): Tile[] {
    return rotateTiles(board, rows, cols, 'col')
}
