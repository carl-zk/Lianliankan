// ===== MULTIPLAYER GAME LOGIC =====

export interface Player {
    id: string
    name: string
    score: number
    isReady: boolean
    isConnected: boolean
}

export interface MultiplayerGameState {
    players: Player[]
    currentTurn: string
    gameStarted: boolean
    gameEnded: boolean
    winner?: string
}

/**
 * Create a new multiplayer game state
 * @returns Initial multiplayer game state
 */
export function createMultiplayerGame(): MultiplayerGameState {
    return {
        players: [],
        currentTurn: '',
        gameStarted: false,
        gameEnded: false
    }
}

/**
 * Add a player to the game
 * @param gameState - Current game state
 * @param player - Player to add
 * @returns Updated game state
 */
export function addPlayer(gameState: MultiplayerGameState, player: Omit<Player, 'score' | 'isReady'>): MultiplayerGameState {
    const newPlayer: Player = {
        ...player,
        score: 0,
        isReady: false
    }

    return {
        ...gameState,
        players: [...gameState.players, newPlayer]
    }
}

/**
 * Remove a player from the game
 * @param gameState - Current game state
 * @param playerId - ID of player to remove
 * @returns Updated game state
 */
export function removePlayer(gameState: MultiplayerGameState, playerId: string): MultiplayerGameState {
    return {
        ...gameState,
        players: gameState.players.filter(p => p.id !== playerId)
    }
}

/**
 * Update player score
 * @param gameState - Current game state
 * @param playerId - Player ID
 * @param scoreToAdd - Score to add
 * @returns Updated game state
 */
export function updatePlayerScore(gameState: MultiplayerGameState, playerId: string, scoreToAdd: number): MultiplayerGameState {
    return {
        ...gameState,
        players: gameState.players.map(player =>
            player.id === playerId
                ? { ...player, score: player.score + scoreToAdd }
                : player
        )
    }
}

/**
 * Set player ready status
 * @param gameState - Current game state
 * @param playerId - Player ID
 * @param isReady - Ready status
 * @returns Updated game state
 */
export function setPlayerReady(gameState: MultiplayerGameState, playerId: string, isReady: boolean): MultiplayerGameState {
    return {
        ...gameState,
        players: gameState.players.map(player =>
            player.id === playerId
                ? { ...player, isReady }
                : player
        )
    }
}

/**
 * Check if all players are ready
 * @param gameState - Current game state
 * @returns True if all players are ready
 */
export function allPlayersReady(gameState: MultiplayerGameState): boolean {
    return gameState.players.length > 0 && gameState.players.every(p => p.isReady)
}

/**
 * Start the multiplayer game
 * @param gameState - Current game state
 * @returns Updated game state with game started
 */
export function startGame(gameState: MultiplayerGameState): MultiplayerGameState {
    if (!allPlayersReady(gameState)) {
        throw new Error('Cannot start game: not all players are ready')
    }

    return {
        ...gameState,
        gameStarted: true,
        currentTurn: gameState.players[0]?.id || ''
    }
}

/**
 * End the multiplayer game and determine winner
 * @param gameState - Current game state
 * @returns Updated game state with game ended and winner
 */
export function endGame(gameState: MultiplayerGameState): MultiplayerGameState {
    const winner = gameState.players.reduce((prev, current) =>
        prev.score > current.score ? prev : current
    )

    return {
        ...gameState,
        gameEnded: true,
        winner: winner.id
    }
}
