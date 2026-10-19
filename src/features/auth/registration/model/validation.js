import * as yup from 'yup'

export const yupMessages = {
	requiredFiled: 'Required field!',
	shortName: 'Enter your full name as it appears on your account.',
	invalidEmail: 'Enter a valid work email address.',
	password: {
		required: 'Введите пароль',
		minLength: 'Min length password 6 symbols',
		includeExtraLetter: 'Пароль должен содержать хотя бы одну заглавную букву',
		includeDigit: 'Пароль должен содержать хотя бы одну цифру',
	},
	confirmPassword: 'Passwords do not match.',
	privacyPolicy: 'You must accept the terms to continue.',
}

export const initValuesRegisterScheme = {
	name: '',
	email: '',
	password: '',
	confirmPassword: '',
	privacyPolicy: false,
}

// Object.values(yupMessages.password).indexOf(errorMessage)
export const getAccessLevelPassword = errorMessage => {
	const errorMessages = Object.values(yupMessages.password)
	return errorMessages.indexOf(errorMessage)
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
		.min(6, yupMessages.password.minLength)
		.matches(/[A-ZА-Я]/, yupMessages.password.includeExtraLetter)
		.matches(/[0-9]/, yupMessages.password.includeDigit),
	confirmPassword: yup
		.string()
		.required(yupMessages.confirmPassword)
		.oneOf([yup.ref('password')], yupMessages.confirmPassword),
	privacyPolicy: yup.boolean().oneOf([true], yupMessages.privacyPolicy),
})

export default registerScheme
