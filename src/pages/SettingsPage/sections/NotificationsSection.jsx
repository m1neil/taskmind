import useStoredState from '@/shared/lib/useStoredState'
import Card from '../components/Card'
import Toggle from '../components/Toggle'
import styles from '../SettingsPage.module.scss'

const defaults = {
	deadlines: true,
	reschedule: true,
	daily: false,
	email: false,
}

const rows = [
	{
		key: 'deadlines',
		label: 'Deadline reminders',
		description: 'Get notified before tasks are due',
	},
	{
		key: 'reschedule',
		label: 'AI reschedule alerts',
		description: 'Notify when AI moves or reschedules your tasks',
	},
	{
		key: 'daily',
		label: 'Daily summary',
		description: 'Receive a morning briefing with your day plan',
	},
	{
		key: 'email',
		label: 'Email notifications',
		description: 'Receive weekly digests and important updates via email',
	},
]

export default function NotificationsSection() {
	const [preferences, setPreferences] = useStoredState(
		'taskmind.settings.notifications',
		defaults,
	)

	return (
		<Card
			id="notifications"
			title="Notifications"
			description="Choose what updates you want to receive"
		>
			<div className={styles.rows}>
				{rows.map(row => (
					<Toggle
						key={row.key}
						label={row.label}
						description={row.description}
						checked={preferences[row.key]}
						onChange={checked =>
							setPreferences(current => ({
								...current,
								[row.key]: checked,
							}))
						}
					/>
				))}
			</div>
			<p className={styles.footnote}>
				Delivery is not connected in this build — your choices are saved on
				this device.
			</p>
		</Card>
	)
}
