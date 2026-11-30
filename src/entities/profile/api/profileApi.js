import { baseApi } from '@/shared/api/baseApi'
import apiRoutes from '@/shared/config/routes/apiRoutes'

export const profileApi = baseApi.injectEndpoints({
	endpoints: build => ({
		getProfile: build.query({
			query: () => apiRoutes.user.profile,
			providesTags: ['User'],
		}),
		updateProfile: build.mutation({
			query: body => ({
				url: apiRoutes.user.updateProfile,
				method: 'PATCH',
				body,
			}),
			async onQueryStarted(_body, { dispatch, queryFulfilled }) {
				try {
					const { data } = await queryFulfilled
					dispatch(
						profileApi.util.updateQueryData(
							'getProfile',
							undefined,
							() => data,
						),
					)
				} catch {
					// The mutation surfaces the error to the form.
				}
			},
			invalidatesTags: ['User'],
		}),
		getAppearance: build.query({
			query: () => apiRoutes.user.appearance,
			providesTags: ['User'],
		}),
		updateAppearance: build.mutation({
			query: body => ({
				url: apiRoutes.user.appearance,
				method: 'PATCH',
				body,
			}),
			async onQueryStarted(_body, { dispatch, queryFulfilled }) {
				try {
					const { data } = await queryFulfilled
					dispatch(
						profileApi.util.updateQueryData(
							'getAppearance',
							undefined,
							() => data,
						),
					)
				} catch {
					// The mutation surfaces the error to the form.
				}
			},
			invalidatesTags: ['User'],
		}),
		changePassword: build.mutation({
			query: body => ({
				url: apiRoutes.user.changePass,
				method: 'POST',
				body,
			}),
		}),
		deleteAccount: build.mutation({
			query: body => ({
				url: apiRoutes.user.account,
				method: 'DELETE',
				body,
			}),
		}),
	}),
})

export const {
	useGetProfileQuery,
	useUpdateProfileMutation,
	useGetAppearanceQuery,
	useUpdateAppearanceMutation,
	useChangePasswordMutation,
	useDeleteAccountMutation,
} = profileApi
