import { useForm } from 'react-hook-form'
import registerScheme, { initValuesRegisterScheme } from './validation'
import { yupResolver } from '@hookform/resolvers/yup'

const useRegistration = () => {
	const form = useForm({
		mode: 'onChange',
		defaultValues: initValuesRegisterScheme,
		resolver: yupResolver(registerScheme),
	})

	console.log('form data', form)

	return { errors: form.formState.errors, ...form }
}

export default useRegistration
