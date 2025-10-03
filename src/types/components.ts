// ===== COMPONENT TYPE DEFINITIONS =====

import { ReactNode } from 'react'
import { Tile, GameSettings } from './game'

export interface TileProps {
    tile: Tile
    onClick: () => void
    isSelected?: boolean
    highlight?: boolean
}

export interface GameBoardProps {
    rows: number
    cols: number
    tiles: Tile[]
    onClick: (tile: Tile) => void
    selected: Tile | null
    hintTiles?: number[]
    modeClasses?: string
}

export interface PathOverlayProps {
    path: Array<{ x: number; y: number }> | null
    rows: number
    cols: number
    tiles?: Tile[]
    modeClasses?: string
}

export interface ButtonProps {
    children: ReactNode
    onClick?: () => void
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline'
    size?: 'small' | 'medium' | 'large'
    disabled?: boolean
    className?: string
}

export interface HeaderProps {
    title?: string
    subtitle?: string
    children?: ReactNode
    className?: string
}

export interface GameProps {
    settings: GameSettings
    onExit: () => void
}

export interface MenuProps {
    onStart: (settings: GameSettings) => void
}

export interface TimerBarProps {
    timeLeft: number
    timeLimit: number
}

export interface AutoConnectButtonProps {
    onClick: () => void
    disabled?: boolean
    isActive?: boolean
}