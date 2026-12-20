import { baseApi } from '@/shared/api/baseApi'

export const plannerApi = baseApi.injectEndpoints({
	endpoints: build => ({
		plannerDay: build.query({
			query: params => ({ url: 'planner/day', params }),
		}),
		askPlanner: build.mutation({
			query: body => ({ url: 'planner/assistant', method: 'POST', body }),
		}),
		previewSchedule: build.mutation({
			query: body => ({ url: 'planner/scheduling/preview', method: 'POST', body }),
		}),
		applySchedule: build.mutation({
			query: body => ({ url: 'planner/scheduling/apply', method: 'POST', body }),
			invalidatesTags: ['Events', 'Tasks', 'Analytics'],
		}),
	}),
})
