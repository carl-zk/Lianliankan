import { useMemo } from 'react'
import Tile from './Tile'
import { TILE_SIZE } from '../constants/layout.js'
import { GameBoardProps } from '../types/components'

export default function GameBoard({
    rows,
    cols,
    tiles,
    onClick,
    selected,
    hintTiles = [],
    modeClasses = ''
}: GameBoardProps) {
    // Determine tile size based on mode classes
    const tileSize = useMemo(() => {
        return modeClasses.includes('small-tiles') ? 60 : TILE_SIZE
    }, [modeClasses])

    // Memoize board dimensions calculation with dynamic tile size
    const boardDimensions = useMemo(() => {
        const gapSize = 8 // CSS gap size
        const width = cols * tileSize + (cols - 1) * gapSize
        const height = rows * tileSize + (rows - 1) * gapSize
        return { width, height }
    }, [rows, cols, tileSize])

    // Memoize board style to prevent recreation on every render
    const boardStyle = useMemo(() => ({
        gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
        gridTemplateRows: `repeat(${rows}, ${tileSize}px)`,
        width: `${boardDimensions.width}px`,
        height: `${boardDimensions.height}px`
    }), [cols, rows, tileSize, boardDimensions])

    // Memoize hint tiles set for faster lookups
    const hintTilesSet = useMemo(() => new Set(hintTiles), [hintTiles])

    return (
        <div className="board" style={boardStyle}>
            {tiles.map(t => (
                <Tile
                    key={t.id}
                    tile={t}
                    onClick={() => onClick(t)}
                    isSelected={selected?.id === t.id}
                    highlight={hintTilesSet.has(t.id)}
                />
            ))}
        </div>
    )
}
