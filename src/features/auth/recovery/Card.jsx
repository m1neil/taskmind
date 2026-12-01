import { Link } from 'react-router'
import FormBlock from '@/widgets/form/FormBlock'
import styles from './recovery.module.scss'

export default function Card({ title, label, text, icon, children }) {
	return <section className={styles.card}>
		<FormBlock title={title} suptitle={<>{icon && <span aria-hidden="true" className={`${styles.badge} --icon-${icon}`} />}{label}</>} text={text}>
			<div className={styles.stack}>{children}</div>
		</FormBlock>
	</section>
}

export function LoginLink({ primary = false }) {
	return <Link className={primary ? styles.primary : styles.link} to="/auth/login">
		{primary ? 'Return to Log In' : '← Back to Log In'}
	</Link>
}

export function ErrorMessage({ error }) {
	if (!error) return null
	const detail = error.data?.error?.message
	return <p role="alert" className={styles.error}>{detail || 'The request could not be completed. Please try again.'}</p>
}
