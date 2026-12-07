import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Outlet } from 'react-router'
import { selectAuthUser } from '@/entities/session'
import { useGetAppearanceQuery } from '@/entities/profile/api/profileApi'
import { applyAppearance } from '@/shared/lib/appearance'
import Sidebar from '@/widgets/Sidebar'
import RouteProgress from '@/shared/ui/RouteProgress'
import styles from './MainLayout.module.scss'
import useNavigationMode from '@/shared/lib/useNavigationMode'

function ThemeSync() {
	const user = useSelector(selectAuthUser)
	const { data } = useGetAppearanceQuery(undefined, { skip: !user })

	useEffect(() => {
		if (!data) return
		applyAppearance({ theme: data.theme, accentColor: data.accentColor })
	}, [data])

	return null
}

function SplashController() {
	useEffect(() => {
		// Signal that the first page content has rendered.
		// This keeps the static splash visible until the lazy route + loaders complete.
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				document.documentElement.dataset.hydrated = 'true'
			})
		})
	}, [])

	return null
}

const MainLayout = () => {
	const mode = useNavigationMode()
	return (
		<div className={styles.layout} data-shell={mode}>
			<SplashController />
			<RouteProgress />
			<ThemeSync />
			<Sidebar mode={mode} />
			<main>
				<Outlet />
			</main>
		</div>
	)
}

export default MainLayout
