import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    // Keep the existing REACT_APP_API_KEY env var working (set in Netlify UI)
    envPrefix: ['VITE_', 'REACT_APP_'],
    server: {port: 3000},
    build: {
        target: 'es2020',
        rollupOptions: {
            output: {
                manualChunks: {
                    react: ['react', 'react-dom', 'react-router-dom'],
                    mui: ['@material-ui/core', '@material-ui/icons'],
                },
            },
        },
    },
})
