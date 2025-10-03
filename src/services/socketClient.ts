import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

/**
 * Initialize socket connection
 * @param url - Socket server URL
 * @returns Socket instance
 */
export function initSocket(url: string = 'http://localhost:3001'): Socket {
    if (!socket) {
        socket = io(url)
    }
    return socket
}

/**
 * Get current socket instance
 * @returns Socket instance or null
 */
export function getSocket(): Socket | null {
    return socket
}

/**
 * Disconnect socket
 */
export function disconnectSocket(): void {
    if (socket) {
        socket.disconnect()
        socket = null
    }
}

export default { initSocket, getSocket, disconnectSocket }
