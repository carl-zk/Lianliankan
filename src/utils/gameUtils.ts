import { Tile } from '../types/game'
import { findPath } from '../game/pathfinding'

/**
 * Check if there are any connectable pairs on the board
 */
export async function checkForConnectablePairs(
    boardTiles: Tile[],
    rows: number,
    cols: number
): Promise<boolean> {
    const unmatched = boardTiles.filter(t => !t.matched && !t.isEmpty)

    // Process in chunks to avoid blocking the UI
    const chunkSize = 10
    for (let i = 0; i < unmatched.length; i += chunkSize) {
        const chunk = unmatched.slice(i, Math.min(i + chunkSize, unmatched.length))

        for (const tileA of chunk) {
            for (let j = i + chunk.indexOf(tileA) + 1; j < unmatched.length; j++) {
                const tileB = unmatched[j]
                if (tileA.emoji === tileB.emoji) {
                    const pathResult = findPath(tileA, tileB, boardTiles, rows, cols)
                    if (pathResult) {
                        return true // Found at least one connectable pair
                    }
                }
            }
        }

        // Yield control back to the browser every chunk
        if (i + chunkSize < unmatched.length) {
            await new Promise(resolve => setTimeout(resolve, 0))
        }
    }
    return false // No connectable pairs found
}

/**
 * Find a random connectable pair on the board
 */
export async function findConnectablePair(
    boardTiles: Tile[],
    rows: number,
    cols: number,
    excludePairs?: Set<string>
): Promise<{ tileA: Tile; tileB: Tile } | null> {
    const unmatched = boardTiles.filter(t => !t.matched && !t.isEmpty)

    // Create a function to generate a unique pair key
    const getPairKey = (tileA: Tile, tileB: Tile) => {
        const ids = [tileA.id, tileB.id].sort()
        return `${ids[0]}-${ids[1]}`
    }

    // Process in chunks to avoid blocking the UI
    const chunkSize = 10
    for (let i = 0; i < unmatched.length; i += chunkSize) {
        const chunk = unmatched.slice(i, Math.min(i + chunkSize, unmatched.length))

        for (const tileA of chunk) {
            for (let j = i + chunk.indexOf(tileA) + 1; j < unmatched.length; j++) {
                const tileB = unmatched[j]
                if (tileA.emoji === tileB.emoji) {
                    const pairKey = getPairKey(tileA, tileB)

                    // Skip if this pair should be excluded
                    if (excludePairs?.has(pairKey)) {
                        continue
                    }

                    const pathResult = findPath(tileA, tileB, boardTiles, rows, cols)
                    if (pathResult) {
                        return { tileA, tileB }
                    }
                }
            }
        }

        // Yield control back to the browser every chunk
        if (i + chunkSize < unmatched.length) {
            await new Promise(resolve => setTimeout(resolve, 0))
        }
    }
    return null
}

/**
 * Find a hint pair (same as findConnectablePair but returns tile IDs)
 */
export async function findHintPair(
    boardTiles: Tile[],
    rows: number,
    cols: number
): Promise<number[] | null> {
    const pair = await findConnectablePair(boardTiles, rows, cols)
    return pair ? [pair.tileA.id, pair.tileB.id] : null
}