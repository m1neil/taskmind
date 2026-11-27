import { baseApi } from '@/shared/api/baseApi'
import routes from '@/shared/config/routes/apiRoutes'

export const taskApi = baseApi.injectEndpoints({
	endpoints: build => {
		const mutation = (method, path) =>
			build.mutation({
				query: ({ id, body }) => ({ url: path(id), method, body }),
				invalidatesTags: ['Tasks', 'Analytics'],
			})
		return {
			getTasks: build.query({
				query: params => ({ url: routes.tasks.getAll, params }),
				providesTags: ['Tasks'],
			}),
			getSummary: build.query({
				query: () => routes.dashboard,
				providesTags: ['Analytics'],
			}),
			getCategories: build.query({
				query: () => routes.categories,
				providesTags: ['Categories'],
			}),
			getEvents: build.query({
				query: params => ({ url: routes.events.getAll, params }),
				providesTags: ['Events'],
			}),
			breakdown: build.mutation({
				query: prompt => ({
					url: routes.breakdown,
					method: 'POST',
					body: { prompt },
				}),
			}),
			createTask: mutation('POST', () => routes.tasks.createTask),
			updateTask: mutation('PATCH', routes.tasks.updateTaskById),
			deleteTask: mutation('DELETE', routes.tasks.removeTask),
			addSubtask: mutation('POST', routes.tasks.createSubTask),
			updateSubtask: mutation('PATCH', routes.tasks.updateSubTask),
			deleteSubtask: mutation('DELETE', routes.tasks.removeSubTask),
		}
	},
})
export const {
	useGetTasksQuery,
	useGetSummaryQuery,
	useGetCategoriesQuery,
	useGetEventsQuery,
	useBreakdownMutation,
	useCreateTaskMutation,
	useUpdateTaskMutation,
	useDeleteTaskMutation,
	useAddSubtaskMutation,
	useUpdateSubtaskMutation,
	useDeleteSubtaskMutation,
} = taskApi
