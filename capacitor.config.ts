import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.lianliankan.deluxe',
    appName: 'Lianliankan Deluxe',
    webDir: 'dist',
    server: {
        androidScheme: 'https'
    },
    plugins: {
        SplashScreen: {
            launchShowDuration: 2000,
            backgroundColor: '#1a1a1a',
            showSpinner: false
        }
    }
};

export default config;
