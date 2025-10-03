import { AutoConnectButtonProps } from '../types/components'

export default function AutoConnectButton({ onClick, disabled = false, isActive = false, compact = false }: AutoConnectButtonProps & { compact?: boolean }) {
    const buttonClass = `game-action-btn auto-connect-btn ${disabled ? 'disabled' : ''} ${isActive ? 'active' : ''} ${compact ? 'compact' : ''}`
    const title = isActive
        ? "Stop Auto Connect - Click to stop continuous auto-connecting"
        : "Auto Connect - Click to start continuous auto-connecting"
    const icon = isActive ? "⏹️" : "⚡"
    const text = compact ? (isActive ? "Stop" : "Auto") : (isActive ? "Stop" : "Auto")

    const handleClick = () => {
        if (onClick && !disabled) {
            onClick()
        }
    }

    return (
        <button
            onClick={handleClick}
            className={buttonClass}
            disabled={disabled}
            title={title}
        >
            <div className="btn-glow"></div>
            <span className="btn-icon">{icon}</span>
            <span className="btn-text">{text}</span>
        </button>
    )
}
