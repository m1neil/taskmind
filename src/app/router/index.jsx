import { createBrowserRouter } from 'react-router'
import AuthLayout from '@/shared/layouts/AuthLayout/AuthLayout.jsx'
import MainLayout from '@/shared/layouts/MainLayout.jsx'
import GlobalErrorPage from '@/pages/GlobalErrorPage/'
import { authCheckLoader } from '@/app/router/authCheckLoader.js'
import {
	appRouterRoutesMainLayout,
	appRouterRoutesSecondLayout,
} from '@/app/router/appRouterRoutes.js'

const router = createBrowserRouter([
	{
		path: '/',
		Component: MainLayout,
		errorElement: <GlobalErrorPage />,
		children: appRouterRoutesMainLayout.map(route => ({
			...route,
			loader: () => authCheckLoader(route),
		})),
	},
	{
		path: '/auth',
		Component: AuthLayout,
		errorElement: <GlobalErrorPage />,
		children: appRouterRoutesSecondLayout.map(route => ({
			...route,
			loader: () => authCheckLoader(route),
		})),
	},
])

export default router
