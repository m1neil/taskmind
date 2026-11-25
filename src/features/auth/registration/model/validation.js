import * as yup from 'yup'

export const MIN_LENGTH_PASSWORD = 8

export const yupMessages = {
	requiredFiled: 'Required field!',
	shortName: 'Enter your full name as it appears on your account.',
	invalidEmail: 'Enter a valid work email address.',
	password: {
		required: 'Enter your password',
		minLength: `Min length password ${MIN_LENGTH_PASSWORD} symbols`,
		includeExtraLetter: 'The password must contain at least one capital letter',
		includeDigit: 'The password must contain at least one number',
	},
	confirmPassword: 'Passwords do not match',
	privacyPolicy: 'You must accept the terms to continue',
}

export const initValuesRegisterScheme = {
	name: '',
	email: '',
	password: '',
	confirmPassword: '',
	privacyPolicy: false,
}

const registerScheme = yup.object().shape({
	name: yup
		.string()
		.required(yupMessages.requiredFiled)
		.min(2, yupMessages.shortName),
	email: yup
		.string()
		.required(yupMessages.requiredFiled)
		.email(yupMessages.invalidEmail),
	password: yup
		.string()
		.required(yupMessages.password.required)
		.min(MIN_LENGTH_PASSWORD, yupMessages.password.minLength),
	confirmPassword: yup
		.string()
		.required(yupMessages.confirmPassword)
		.oneOf([yup.ref('password')], yupMessages.confirmPassword),
	privacyPolicy: yup.boolean().oneOf([true], yupMessages.privacyPolicy),
})

export default registerScheme
