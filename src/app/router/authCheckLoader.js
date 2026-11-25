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

let pendingRestore

async function restoreSession(refreshToken) {
	try {
		const tokens = await store
			.dispatch(
				sessionApi.endpoints.refresh.initiate(refreshToken, { track: false }),
			)
			.unwrap()
		sessionStorage.setItem('refreshToken', tokens.refreshToken)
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
		sessionStorage.removeItem('refreshToken')
		store.dispatch(logout())
	}
}

export async function authCheckLoader(route) {
	const refreshToken = sessionStorage.getItem('refreshToken')
	if (!store.getState().auth.user && refreshToken) {
		pendingRestore ??= restoreSession(refreshToken).finally(() => {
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
