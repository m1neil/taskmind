import { Outlet } from 'react-router'
import Header from '../components/Header'

const MainLayout = () => {
	return (
		<>
			<main>
				<Header />
				<Outlet />
			</main>
		</>
	)
}

export default MainLayout
