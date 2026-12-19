import { Link, useNavigate } from 'react-router'
import useLogin from '../model/useLogin'
import frontRoutes from '@/shared/config/routes/frontRoutes'
import { useDispatch } from 'react-redux'
import { useLoginMutation } from '../api/loginApi'
import { setCredentials } from '@/entities/session'
import { saveLoginToken } from '@/entities/session/model/refreshTokenStorage'
import { FormProvider } from 'react-hook-form'
import FormBlock from '@/widgets/form/FormBlock'
import BottomFooter from '@/widgets/form/BottomFooter'
import Checkbox from '@/widgets/form/Checkbox'
import Input from '@/widgets/form/Input'
import Button from '@/widgets/form/Button'
import FormError from '@/widgets/form/Error'
import Form from '@/widgets/form/Form'
import stl from '@/widgets/form/Form/Form.module.scss'

const LoginForm = () => {
	const navigate = useNavigate()
	const form = useLogin()
	const {
		fields: { errors },
		formState: { isSubmitting },
		handleSubmit,
		register,
	} = form
	const dispatch = useDispatch()
	const [loginMutation, { error, reset }] = useLoginMutation()
	const loginError =
		error?.status === 401
			? error.data?.error?.message || 'Invalid email or password.'
			: 'Unable to log in. Please try again.'
	const clearLoginError = () => {
		if (error) reset()
	}

	const submit = async userData => {
		// Warm the lazy route while the server checks the credentials.
		void import('@/pages/HomePage/index.jsx').catch(() => {})
		const { data } = await loginMutation(userData)
		if (!data) return
		const { accessToken, refreshToken, ...user } = data
		if (user?.userId) {
			saveLoginToken(refreshToken, userData.rememberMe)
			dispatch(setCredentials({ accessToken, user }))
			await navigate(frontRoutes.pages.mainLayout.HomePage.navigationPath, {
				replace: true,
			})
		}
	}

	return (
		<FormProvider {...form}>
			<FormBlock
				suptitle="SIGN IN"
				title="Welcome back"
				text="Log in to continue to your TaskFlow workspace."
			>
				<Form
					onSubmit={handleSubmit(submit)}
					footer={
						<BottomFooter
							textDivider="or continue with"
							link={{
								accompanyingText: `Don't have an account?`,
								linkText: 'Sign Up',
								href: frontRoutes.pages.authLayout.RegistrationPage
									.navigationPath,
							}}
						/>
					}
				>
					<Input
						label="Email"
						icon="--icon-email"
						type="email"
						error={errors.email?.message}
						{...register('email', { onChange: clearLoginError })}
					/>
					<Input
						noLevelPassword
						label="Password"
						icon="--icon-lock"
						type="password"
						error={errors.password?.message}
						{...register('password', { onChange: clearLoginError })}
					/>
					{error && (
						<div role="alert">
							<FormError text={loginError} />
						</div>
					)}
					<div className={stl['form-line']}>
						<Checkbox
							notLineThrough
							label="Remember me"
							{...register('rememberMe')}
						/>
						<Link
							to={frontRoutes.pages.authLayout.ForgotPassPage.navigationPath}
						>
							Forgot password?
						</Link>
					</div>
					<Button
						fullWidth
						disabled={!!Object.entries(errors).length || isSubmitting}
						size="big"
						type="submit"
						text={isSubmitting ? 'Logging in…' : 'Log In'}
					/>
				</Form>
			</FormBlock>
		</FormProvider>
	)
}

export default LoginForm
