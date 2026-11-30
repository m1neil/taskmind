import { useEffect } from 'react'
import { Outlet } from 'react-router'
import Checkbox from '@/widgets/form/Checkbox/index.jsx'
import RouteProgress from '@/shared/ui/RouteProgress'
import styles from './AuthLayout.module.scss'
import logo from '@/shared/assets/logo.svg'

function SplashController() {
	useEffect(() => {
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				document.documentElement.dataset.hydrated = 'true'
			})
		})
	}, [])

	return null
}

const AuthLayout = () => {
	return (
		<div className={styles['auth-layout']}>
			<SplashController />
			<RouteProgress />
			<div className={styles['auth-wrapper']}>
				<div className={styles['auth-sidebar']}>
					<div className={styles['auth-logo']}>
						<img
							src={logo}
							alt="TaskMind Logo"
						/>
					</div>
					<div className={styles['auth-content']}>
						<div className={styles['auth-overline']}>
							TASKS, CALENDAR, AI PLANNING
						</div>
						<h1 className={styles['auth-title']}>
							Plan, focus, and finish with AI on your side.
						</h1>
						<div className={styles['auth-text']}>
							<p>
								TaskFlow brings your tasks, calendar, and AI planning into one
								calm workspace so your team always knows what comes next.
							</p>
						</div>
						<ul className={`${styles['auth-list']} ${styles['task-list']}`}>
							<li className={`${styles['task-list-item']} --icon-sparkles`}>
								AI plans your day around real deadlines
							</li>
							<li className={`${styles['task-list-item']} --icon-calendar`}>
								Board, list, and calendar stay in sync
							</li>
							<li className={`${styles['task-list-item']} --icon-timer`}>
								Focus mode that protects your deep work
							</li>
						</ul>
						<div className={`${styles['auth-ai-focus']} ${styles['ai-focus']}`}>
							<div className={styles['ai-focus-top']}>
								<div className={styles['ai-focus-title']}>Today's focus</div>
								<div className={styles['ai-focus-tag']}>AI PLANNED</div>
							</div>
							<div
								className={`${styles['ai-focus-list']} ${styles['task-list']}`}
							>
								<Checkbox
									checked
									label="Accept Terms and Conditions"
								/>
								<Checkbox
									checked
									label="Review design handoff with Alex"
								/>
								<Checkbox label="Prepare sprint planning notes" />
							</div>
						</div>
					</div>
					<div className={styles['auth-footer']}>TRUSTED BY 12,000+ TEAMS</div>
				</div>
				<div className={styles['auth-body']}>
					<Outlet />
				</div>
			</div>
		</div>
	)
}

export default AuthLayout
