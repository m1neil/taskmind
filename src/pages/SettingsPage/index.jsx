import { useEffect, useState } from 'react'
import ProfileSection from './sections/ProfileSection'
import NotificationsSection from './sections/NotificationsSection'
import AppearanceSection from './sections/AppearanceSection'
import IntegrationsSection from './sections/IntegrationsSection'
import AiPreferencesSection from './sections/AiPreferencesSection'
import AccountSection from './sections/AccountSection'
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
		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches
		target.scrollIntoView({
			behavior: reduced ? 'auto' : 'smooth',
			block: 'start',
		})
		window.history.replaceState(null, '', `#${id}`)
	}

	return (
		<div className={styles.page}>
			<aside className={styles.menu}>
				<header className={styles.menuHead}>
					<h1>Settings</h1>
					<p>Manage your preferences</p>
				</header>
				<nav aria-label="Settings sections" className={styles.menuNav}>
					{sections.map(section => (
						<a
							key={section.id}
							href={`#${section.id}`}
							aria-current={active === section.id ? 'true' : undefined}
							onClick={event => go(event, section.id)}
						>
							<i
								className={`--icon-${section.icon}`}
								aria-hidden="true"
							/>
							{section.label}
						</a>
					))}
				</nav>
			</aside>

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
