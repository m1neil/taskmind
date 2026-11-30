import { useEffect, useState } from 'react'

export function readStored(key, fallback) {
	try {
		const stored = JSON.parse(localStorage.getItem(key))
		if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
			return { ...fallback, ...stored }
		}
	} catch {
		// Ignore unreadable values and fall back to the defaults.
	}
	return fallback
}

export default function useStoredState(key, fallback) {
	const [value, setValue] = useState(() => readStored(key, fallback))

	useEffect(() => {
		try {
			localStorage.setItem(key, JSON.stringify(value))
		} catch {
			// Preferences still work for this tab when storage is unavailable.
		}
	}, [key, value])

	return [value, setValue]
}
