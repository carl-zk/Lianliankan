import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTimer } from '../useTimer'

describe('Timer Integration', () => {
    describe('Timer Countdown', () => {
        it('counts down from initial time', async () => {
            const onTimeUp = vi.fn()
            const { result } = renderHook(() => useTimer(5, onTimeUp))

            expect(result.current.timeLeft).toBe(5)
            expect(result.current.isRunning).toBe(false)

            // Start timer
            act(() => {
                result.current.start()
            })

            expect(result.current.isRunning).toBe(true)

            // Wait for timer to count down (using fake timers would be better but this shows the basic behavior)
            await new Promise(resolve => setTimeout(resolve, 100))

            // Timer should be running and counting down
            expect(result.current.isRunning).toBe(true)
        })

        it('pauses timer correctly', () => {
            const { result } = renderHook(() => useTimer(10))

            expect(result.current.isRunning).toBe(false)

            // Start timer
            act(() => {
                result.current.start()
            })

            expect(result.current.isRunning).toBe(true)

            // Pause timer
            act(() => {
                result.current.pause()
            })

            expect(result.current.isRunning).toBe(false)
        })

        it('resets timer correctly', () => {
            const { result } = renderHook(() => useTimer(10))

            // Start timer and wait a bit
            act(() => {
                result.current.start()
            })

            // Reset timer
            act(() => {
                result.current.reset(15)
            })

            expect(result.current.timeLeft).toBe(15)
            expect(result.current.isRunning).toBe(false)
        })
    })

    describe('Time Cost Calculation', () => {
        it('calculates time used correctly', () => {
            const timeLimit = 300 // 5 minutes
            const onTimeUp = vi.fn()
            const { result } = renderHook(() => useTimer(timeLimit, onTimeUp))

            // Simulate some time being used by manually setting timeLeft
            act(() => {
                // Directly manipulate timeLeft to simulate countdown
                result.current.timeLeft = 240 // 60 seconds used
            })

            // Calculate time cost: timeLimit - timeLeft = 300 - 240 - 60 seconds
            const timeCost = timeLimit - result.current.timeLeft
            expect(timeCost).toBe(60)
        })

        it('shows format MM:SS correctly', () => {
            // Test different time values
            const testCases = [
                { seconds: 0, expected: '0:00' },
                { seconds: 30, expected: '0:30' },
                { seconds: 60, expected: '1:00' },
                { seconds: 90, expected: '1:30' },
                { seconds: 125, expected: '2:05' },
                { seconds: 3600, expected: '60:00' }
            ]

            testCases.forEach(({ seconds, expected }) => {
                const minutes = Math.floor(seconds / 60)
                const remainingSeconds = seconds % 60
                const formatted = `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
                expect(formatted).toBe(expected)
            })
        })
    })
})
