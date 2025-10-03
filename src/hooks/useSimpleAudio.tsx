import React, { useRef, useCallback, useState, useEffect, useMemo } from 'react'

interface AudioFiles {
    [key: string]: string
}

interface SimpleAudioManager {
    play: (soundName: string) => void
    playBGM: (loop?: boolean) => void
    pauseBGM: () => void
    stopBGM: () => void
    resetBGM: () => void
    setVolume: (volume: number) => void
    setBGMVolume: (volume: number) => void
    getVolume: () => number
    getBGMVolume: () => number
    isPlaying: () => boolean
    loadCustomBGM: (file: File) => Promise<void>
    getCurrentBGMSource: () => string
    testAudio: () => void
    preload: () => void
    bgmAudioElement: React.ReactElement
}

const defaultSounds: AudioFiles = {
    click: '/sounds/click.wav',
    match: '/sounds/match.wav',
    hint: '/sounds/hint.wav',
    win: '/sounds/win.wav',
    bgm: '/sounds/bgm.mp3'
}

export function useSimpleAudio(sounds: AudioFiles = defaultSounds, initialVolume: number = 0.1): SimpleAudioManager {
    // Audio elements for sound effects
    const sfxAudioRefs = useRef<{ [key: string]: HTMLAudioElement }>({})

    // Background music
    const bgmAudioRef = useRef<HTMLAudioElement>(null)

    // State
    const volumeRef = useRef<number>(initialVolume)
    const bgmVolumeRef = useRef<number>(0.1)
    const currentBGMSourceRef = useRef<string>(sounds.bgm)
    const [userInteracted, setUserInteracted] = useState(false)

    // Handle user interaction for autoplay policies
    useEffect(() => {
        const handleUserInteraction = () => {
            setUserInteracted(true)
            console.log('User interaction detected - audio should now be allowed')
        }

        const events = ['click', 'keydown', 'touchstart', 'mousedown']
        events.forEach(event => {
            document.addEventListener(event, handleUserInteraction, { once: true, passive: true })
        })

        return () => {
            events.forEach(event => {
                document.removeEventListener(event, handleUserInteraction)
            })
        }
    }, [])

    // Preload sound effects
    const preload = useCallback(() => {
        Object.entries(sounds).forEach(([name, src]) => {
            if (name === 'bgm') return // Handle BGM separately

            if (!sfxAudioRefs.current[name]) {
                const audio = new Audio()
                audio.src = src
                audio.volume = volumeRef.current
                audio.preload = 'auto'

                audio.addEventListener('error', (e) => {
                    console.error(`Failed to load SFX "${name}":`, e)
                })

                sfxAudioRefs.current[name] = audio
            }
        })
    }, [sounds])

    // Play sound effect
    const play = useCallback((soundName: string) => {
        const audio = sfxAudioRefs.current[soundName]
        if (audio) {
            audio.currentTime = 0
            audio.play().catch(error => {
                console.warn(`Failed to play SFX "${soundName}":`, error)
            })
        }
    }, [])

    // Background music controls
    const playBGM = useCallback(async () => {
        if (!userInteracted) {
            console.warn('Audio blocked: No user interaction detected yet')
            return
        }

        const audio = bgmAudioRef.current
        if (!audio) return

        if (!audio.paused) {
            console.log('BGM is already playing, skipping request')
            return
        }

        console.log('Starting background music...')
        try {
            await audio.play()
            console.log('Background music started successfully')
        } catch (err) {
            console.error('Failed to play background music:', err)
        }
    }, [userInteracted])

    const pauseBGM = useCallback(() => {
        const audio = bgmAudioRef.current
        if (!audio) return

        audio.pause()
        console.log('Background music paused')
    }, [])

    const stopBGM = useCallback(() => {
        const audio = bgmAudioRef.current
        if (!audio) return

        audio.pause()
        console.log('Background music stopped')
    }, [])

    const resetBGM = useCallback(() => {
        const audio = bgmAudioRef.current
        if (!audio) return

        audio.pause()
        audio.currentTime = 0
        console.log('Background music reset')
    }, [])

    // Volume controls
    const setVolume = useCallback((volume: number) => {
        volumeRef.current = Math.max(0, Math.min(1, volume))
        Object.values(sfxAudioRefs.current).forEach(audio => {
            audio.volume = volumeRef.current
        })
    }, [])

    const setBGMVolume = useCallback((volume: number) => {
        bgmVolumeRef.current = Math.max(0, Math.min(1, volume))
        const audio = bgmAudioRef.current
        if (audio) {
            audio.volume = bgmVolumeRef.current
        }
    }, [])

    const getVolume = useCallback(() => volumeRef.current, [])
    const getBGMVolume = useCallback(() => bgmVolumeRef.current, [])
    const isPlaying = useCallback(() => {
        const audio = bgmAudioRef.current
        return audio ? !audio.paused : false
    }, [])

    // Load custom background music
    const loadCustomBGM = useCallback(async (file: File): Promise<void> => {
        // Validate file type
        const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a']
        if (!validTypes.includes(file.type)) {
            throw new Error('Unsupported audio format. Please use MP3, WAV, OGG, or M4A files.')
        }

        // Validate file size (max 50MB)
        const maxSize = 50 * 1024 * 1024 // 50MB
        if (file.size > maxSize) {
            throw new Error('File too large. Please use files smaller than 50MB.')
        }

        // Create object URL
        const objectURL = URL.createObjectURL(file)
        console.log('Loading custom BGM:', file.name)

        // Update source
        currentBGMSourceRef.current = objectURL
        const audio = bgmAudioRef.current
        if (audio) {
            audio.src = objectURL
            audio.load()
        }

        console.log('Custom background music loaded successfully:', file.name)
    }, [])

    const getCurrentBGMSource = useCallback(() => {
        return currentBGMSourceRef.current
    }, [])

    const testAudio = useCallback(() => {
        console.log('Testing audio system...')
        play('click')
    }, [play])

    // Initialize BGM volume when audio element is ready
    useEffect(() => {
        const audio = bgmAudioRef.current
        if (audio) {
            audio.volume = bgmVolumeRef.current
        }
    }, [])

    // Memoize the BGM audio element to prevent re-renders
    const bgmAudioElement = useMemo(() => (
        <audio
            ref={bgmAudioRef}
            src={currentBGMSourceRef.current}
            loop
            preload="auto"
            style={{ display: 'none' }}
        />
    ), []) // Empty dependency array since we want this to be stable

    return useMemo(() => ({
        play,
        playBGM,
        pauseBGM,
        stopBGM,
        resetBGM,
        setVolume,
        setBGMVolume,
        getVolume,
        getBGMVolume,
        isPlaying,
        loadCustomBGM,
        getCurrentBGMSource,
        testAudio,
        preload,
        bgmAudioElement
    }), [
        play,
        playBGM,
        pauseBGM,
        stopBGM,
        resetBGM,
        setVolume,
        setBGMVolume,
        getVolume,
        getBGMVolume,
        isPlaying,
        loadCustomBGM,
        getCurrentBGMSource,
        testAudio,
        preload,
        bgmAudioElement
    ])
}

