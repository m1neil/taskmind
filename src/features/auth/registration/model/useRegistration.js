import { Controller, useForm } from 'react-hook-form'
import registerScheme, { initValuesRegisterScheme } from './validation'
import { yupResolver } from '@hookform/resolvers/yup'
import { useMemo } from 'react'

const useRegistration = () => {
	const form = useForm({
		mode: 'onSubmit',
		defaultValues: initValuesRegisterScheme,
		resolver: yupResolver(registerScheme),
	})

	const fields = useMemo(
		() => ({
			Controller,
			errors: form.formState.errors,
		}),
		[form.formState.errors],
	)

	return { ...form, fields }
}

export default useRegistration
