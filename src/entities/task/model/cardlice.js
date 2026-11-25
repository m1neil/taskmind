import { createSlice } from '@reduxjs/toolkit'

const initialState = {
	tasks: [],
}

const cardSlice = createSlice({
	name: 'cardSlice',
	initialState,
	reducers: {
		setTasks(state, action) {
			state.tasks = action.payload.tasks
		},
	},
})

export const selectTasks = state => state.cardSlice.tasks
export const cardReducer = cardSlice.reducer

export const { setTasks } = cardSlice.actions
