import Card from '../components/Card'
import styles from '../SettingsPage.module.scss'

const integrations = [
	{
		name: 'Google Calendar',
		description: 'Sync tasks and deadlines with your Google Calendar',
		icon: 'calendar',
	},
	{
		name: 'Telegram',
		description: 'Receive AI alerts and daily summaries via Telegram bot',
		icon: 'send',
	},
]

export default function IntegrationsSection() {
	return (
		<Card
			id="integrations"
			title="Integrations"
			description="Connect your tools for a seamless workflow"
		>
			<div className={styles.rows}>
				{integrations.map(integration => (
					<div className={styles.integrationRow} key={integration.name}>
						<span className={styles.integrationIcon} aria-hidden="true">
							<i className={`--icon-${integration.icon}`} />
						</span>
						<div className={styles.integrationText}>
							<strong>{integration.name}</strong>
							<small>{integration.description}</small>
						</div>
						<span className={styles.badge}>Not connected</span>
						<button
							type="button"
							className={styles.connect}
							disabled
							title="This integration is not available yet"
						>
							Connect
						</button>
					</div>
				))}
			</div>
			<p className={styles.footnote}>
				Calendar and Telegram connections are not available in this build yet.
			</p>
		</Card>
	)
}
