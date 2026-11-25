import RegistrationForm from '@/features/auth/registration/ui/RegistForm'
import styles from './RegistrationPage.module.scss'

const RegistrationPage = () => {
	return (
		<div className={styles['registration-page']}>
			<RegistrationForm />
		</div>
	)
}

export default RegistrationPage
