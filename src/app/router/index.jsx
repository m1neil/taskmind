import { createBrowserRouter } from 'react-router'
import AuthLayout from '@/shared/layouts/AuthLayout.jsx'
import MainLayout from '@/shared/layouts/MainLayout.jsx'
import GlobalErrorPage from '@/pages/GlobalErrorPage/'
import { Mutex } from 'async-mutex'
import { authCheckLoader } from '@/app/router/authCheckLoader.js'
import {
	appRouterRoutesMainLayout,
	appRouterRoutesSecondLayout,
} from '@/app/router/appRouterRoutes.js'

const refreshMutex = new Mutex()
const authLoader = authCheckLoader({ refreshMutex })

const router = createBrowserRouter([
	{
		path: '/',
		Component: MainLayout,
		errorElement: <GlobalErrorPage />,
		children: appRouterRoutesMainLayout.map(route => ({
			...route,
			loader: () => authLoader(route),
		})),
	},
	{
		path: '/auth',
		Component: AuthLayout,
		errorElement: <GlobalErrorPage />,
		children: appRouterRoutesSecondLayout.map(route => ({
			...route,
			loader: () => authLoader(route),
		})),
	},
])

export default router
