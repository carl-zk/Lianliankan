import { useState } from 'react'
import Menu from './pages/Menu.js'
import Game from './pages/Game'
import { GameSettings } from './types/game'

type Route = 'menu' | 'game'

export default function App() {
    const [route, setRoute] = useState<Route>('menu')
    const [settings, setSettings] = useState<GameSettings | null>(null)

    const handleStart = (gameSettings: GameSettings) => {
        setSettings(gameSettings)
        setRoute('game')
    }

    const handleExit = () => {
        setRoute('menu')
    }

    return (
        <div className="app-container">
            <div className="header">
                <h1>Lianliankan Deluxe</h1>
            </div>
            {route === 'menu' && <Menu onStart={handleStart} />}
            {route === 'game' && settings && (
                <Game settings={settings} onExit={handleExit} />
            )}
        </div>
    )
}
