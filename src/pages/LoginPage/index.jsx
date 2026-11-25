import LoginForm from '@/features/auth/login/ui/LoginForm'
import styles from './LoginPage.module.scss'

const LoginPage = ({}) => {
	return (
		<div className={styles['login-page']}>
			<LoginForm />
		</div>
	)
}

export default LoginPage
