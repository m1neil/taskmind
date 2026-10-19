import { baseApi } from '@/shared/api/baseApi'
import apiRoutes from '@/shared/config/routes/apiRoutes'

export const profileApi = baseApi.injectEndpoints({
	endpoints: build => ({
		getProfile: build.query({
			query: () => apiRoutes.user.profile,
			providesTags: ['User'],
		}),
	}),
})
export const { useGetProfileQuery } = profileApi
