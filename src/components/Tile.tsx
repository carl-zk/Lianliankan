import { TileProps } from '../types/components'

export default function Tile({
    tile,
    onClick,
    isSelected = false,
    highlight = false
}: TileProps) {
    // Calculate emoji font size based on tile size
    // Default font size for 80px tiles, smaller for 60px tiles
    const emojiFontSize = 28
    // Build CSS classes for tile states
    const tileClasses = [
        'tile',
        tile.matched ? 'matched' : '',
        tile.isEmpty ? 'empty' : '',
        isSelected ? 'selected' : '',
        highlight ? 'hint' : ''
    ].filter(Boolean).join(' ')

    // Don't render anything for empty spaces
    if (tile.isEmpty) {
        return <div className={tileClasses} />
    }

    return (
        <button
            className={tileClasses}
            onClick={onClick}
            disabled={tile.matched}
            aria-label={`Tile with ${tile.emoji || 'no emoji'}`}
        >
            {tile.emoji && (
                <span style={{ fontSize: emojiFontSize }}>
                    {tile.emoji}
                </span>
            )}
        </button>
    )
}
