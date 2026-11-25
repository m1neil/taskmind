import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import loginScheme, { initValuesLoginScheme } from './validation'
import { useMemo } from 'react'

const useLogin = () => {
	const form = useForm({
		mode: 'onSubmit',
		defaultValues: initValuesLoginScheme,
		resolver: yupResolver(loginScheme),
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

export default useLogin

// --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
