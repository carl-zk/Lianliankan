import { useState, useEffect, useCallback, useRef } from 'react'

interface UseTimerReturn {
    timeLeft: number
    isRunning: boolean
    start: () => void
    pause: () => void
    reset: (newTime?: number) => void
    addTime: (seconds: number) => void
}

/**
 * Custom hook for managing a countdown timer
 * @param initialTime - Initial time in seconds
 * @param onTimeUp - Callback when timer reaches zero
 * @returns Timer state and controls
 */
export function useTimer(initialTime: number, onTimeUp?: () => void): UseTimerReturn {
    const [timeLeft, setTimeLeft] = useState<number>(initialTime)
    const [isRunning, setIsRunning] = useState<boolean>(false)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)
    const onTimeUpRef = useRef(onTimeUp)

    // Update callback ref when it changes
    useEffect(() => {
        onTimeUpRef.current = onTimeUp
    }, [onTimeUp])

    const start = useCallback(() => {
        setIsRunning(true)
    }, [])

    const pause = useCallback(() => {
        setIsRunning(false)
    }, [])

    const reset = useCallback((newTime?: number) => {
        setIsRunning(false)
        setTimeLeft(newTime ?? initialTime)
    }, [initialTime])

    const addTime = useCallback((seconds: number) => {
        setTimeLeft(prev => Math.max(0, prev + seconds))
    }, [])

    // Timer effect
    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    const newTime = prev - 1
                    if (newTime <= 0) {
                        setIsRunning(false)
                        if (onTimeUpRef.current) {
                            onTimeUpRef.current()
                        }
                        return 0
                    }
                    return newTime
                })
            }, 1000)
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [isRunning, timeLeft])

    return {
        timeLeft,
        isRunning,
        start,
        pause,
        reset,
        addTime
    }
}
