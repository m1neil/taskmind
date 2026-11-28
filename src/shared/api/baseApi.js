import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
const baseQuery = fetchBaseQuery({
	baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5062/api/v1/',
	credentials: 'include',
	prepareHeaders: (headers, { getState, extra }) => {
		// Якщо skipAuth не вказано або false — додаємо токен
		if (!extra?.skipAuth) {
			const token = getState().auth?.accessToken
			if (token) headers.set('Authorization', `Bearer ${token}`)
		}
		return headers
	},
})

export const baseApi = createApi({
	reducerPath: 'api',
	baseQuery: baseQuery,
	tagTypes: ['User', 'Tasks', 'Events', 'Analytics', 'Categories', 'Tags', 'Conversation','Threads'],
	endpoints: () => ({}),
})
