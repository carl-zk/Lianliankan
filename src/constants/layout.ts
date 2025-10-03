// ===== LAYOUT CONSTANTS =====
// Shared constants for consistent tile and board sizing

export const TILE_SIZE = 80 // pixels
export const GAP_SIZE = 8   // pixels (must match CSS .board gap)
export const CONTAINER_PADDING = 20 // pixels (must match CSS .game-board-container padding)

// Helper function to calculate board dimensions
export const calculateBoardDimensions = (rows: number, cols: number) => {
    const width = cols * TILE_SIZE + (cols - 1) * GAP_SIZE
    const height = rows * TILE_SIZE + (rows - 1) * GAP_SIZE
    return { width, height }
}

// Helper function to get tile center position
export const getTileCenter = (x: number, y: number) => {
    // Round to ensure pixel-perfect positioning for crisp lines
    const px = Math.round(x * (TILE_SIZE + GAP_SIZE) + TILE_SIZE / 2)
    const py = Math.round(y * (TILE_SIZE + GAP_SIZE) + TILE_SIZE / 2)
    return { px, py }
}
