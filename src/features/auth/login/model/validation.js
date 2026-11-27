import * as yup from 'yup'

export const MIN_LENGTH_PASSWORD = 8

export const yupMessages = {
	requiredFiled: 'Required field!',
	invalidEmail: 'Enter a valid work email address.',
	password: {
		required: 'Enter your password',
		minLength: `Min length password ${MIN_LENGTH_PASSWORD} symbols`,
		includeExtraLetter: 'The password must contain at least one capital letter',
		includeDigit: 'The password must contain at least one number',
	},
	rememberMe: 'You must accept the terms to continue',
}

export const initValuesLoginScheme = {
	email: 'admin@gmail.com',
	password: 'admin123',
	rememberMe: false,
}

const loginScheme = yup.object().shape({
	email: yup
		.string()
		.required(yupMessages.requiredFiled)
		.email(yupMessages.invalidEmail),
	password: yup
		.string()
		.required(yupMessages.password.required)
		.min(MIN_LENGTH_PASSWORD, yupMessages.password.minLength),
	rememberMe: yup.boolean().oneOf([true], yupMessages.rememberMe),
})

export default loginScheme
