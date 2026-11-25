import { Outlet } from 'react-router'
import Header from '../../widgets/Header'
import Sidebar from '@/widgets/Sidebar'
import styles from './MainLayout.module.scss'

const MainLayout = () => {
	return (
		<div className={styles.layout}>
			<Sidebar />
			<main>
				<Header />
				<Outlet />
			</main>
		</div>
	)
}

export default MainLayout
