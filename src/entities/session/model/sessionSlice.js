import { createSlice } from '@reduxjs/toolkit'

const initialState = {
	user: null,
	accessToken: null,
}

const sessionSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		setCredentials(state, action) {
			const { accessToken, user } = action.payload
			state.user = user
			state.accessToken = accessToken
		},
		setAccessToken(state, action) {
			state.accessToken = action.payload
		},
		updateUser(state, action) {
			if (state.user) state.user = { ...state.user, ...action.payload }
		},
		logout(state) {
			state.user = null
			state.accessToken = null
		},
	},
})

export const selectAuthUser = state => state.auth.user
export const selectAccessToken = state => state.auth.accessToken
export const sessionReducer = sessionSlice.reducer

export const { setCredentials, setAccessToken, updateUser, logout } =
	sessionSlice.actions
