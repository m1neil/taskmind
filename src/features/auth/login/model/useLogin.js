import { useDispatch } from 'react-redux'
import { useLoginMutation } from '../api/loginApi'
import { setCredentials } from '@/entities/session'

const useLogin = () => {
	const dispatch = useDispatch()
	const [loginMutation, { isLoading, error }] = useLoginMutation()

	const login = async credentials => {
		const result = await loginMutation(credentials).unwrap()
		dispatch(setCredentials(result))
		return result
	}

	return { login, isLoading, error }
}

export default useLogin
