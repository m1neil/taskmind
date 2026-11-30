const apiRoutes = {
	auth: {
		login: 'auth/login',
		registration: 'auth/register',
		logout: 'auth/logout',
		refresh: 'auth/refresh',
		profile: 'auth/profile',
		forgotPass: 'auth/forgot-password',
		verifyEmail: 'auth/verify-email',
	},
	user: {
		profile: 'user/profile',
		updateProfile: 'user/profile',
		changePass: 'user/change-password',
		appearance: 'user/appearance',
		account: 'user/account',
	},
	categories: 'categories',
	dashboard: 'dashboard/summary',
	analytics: {
		overview: 'analytics/overview',
	},
	breakdown: 'ai/task-breakdown',
	events: {
		getAll: 'events',
		createEvent: 'events',
		updateEvent: id => `events/${id}`,
		removeEvent: id => `events/${id}`,
	},
	tags: 'tags',
	tasks: {
		getAll: 'tasks',
		createTask: 'tasks',
		getTaskById: id => `tasks/${id}`,
		updateTaskById: id => `tasks/${id}`,
		removeTask: id => `tasks/${id}`,
		createSubTask: id => `tasks/${id}/subtasks`,
		updateSubTask: id => `tasks/subtasks/${id}`,
		removeSubTask: id => `tasks/subtasks/${id}`,
	},
}

export default apiRoutes
