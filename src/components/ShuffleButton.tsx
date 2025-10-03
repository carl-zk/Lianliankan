
interface ShuffleButtonProps {
    onClick: () => void
    compact?: boolean
}

export default function ShuffleButton({ onClick, compact = false }: ShuffleButtonProps) {
    const buttonClass = `game-action-btn shuffle-btn ${compact ? 'compact' : ''}`

    return (
        <button onClick={onClick} className={buttonClass}>
            <span className="btn-icon">🔀</span>
            <span className="btn-text">Shuffle</span>
            <div className="btn-glow"></div>
        </button>
    )
}
