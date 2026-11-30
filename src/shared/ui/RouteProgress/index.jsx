import { useNavigation } from 'react-router'
import styles from './RouteProgress.module.scss'

export default function RouteProgress() {
	const navigation = useNavigation()

	if (navigation.state === 'idle') return null

	return (
		<div
			className={styles.progress}
			role="progressbar"
			aria-label="Loading page"
		/>
	)
}
