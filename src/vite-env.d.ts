/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_URL: string
    readonly VITE_SOCKET_URL: string
    readonly VITE_DEBUG_MODE: string
    readonly VITE_ENABLE_CONSOLE_LOGS: string
    readonly VITE_DEFAULT_DIFFICULTY: string
    readonly VITE_MAX_HINTS: string
    readonly VITE_TIME_LIMIT: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
