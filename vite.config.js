import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import { existsSync } from 'node:fs'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	const { LOCAL_API_ORIGIN } = loadEnv(mode, import.meta.dirname, 'LOCAL_API_')
	const proxy = LOCAL_API_ORIGIN
		? { '/api/': { target: LOCAL_API_ORIGIN, changeOrigin: true, timeout: 180000, proxyTimeout: 180000 } }
		: undefined
	return {
		server: {
			proxy,
			// Docker Desktop may not forward file events from a Windows bind mount.
			watch: existsSync('/.dockerenv')
				? { usePolling: true, interval: 500 }
				: undefined,
		},
		preview: { proxy },
		plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
		resolve: {
			alias: {
				'@': path.resolve(import.meta.dirname, './src'),
			},
		},
	}
})
