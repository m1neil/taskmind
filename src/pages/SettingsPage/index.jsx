import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { selectAuthUser } from '@/entities/session'
import ProfileSection from './sections/ProfileSection'
import NotificationsSection from './sections/NotificationsSection'
import AppearanceSection from './sections/AppearanceSection'
import IntegrationsSection from './sections/IntegrationsSection'
import AiPreferencesSection from './sections/AiPreferencesSection'
import AccountSection from './sections/AccountSection'
import useNavigationMode from '@/shared/lib/useNavigationMode'
import styles from './SettingsPage.module.scss'

const sections = [
	{ id: 'profile', label: 'Profile', icon: 'user' },
	{ id: 'notifications', label: 'Notifications', icon: 'bell' },
	{ id: 'appearance', label: 'Appearance', icon: 'palette' },
	{ id: 'integrations', label: 'Integrations', icon: 'plug' },
	{ id: 'ai-preferences', label: 'AI Preferences', icon: 'brain' },
	{ id: 'account', label: 'Account', icon: 'shield' },
]

export default function SettingsPage() {
	const [active, setActive] = useState('profile')
	const [drawerOpen, setDrawerOpen] = useState(false)
	const mode = useNavigationMode()
	const compact = mode === 'bottom'
	const rail = mode === 'rail'
	const user = useSelector(selectAuthUser)

	useEffect(() => {
		const targets = sections
			.map(section => document.getElementById(section.id))
			.filter(Boolean)
		if (!targets.length) return

		function update() {
			const doc = window.document
			const line = window.scrollY + window.innerHeight * 0.25
			let current = targets[0].id
			for (const target of targets) {
				if (target.getBoundingClientRect().top + window.scrollY <= line) {
					current = target.id
				}
			}
			const atBottom =
				window.innerHeight + window.scrollY >=
				doc.documentElement.scrollHeight - 4
			if (atBottom) current = targets[targets.length - 1].id
			setActive(current)
		}

		const frame = window.requestAnimationFrame(update)
		window.addEventListener('scroll', update, { passive: true })
		window.addEventListener('resize', update)
		return () => {
			window.cancelAnimationFrame(frame)
			window.removeEventListener('scroll', update)
			window.removeEventListener('resize', update)
		}
	}, [])

	useEffect(() => {
		const hash = window.location.hash.replace('#', '')
		if (!sections.some(section => section.id === hash)) return
		const target = document.getElementById(hash)
		target?.scrollIntoView({ block: 'start' })
	}, [])

	function go(event, id) {
		event.preventDefault()
		const target = document.getElementById(id)
		if (!target) return
		setActive(id)
		if (compact) setDrawerOpen(false)
		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches
		target.scrollIntoView({
			behavior: reduced ? 'auto' : 'smooth',
			block: 'start',
		})
		window.history.replaceState(null, '', `#${id}`)
	}

	const menu = (
		<nav aria-label="Settings sections" className={`${styles.menuNav} ${compact ? styles.drawerNav : ''} ${rail ? styles.railNav : ''}`}>
			{sections.map(section => (
				<a
					key={section.id}
					href={`#${section.id}`}
					aria-current={active === section.id ? 'true' : undefined}
					onClick={event => go(event, section.id)}
					className={rail && styles.railItem}
				>
					<i
						className={`--icon-${section.icon}`}
						aria-hidden="true"
					/>
					{!rail && section.label}
				</a>
			))}
		</nav>
	)

	return (
		<div className={`${styles.page} ${compact ? styles.compact : ''} ${rail ? styles.rail : ''}`}>
			{compact && (
				<header className={styles.compactHead}>
					<h1>Settings</h1>
					<button
						type="button"
						className={styles.menuToggle}
						aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
						aria-expanded={drawerOpen}
						aria-controls="settings-drawer"
						onClick={() => setDrawerOpen(!drawerOpen)}
					>
						<i className={drawerOpen ? '--icon-x' : '--icon-arrow-right'} aria-hidden="true" />
					</button>
				</header>
			)}

			<aside
				id="settings-drawer"
				className={`${styles.menu} ${compact ? styles.drawer : ''} ${rail ? styles.railMenu : ''} ${drawerOpen ? styles.drawerOpen : ''}`}
				aria-label="Settings navigation"
			>
				{!compact && (
					<header className={styles.menuHead}>
						<h1>Settings</h1>
						<p>Manage your preferences</p>
					</header>
				)}
				{menu}
			</aside>

			{compact && drawerOpen && (
				<div
					className={styles.drawerOverlay}
					aria-hidden="true"
					onClick={() => setDrawerOpen(false)}
				/>
			)}

			<div className={styles.content}>
				<ProfileSection />
				<NotificationsSection />
				<AppearanceSection />
				<IntegrationsSection />
				<AiPreferencesSection />
				<AccountSection />
			</div>
		</div>
	)
}
