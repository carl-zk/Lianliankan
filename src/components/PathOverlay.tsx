import { TILE_SIZE, GAP_SIZE, CONTAINER_PADDING } from '../constants/layout'
import { PathOverlayProps } from '../types/components'

export default function PathOverlay({ path, rows, cols, modeClasses = '' }: PathOverlayProps) {
    if (!path || path.length < 2) return null

    // Determine tile size based on mode classes
    const tileSize = modeClasses.includes('small-tiles') ? 60 : TILE_SIZE

    const boardCols = cols ?? Math.max(...path.map(p => p.x)) + 1
    const boardRows = rows ?? Math.max(...path.map(p => p.y)) + 1

    // Calculate actual board dimensions including gaps
    const svgWidth = boardCols * tileSize + (boardCols - 1) * GAP_SIZE
    const svgHeight = boardRows * tileSize + (boardRows - 1) * GAP_SIZE

    // Helper function to get the tile center position with dynamic tile size
    // Since tiles are created and rendered in row-major order,
    // logical coordinates (x,y) match CSS grid positions directly
    const getActualTilePosition = (targetX: number, targetY: number) => {
        // Small offset to better align with emoji visual center
        // Emojis tend to have slight baseline offset
        const emojiOffset = tileSize === 60 ? 1 : 0 // 1px offset for small tiles
        const px = Math.round(targetX * (tileSize + GAP_SIZE) + tileSize / 2 + emojiOffset)
        const py = Math.round(targetY * (tileSize + GAP_SIZE) + tileSize / 2 + emojiOffset)
        return { px, py }
    }

    // Process path points to ensure straight lines
    const processedPoints: string[] = []

    for (let i = 0; i < path.length; i++) {
        const p = path[i]
        let px: number, py: number

        // Handle edge cases for points outside the board
        const emojiOffset = tileSize === 60 ? 1 : 0 // Same offset as tile centers
        if (p.x === -1) {
            // Left edge - extend horizontally from the board edge
            px = Math.round(-GAP_SIZE / 2)
            py = Math.round(p.y * (tileSize + GAP_SIZE) + tileSize / 2 + emojiOffset)
        } else if (p.x === boardCols) {
            // Right edge - extend horizontally from the board edge
            px = Math.round(boardCols * (tileSize + GAP_SIZE) - GAP_SIZE / 2)
            py = Math.round(p.y * (tileSize + GAP_SIZE) + tileSize / 2 + emojiOffset)
        } else if (p.y === -1) {
            // Top edge - extend vertically from the board edge
            px = Math.round(p.x * (tileSize + GAP_SIZE) + tileSize / 2 + emojiOffset)
            py = Math.round(-GAP_SIZE / 2)
        } else if (p.y === boardRows) {
            // Bottom edge - extend vertically from the board edge
            px = Math.round(p.x * (tileSize + GAP_SIZE) + tileSize / 2 + emojiOffset)
            py = Math.round(boardRows * (tileSize + GAP_SIZE) - GAP_SIZE / 2)
        } else {
            // Normal tile position - get center of the tile
            const actualPosition = getActualTilePosition(p.x, p.y)
            px = actualPosition.px
            py = actualPosition.py
        }

        // Ensure straight lines by snapping to grid
        if (i > 0) {
            const prevPoint = processedPoints[i - 1].split(',').map(Number)
            const [prevPx, prevPy] = prevPoint

            // If this should be a horizontal line, keep Y the same
            if (Math.abs(px - prevPx) > Math.abs(py - prevPy)) {
                py = prevPy
            }
            // If this should be a vertical line, keep X the same
            else if (Math.abs(py - prevPy) > Math.abs(px - prevPx)) {
                px = prevPx
            }
        }

        processedPoints.push(`${px},${py}`)
    }

    const points = processedPoints.join(' ')

    return (
        <svg
            className="path-overlay"
            width={svgWidth}
            height={svgHeight}
            style={{
                position: 'absolute',
                left: `${CONTAINER_PADDING}px`, // Account for game-board-container padding
                top: `${CONTAINER_PADDING}px`,  // Account for game-board-container padding
                pointerEvents: 'none',
                overflow: 'visible'
            }}
        >
            <polyline
                points={points}
                stroke="gold"
                strokeWidth="4"
                fill="none"
                strokeLinejoin="miter"
                strokeLinecap="square"
                style={{
                    filter: 'drop-shadow(0 0 8px gold)',
                    strokeDasharray: 1000,
                    strokeDashoffset: 1000,
                    animation: 'drawline 1.0s forwards, pathGlow 1.5s ease-in-out',
                    shapeRendering: 'crispEdges'
                }}
            />
        </svg>
    )
}
