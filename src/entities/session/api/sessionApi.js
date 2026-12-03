import { baseApi } from '@/shared/api/baseApi'
import apiRoutes from '@/shared/config/routes/apiRoutes'
// Лише "refresh" — це не дія користувача (немає форми чи кнопки),
// а фонове відновлення сесії при старті застосунку та в route-guard'і.
export const sessionApi = baseApi.injectEndpoints({
	endpoints: build => ({
		signOut: build.mutation({
			query: refreshToken => ({
				url: apiRoutes.auth.logout,
				method: 'POST',
				body: { refreshToken },
				timeout: 5000,
			}),
		}),
		refresh: build.mutation({
			query: refreshToken => ({
				url: apiRoutes.auth.refresh,
				method: 'POST',
				body: { refreshToken },
			}),
			extraOptions: { skipAuth: true },
		}),
	}),
})
export const { useRefreshMutation } = sessionApi
