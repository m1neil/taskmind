import { redirect } from 'react-router'
import store from '@/app/store/index.js'
import { sessionApi, setCredentials } from '@/entities/session'
import frontRoutes from '@/shared/config/routes/frontRoutes.js'

export const authCheckLoader =
	({ refreshMutex }) =>
	async route => {
		// Визначаємо meta для поточного маршруту
		const meta = route?.meta
		// Базова структура даних, що повертається
		let user = store.getState()?.auth?.user
		const loaderData = {
			user,
			isAuthenticated: !!user,
		}
		// Перевірка прав доступу до сторінки
		if (meta?.requireAuth) {
			// Перевіряємо, чи не виконується вже оновлення токену
			if (refreshMutex.isLocked()) {
				await refreshMutex.waitForUnlock()
				user = store.getState()?.auth?.user
				loaderData.user = user
				loaderData.isAuthenticated = !!user
			}
			if (!user) {
				const release = await refreshMutex.acquire()
				try {
					const res = await store.dispatch(
						sessionApi.endpoints.refresh.initiate(),
					)
					if (res?.data?.user && res?.data?.accessToken) {
						store.dispatch(setCredentials(res.data))
					}
					user = res?.data?.user
					loaderData.user = user
					loaderData.isAuthenticated = !!user
				} finally {
					release()
				}
				if (!user) {
					throw redirect(frontRoutes.pages.authLayout.LoginPage.navigationPath)
				}
			}
		}
		return loaderData
	}
