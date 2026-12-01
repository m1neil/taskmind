import { FormProvider } from 'react-hook-form'
import useRegistration from '../model/useRegistration'
import { useRegistrationMutation } from '../api/registApi'
import Input from '@/widgets/form/Input'
import Checkbox from '@/widgets/form/Checkbox'
import Button from '@/widgets/form/Button'
import BottomFooter from '@/widgets/form/BottomFooter'
import frontRoutes from '@/shared/config/routes/frontRoutes'
import { MIN_LENGTH_PASSWORD } from '../model/validation'
import FormBlock from '@/widgets/form/FormBlock'
import Form from '@/widgets/form/Form/'
import { useNavigate } from 'react-router'

const RegistrationForm = () => {
	const form = useRegistration()
	const {
		fields: { errors },
		handleSubmit,
		register,
	} = form
	const [
		registrationMutation,
		{ isLoading: isRegistration, error },
	] = useRegistrationMutation()
	const navigate = useNavigate()

	const submit = async userData => {
		const { name, email, password, confirmPassword, privacyPolicy } = userData

		const { data } = await registrationMutation({
			fullName: name,
			email,
			password,
			passwordConfirmation: confirmPassword,
			termsAccepted: privacyPolicy,
		})

		if (data?.userId) {
			navigate(frontRoutes.pages.authLayout.VerifyEmailPage.navigationPath, { state: { email } })
		}
	}

	return (
		<FormProvider {...form}>
			<FormBlock
				suptitle="GET STARTED"
				title="Create your account"
				text="Start organizing your work in TaskFlow. It takes less than a minute."
			>
				<Form
					onSubmit={handleSubmit(submit)}
					footer={
						<BottomFooter
							textDivider="or sign up with"
							link={{
								accompanyingText: 'Already have an account?',
								linkText: 'Log In',
								href: frontRoutes.pages.authLayout.LoginPage.navigationPath,
							}}
						/>
					}
				>
					<Input
						label="Full name"
						icon="--icon-user"
						error={errors.name?.message}
						{...register('name')}
					/>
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
						hint={`Use at least ${MIN_LENGTH_PASSWORD} characters`}
						error={errors.password?.message}
						{...register('password')}
					/>
					<Input
						label="Confirm Password"
						icon="--icon-lock"
						type="password"
						error={errors.confirmPassword?.message}
						{...register('confirmPassword')}
					/>
					<Checkbox
						label="I agree to the Terms of Service and Privacy Policy"
						error={errors.privacyPolicy?.message}
						{...register('privacyPolicy')}
					/>
					{error && (
						<p role="alert" style={{ color: 'var(--text-red-color)' }}>
							{error.status === 'FETCH_ERROR'
								? 'Cannot reach the server. Please try again in a moment.'
								: error.data?.error?.message || 'Registration failed. Check your details and try again.'}
						</p>
					)}
					<Button
						fullWidth
						notLineThrough
						disabled={!!Object.entries(errors).length || isRegistration}
						size="big"
						type="submit"
						text="Create Account"
					/>
				</Form>
			</FormBlock>
		</FormProvider>
	)
}

export default RegistrationForm
