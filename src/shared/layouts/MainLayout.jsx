import { Outlet } from 'react-router'
import Sidebar from '@/widgets/Sidebar'
import styles from './MainLayout.module.scss'

const MainLayout = () => {
	return (
		<div className={styles.layout}>
			<Sidebar />
			<main>
				<Outlet />
			</main>
		</div>
	)
}

export default MainLayout
