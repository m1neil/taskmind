import useStoredState from '@/shared/lib/useStoredState'
import Card from '../components/Card'
import Toggle from '../components/Toggle'
import styles from '../SettingsPage.module.scss'

const defaults = {
	suggestReschedule: false,
	suggestedPrompts: true,
	assertiveness: 65,
}

const assertivenessText = value => {
	if (value < 34) return 'Conservative'
	if (value < 67) return 'Balanced'
	return 'Aggressive'
}

export default function AiPreferencesSection() {
	const [preferences, setPreferences] = useStoredState(
		'taskmind.settings.ai',
		defaults,
	)

	const set = (key, value) => {
		setPreferences(current => ({ ...current, [key]: value }))
	}

	return (
		<Card
			id="ai-preferences"
			title="AI Preferences"
			description="Control how the AI assistant behaves for you"
		>
			<div className={styles.rows}>
				<Toggle
					label="Suggest rescheduling overdue tasks"
					description="The assistant can propose a new plan; nothing changes without your confirmation"
					checked={preferences.suggestReschedule}
					onChange={value => set('suggestReschedule', value)}
				/>
				<Toggle
					label="Suggested prompts"
					description="Show quick-action suggestions in the AI chat interface"
					checked={preferences.suggestedPrompts}
					onChange={value => set('suggestedPrompts', value)}
				/>
			</div>

			<div className={styles.sliderBlock}>
				<div className={styles.sliderLabel}>
					<strong>AI assertiveness</strong>
					<span>
						{preferences.assertiveness}% ·{' '}
						{assertivenessText(preferences.assertiveness)}
					</span>
				</div>
				<p>How aggressively the AI reprioritizes and reschedules your tasks</p>
				<input
					type="range"
					min="0"
					max="100"
					step="1"
					aria-label="AI assertiveness"
					value={preferences.assertiveness}
					onChange={event => set('assertiveness', Number(event.target.value))}
				/>
				<div className={styles.sliderScale}>
					<span>Conservative</span>
					<span>Aggressive</span>
				</div>
			</div>

			<p className={styles.footnote}>
				Preferences are saved on this device. The assistant does not apply them
				to its suggestions yet.
			</p>
		</Card>
	)
}
