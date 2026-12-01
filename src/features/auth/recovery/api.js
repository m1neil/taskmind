import { baseApi } from '@/shared/api/baseApi'

const post = url => ({
	query: body => ({ url: `auth/${url}`, method: 'POST', body }),
	extraOptions: { skipAuth: true },
})

export const { useForgotPasswordMutation, useResetPasswordMutation, useResendVerificationMutation } =
	baseApi.injectEndpoints({
		endpoints: build => ({
			forgotPassword: build.mutation(post('forgot-password')),
			resetPassword: build.mutation(post('reset-password')),
			resendVerification: build.mutation(post('resend-verification')),
		}),
	})
