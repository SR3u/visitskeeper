import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

// Same-origin API proxy: frontend calls http://localhost:3000/{auth,item,search}/*,
// vite forwards them to the backend. Avoids CORS blocks in `npm start` / `npm run preview`.
// Backend target can be overridden via VITE_BACKEND_TARGET. Production builds (nginx/docker)
// are unaffected; they use VITE_BACKEND_BASE_URL baked at build time.
const backendTarget = process.env.VITE_BACKEND_TARGET || 'http://10.0.0.2:16981';
const apiProxy = {
    '/admin': {target: backendTarget, changeOrigin: true},
    '/auth': {target: backendTarget, changeOrigin: true},
    '/images': {target: backendTarget, changeOrigin: true},
    '/item': {target: backendTarget, changeOrigin: true},
    '/search': {target: backendTarget, changeOrigin: true},
};

export default defineConfig({
    plugins: [react()],
    build: {
        outDir: 'build',
    },
    server: {
        host: '0.0.0.0',
        port: 3000,
        proxy: apiProxy,
    },
    preview: {
        host: '0.0.0.0',
        port: 3000,
        proxy: apiProxy,
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './src/setupTests.js',
    },
})
