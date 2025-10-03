// ===== LOCAL STORAGE UTILITIES =====

/**
 * Get an item from localStorage with JSON parsing
 * @param key - Storage key
 * @param defaultValue - Default value if key doesn't exist
 * @returns Parsed value or default
 */
export function getStorageItem<T>(key: string, defaultValue: T): T {
    try {
        const item = localStorage.getItem(key)
        return item ? JSON.parse(item) : defaultValue
    } catch (error) {
        console.warn(`Failed to parse localStorage item "${key}":`, error)
        return defaultValue
    }
}

/**
 * Set an item in localStorage with JSON stringification
 * @param key - Storage key
 * @param value - Value to store
 */
export function setStorageItem<T>(key: string, value: T): void {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
        console.warn(`Failed to set localStorage item "${key}":`, error)
    }
}

/**
 * Remove an item from localStorage
 * @param key - Storage key
 */
export function removeStorageItem(key: string): void {
    try {
        localStorage.removeItem(key)
    } catch (error) {
        console.warn(`Failed to remove localStorage item "${key}":`, error)
    }
}

/**
 * Check if localStorage is available
 * @returns True if localStorage is available
 */
export function isStorageAvailable(): boolean {
    try {
        const test = '__storage_test__'
        localStorage.setItem(test, test)
        localStorage.removeItem(test)
        return true
    } catch {
        return false
    }
}

// ===== LEADERBOARD UTILITIES =====

interface LeaderboardEntry {
    score: number
    time: number
    date: string
    mode?: string
    difficulty?: string
}

/**
 * Save a leaderboard entry
 * @param key - Leaderboard key
 * @param entry - Entry to save
 */
export function saveLeaderboard(key: string, entry: LeaderboardEntry): void {
    const raw = localStorage.getItem('ll_leaderboard_' + key)
    const arr: LeaderboardEntry[] = raw ? JSON.parse(raw) : []
    arr.push(entry)
    localStorage.setItem('ll_leaderboard_' + key, JSON.stringify(arr.slice(-50)))
}

/**
 * Load leaderboard entries
 * @param key - Leaderboard key
 * @returns Array of leaderboard entries
 */
export function loadLeaderboard(key: string): LeaderboardEntry[] {
    const raw = localStorage.getItem('ll_leaderboard_' + key)
    return raw ? JSON.parse(raw) : []
}
