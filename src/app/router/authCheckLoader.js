import { redirect } from 'react-router'
import store from '@/app/store/index.js'
import { profileApi } from '@/entities/profile/api/profileApi'
import {
	logout,
	sessionApi,
	setAccessToken,
	setCredentials,
} from '@/entities/session'
import frontRoutes from '@/shared/config/routes/frontRoutes.js'
import { storedSession } from '@/entities/session/model/refreshTokenStorage'

let pendingRestore

async function restoreSession() {
	const session = storedSession()
	if (!session || store.getState().auth.user) return
	let current = session
	try {
		const tokens = await store
			.dispatch(
				sessionApi.endpoints.refresh.initiate(session.token, { track: false }),
			)
			.unwrap()
		if (!session.rotate(tokens.refreshToken)) return
		current = storedSession()
		store.dispatch(setAccessToken(tokens.accessToken))

		const user = await store
			.dispatch(
				profileApi.endpoints.getProfile.initiate(undefined, {
					subscribe: false,
					forceRefetch: true,
				}),
			)
			.unwrap()
		store.dispatch(setCredentials({ accessToken: tokens.accessToken, user }))
	} catch (error) {
		if (error.status !== 401) throw error
		current?.remove()
		store.dispatch(logout())
	}
}

export async function authCheckLoader(route) {
	if (!store.getState().auth.user && storedSession()) {
		// Remembered tabs share a rotating refresh token. Read it inside the lock.
		pendingRestore ??= (navigator.locks
			? navigator.locks.request('taskmind.session.refresh', restoreSession)
			: restoreSession()).finally(() => {
			pendingRestore = undefined
		})
		await pendingRestore
	}

	const { user } = store.getState().auth
	if (route.meta?.requireAuth && !user) {
		throw redirect(frontRoutes.pages.authLayout.LoginPage.navigationPath)
	}
	return { user, isAuthenticated: !!user }
}
