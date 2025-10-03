import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { initSocket, disconnectSocket } from '../services/socketClient'

interface UseSocketReturn {
    socket: Socket | null
    isConnected: boolean
    error: string | null
}

/**
 * Custom hook for managing socket connection
 * @param url - Socket server URL
 * @param autoConnect - Whether to auto-connect on mount
 * @returns Socket connection state and instance
 */
export default function useSocket(url?: string, autoConnect: boolean = false): UseSocketReturn {
    const [isConnected, setIsConnected] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)
    const socketRef = useRef<Socket | null>(null)

    useEffect(() => {
        if (autoConnect) {
            try {
                socketRef.current = initSocket(url)

                socketRef.current.on('connect', () => {
                    setIsConnected(true)
                    setError(null)
                })

                socketRef.current.on('disconnect', () => {
                    setIsConnected(false)
                })

                socketRef.current.on('connect_error', (err: Error) => {
                    setError(err.message)
                    setIsConnected(false)
                })
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Socket connection failed')
            }
        }

        return () => {
            if (socketRef.current) {
                disconnectSocket()
                socketRef.current = null
                setIsConnected(false)
            }
        }
    }, [url, autoConnect])

    return {
        socket: socketRef.current,
        isConnected,
        error
    }
}
