import styles from '../SettingsPage.module.scss'

export default function Card({ id, title, description, children, className = '' }) {
	return (
		<section
			id={id}
			className={`${styles.card} ${className}`}
			aria-labelledby={`${id}-title`}
		>
			<header className={styles.cardHead}>
				<h2 id={`${id}-title`}>{title}</h2>
				{description && <p>{description}</p>}
			</header>
			{children}
		</section>
	)
}
