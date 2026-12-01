const frontRoutes = {
	pages: {
		mainLayout: {
			HomePage: {
				path: '',
				navigationPath: '/',
				meta: {
					title: 'Головна',
					isInMenu: true,
					requireAuth: true,
				},
			},
			TasksPage: {
				path: 'tasks',
				navigationPath: '/tasks',
				meta: {
					title: 'Tasks page',
					isInMenu: true,
					requireAuth: true,
				},
			},
			CalendarPage: {
				path: 'calendar',
				navigationPath: '/calendar',
				meta: {
					title: 'Calendar page',
					isInMenu: true,
					requireAuth: true,
				},
			},
			PlannerPage: {
				path: 'planner',
				navigationPath: '/planner',
				meta: {
					title: 'Planner page',
					isInMenu: true,
					requireAuth: true,
				},
			},
			AssistantPage: {
				path: 'assistant',
				navigationPath: '/assistant',
				meta: {
					title: 'Assistant page',
					isInMenu: true,
					requireAuth: true,
				},
			},
			AnalyticsPage: {
				path: 'analytics',
				navigationPath: '/analytics',
				meta: {
					title: 'Analytics page',
					isInMenu: true,
					requireAuth: true,
				},
			},
			SettingsPage: {
				path: 'settings',
				navigationPath: '/settings',
				meta: {
					title: 'Settings',
					isInMenu: true,
					requireAuth: true,
				},
			},
		},
		authLayout: {
			LoginPage: {
				path: 'login',
				navigationPath: '/auth/login',
				meta: {
					title: 'Login page',
					isInMenu: false,
					requireAuth: false,
				},
			},
			RegistrationPage: {
				path: 'registration',
				navigationPath: '/auth/registration',
				meta: {
					title: 'Registration page',
					isInMenu: false,
					requireAuth: false,
				},
			},
			ForgotPassPage: {
				path: 'forgot-password',
				navigationPath: '/auth/forgot-password',
				meta: {
					title: 'Forgot password page',
					isInMenu: false,
					requireAuth: false,
				},
			},
			ResetPasswordPage: { path: 'reset-password', navigationPath: '/auth/reset-password' },
			VerifyEmailPage: { path: 'verify-email', navigationPath: '/auth/verify-email' },
			NotFoundPage: {
				path: '*',
				meta: {
					title: 'Not Found',
					isInMenu: false,
					requireAuth: false,
				},
			},
			ForbiddenPage: {
				path: 'forbidden',
				navigationPath: '/forbidden',
				meta: {
					title: 'Forbidden',
					isInMenu: false,
					requireAuth: false,
				},
			},
		},
	},
}

export const KEY_LAYOUTS = {
	mainLayout: 'mainLayout',
	authLayout: 'authLayout',
}

export function getPagesObjectList() {
	const pagesList = Object.keys(frontRoutes.pages)
	return pagesList.map(page => frontRoutes.pages[page])
}

export default frontRoutes
