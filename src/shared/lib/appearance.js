export const accentColors = [
	{ value: '#6c4dff', name: 'Purple' },
	{ value: '#3b82f6', name: 'Blue' },
	{ value: '#22c55e', name: 'Green' },
	{ value: '#f59e0b', name: 'Orange' },
	{ value: '#ec4899', name: 'Pink' },
	{ value: '#22d3ee', name: 'Cyan' },
]

export const defaultAppearance = {
	theme: 'dark',
	accentColor: '#6c4dff',
}

const CACHE_KEY = 'taskmind.appearance'

const normalizeTheme = value =>
	value === 'system' || value === 'light' ? value : 'dark'

const normalizeAccent = value =>
	/^#[0-9a-f]{6}$/i.test(value ?? '') ? value.toLowerCase() : defaultAppearance.accentColor

export function readCachedAppearance() {
	try {
		const cached = JSON.parse(localStorage.getItem(CACHE_KEY))
		if (!cached) return defaultAppearance
		return {
			theme: normalizeTheme(cached.theme),
			accentColor: normalizeAccent(cached.accentColor),
		}
	} catch {
		return defaultAppearance
	}
}

/**
 * Applies the accent immediately. The light palette is not shipped yet, so
 * both "dark" and "system" resolve to the dark interface.
 */
export function applyAppearance(settings, { cache = true } = {}) {
	const theme = normalizeTheme(settings?.theme)
	const accentColor = normalizeAccent(settings?.accentColor)
	const root = document.documentElement
	root.dataset.theme = theme === 'light' ? 'dark' : theme
	root.style.colorScheme = 'dark'
	root.style.setProperty('--accent-color', accentColor)
	root.style.setProperty(
		'--accent-color-hover',
		`color-mix(in srgb, ${accentColor} 80%, black)`,
	)
	if (cache) {
		try {
			localStorage.setItem(
				CACHE_KEY,
				JSON.stringify({ theme, accentColor }),
			)
		} catch {
			// A full storage quota should not break the screen.
		}
	}
	return { theme, accentColor }
}
