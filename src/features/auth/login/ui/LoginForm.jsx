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
import Form from '@/widgets/form/Form'

const LoginForm = () => {
	const navigate = useNavigate()
	const form = useLogin()
	const {
		fields: { errors },
		handleSubmit,
		register,
	} = form
	const dispatch = useDispatch()
	const [loginMutation, { isLoading: isLogging }] = useLoginMutation()

	const submit = async userData => {
		const { accessToken, refreshToken, ...user } =
			await loginMutation(userData).unwrap()
		if (user?.userId) {
			saveLoginToken(refreshToken, userData.rememberMe)
			dispatch(setCredentials({ accessToken, user }))
			navigate(frontRoutes.pages.mainLayout.HomePage.navigationPath)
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
						{...register('email')}
					/>
					<Input
						label="Password"
						icon="--icon-lock"
						type="password"
						error={errors.password?.message}
						{...register('password')}
					/>
					<div className="form-line">
						<Checkbox
							notLineThrough
							label="Remember me"
							{...register('rememberMe')}
						/>
						<Link to={frontRoutes.pages.authLayout.ForgotPassPage.navigationPath}>Forgot password?</Link>
					</div>
					<Button
						fullWidth
						disabled={!!Object.entries(errors).length || isLogging}
						size="big"
						type="submit"
						text="Log In"
					/>
				</Form>
			</FormBlock>
		</FormProvider>
	)
}

export default LoginForm
