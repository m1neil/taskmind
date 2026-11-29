import { baseApi } from '@/shared/api/baseApi'
import apiRoutes from '@/shared/config/routes/apiRoutes'

export const analyticsApi = baseApi.injectEndpoints({
	endpoints: build => ({
		getOverview: build.query({
			query: timeZone => ({
				url: apiRoutes.analytics.overview,
				params: { timeZone },
			}),
			providesTags: ['Analytics'],
		}),
	}),
})

export const { useGetOverviewQuery } = analyticsApi
