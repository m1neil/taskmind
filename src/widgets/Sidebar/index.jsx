import { Link, NavLink } from 'react-router'
import { useSelector } from 'react-redux'
import { selectAuthUser } from '@/entities/session'
import AccountMenu from '@/features/accountMenu'
import frontRoutes from '@/shared/config/routes/frontRoutes'
import logo from '@/shared/assets/logo.svg'
import styles from './Sidebar.module.scss'

const pages = frontRoutes.pages.mainLayout
const links = [
	[pages.HomePage, 'Home', 'home'],
	[pages.TasksPage, 'Tasks', 'check-square'],
	[pages.CalendarPage, 'Calendar', 'calendar'],
	[pages.PlannerPage, 'Planner', 'layout-grid'],
	[pages.AssistantPage, 'AI Assistant', 'sparkles'],
	[pages.AnalyticsPage, 'Analytics', 'trending-up'],
]

function MenuLink({ page, label, icon }) {
	return (
		<NavLink to={page.navigationPath} end={page === pages.HomePage} className={styles.link}>
			<span aria-hidden="true" className={`--icon-${icon}`} />
			{label}
		</NavLink>
	)
}

export default function Sidebar() {
	const user = useSelector(selectAuthUser)
	const name = user?.fullName || user?.email || 'Guest'

	return (
		<aside className={styles.sidebar}>
			<Link to={pages.HomePage.navigationPath} className={styles.brand}>
				<img src={logo} width="126" height="32" alt="TaskMind" />
			</Link>
			<nav aria-label="Main navigation" className={styles.nav}>
				<p className={styles.caption}>Navigation</p>
				{links.map(([page, label, icon]) => (
					<MenuLink key={page.navigationPath} {...{ page, label, icon }} />
				))}
				<div className={styles.settings}>
					<MenuLink page={pages.SettingsPage} label="Settings" icon="settings" />
				</div>
			</nav>
			<AccountMenu triggerClass={styles.profile} above>
				<span className={styles.avatar} aria-hidden="true">{name[0].toUpperCase()}</span>
				<span className={styles.identity}>
					<strong>{name}</strong>
					{user?.fullName && <small>{user.email}</small>}
				</span>
			</AccountMenu>
		</aside>
	)
}
