import { TimerBarProps } from '../types/components'

export default function TimerBar({ timeLeft, timeLimit }: TimerBarProps) {
    const pct = timeLimit > 0 ? Math.max(0, Math.min(1, timeLeft / timeLimit)) * 100 : 100

    // Format time for display
    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60
    const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`

    // Determine color state
    const colorClass = pct > 50 ? '' : pct > 20 ? 'warning' : 'danger'

    return (
        <div className={`timer-wrapper ${colorClass}`}>
            {/* Digital Counter */}
            <div className="timer-counter">
                {formattedTime}
            </div>

            {/* Progress Bar */}
            <div className="timer-progress-bar">
                <div
                    className={`timer-progress-fill ${colorClass}`}
                    style={{
                        width: pct + '%',
                        transition: 'width 0.3s ease'
                    }}
                />
            </div>
        </div>
    )
}
