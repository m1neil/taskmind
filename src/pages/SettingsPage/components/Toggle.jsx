import styles from '../SettingsPage.module.scss'

export default function Toggle({ label, description, checked, onChange, disabled }) {
	return (
		<div className={styles.toggleRow}>
			<div className={styles.toggleText}>
				<strong>{label}</strong>
				{description && <small>{description}</small>}
			</div>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label={label}
				className={styles.switch}
				disabled={disabled}
				onClick={() => onChange(!checked)}
			>
				<span aria-hidden="true" />
			</button>
		</div>
	)
}
