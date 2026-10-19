import { sessionReducer } from '@/entities/session'
import { baseApi } from '@/shared/api/baseApi'
import { configureStore } from '@reduxjs/toolkit'

const store = configureStore({
	reducer: {
		[baseApi.reducerPath]: baseApi.reducer,
		auth: sessionReducer,
	},
	middleware: getDefaultMiddleware =>
		getDefaultMiddleware().concat(baseApi.middleware),
})

export default store
