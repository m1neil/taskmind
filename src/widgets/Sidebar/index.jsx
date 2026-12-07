import { Link, NavLink, useLocation } from 'react-router'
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

export default function Sidebar({mode}) {
	const {pathname} = useLocation()
	const user = useSelector(selectAuthUser)
	const name = user?.fullName || user?.email || 'Guest'

	if (mode !== 'desktop') {
		const bottom = mode === 'bottom'
		const entries = [...links.filter(([page]) => !bottom || ![pages.PlannerPage, pages.AnalyticsPage].includes(page)), [pages.SettingsPage, 'Profile', 'user']]
		return <nav className={bottom ? styles.bottom : styles.rail} aria-label="Main navigation">
			{!bottom && <Link to="/" className={styles.railBrand}><img src={logo} alt="TaskMind" /></Link>}
			{entries.map(([page, label, icon]) => {
				const path = page.navigationPath
				const current = pathname === path ? 'page' : bottom && (
					(page === pages.HomePage && pathname === '/analytics') ||
					(page === pages.CalendarPage && pathname === '/planner')
				) ? 'location' : undefined
				return <Link key={path} to={path} aria-current={current} aria-label={label}>
					<span aria-hidden="true" className={`--icon-${icon}`} />
					<small>{page === pages.AssistantPage ? 'AI' : label}</small>
				</Link>
			})}
		</nav>
	}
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
