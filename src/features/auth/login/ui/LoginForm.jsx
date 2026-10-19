import { useNavigate } from 'react-router'
import useLogin from '../model/useLogin'
import { useState } from 'react'
import frontRoutes from '@/shared/config/routes/frontRoutes'

const LoginForm = () => {
	const navigate = useNavigate()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const { login, isLoading, error } = useLogin()

	const onSubmit = async e => {
		e.preventDefault()
		try {
			const result = await login({ email, password })
			if (result.user) navigate(frontRoutes.pages.HomePage.navigationPath)
		} catch {
			// Помилку вже показано нижче через стан `error`
		}
	}

	return null
}

export default LoginForm
