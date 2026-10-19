import { baseApi } from '@/shared/api/baseApi'
import apiRoutes from '@/shared/config/routes/apiRoutes'

export const registrationApi = baseApi.injectEndpoints({
	endpoints: build => ({
		registration: build.mutation({
			query: userData => ({
				url: apiRoutes.auth.registration,
				method: 'POST',
				body: userData,
			}),
		}),
	}),
})

export const { useRegistrationMutation } = registrationApi
