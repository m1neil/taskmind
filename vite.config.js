import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import path from 'path' // додайте імпорт

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	const { LOCAL_API_ORIGIN } = loadEnv(mode, import.meta.dirname, 'LOCAL_API_')
	const proxy = LOCAL_API_ORIGIN
		? { '/api/': { target: LOCAL_API_ORIGIN, changeOrigin: true } }
		: undefined
	return {
		server: { proxy },
		preview: { proxy },
		plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
		resolve: {
			alias: {
				'@': path.resolve(import.meta.dirname, './src'),
			},
		},
	}
})
