const key = 'refreshToken'

export function saveLoginToken(token, rememberMe) {
	const target = rememberMe ? localStorage : sessionStorage
	const other = rememberMe ? sessionStorage : localStorage
	target.setItem(key, token)
	other.removeItem(key)
}

export function storedSession() {
	for (const storage of [sessionStorage, localStorage]) {
		const token = storage.getItem(key)
		if (token) return {
			token,
			rotate(next) {
				if (storage.getItem(key) !== token) return false
				storage.setItem(key, next)
				return true
			},
			remove() {
				if (storage.getItem(key) === token) storage.removeItem(key)
			},
		}
	}
	return null
}
