
interface HintButtonProps {
    onClick: () => void
    compact?: boolean
}

export default function HintButton({ onClick, compact = false }: HintButtonProps) {
    const buttonClass = `game-action-btn hint-btn ${compact ? 'compact' : ''}`

    return (
        <button onClick={onClick} className={buttonClass}>
            <span className="btn-icon">💡</span>
            <span className="btn-text">Hint</span>
            <div className="btn-glow"></div>
        </button>
    )
}
