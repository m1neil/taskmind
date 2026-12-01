import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import Card, { ErrorMessage, LoginLink } from '@/features/auth/recovery/Card'
import { useResendVerificationMutation } from '@/features/auth/recovery/api'
import { useVerificationMutation } from '@/features/auth/login/api/loginApi'
import s from '@/features/auth/recovery/recovery.module.scss'

export default function VerifyEmailPage() {
	const [params] = useSearchParams()
	const token = params.get('token')
	const location = useLocation()
	const [email, setEmail] = useState(location.state?.email ?? '')
	const [verify, verification] = useVerificationMutation()
	const [resend, delivery] = useResendVerificationMutation()
	const navigate = useNavigate()
	useEffect(() => {
		if (!verification.isSuccess) return
		const timeout = setTimeout(() => navigate('/auth/login', { replace: true }), 10000)
		return () => clearTimeout(timeout)
	}, [navigate, verification.isSuccess])
	if (verification.isSuccess) return <Card icon="check" label="Email verified" title="Account activated" text="Your email address is confirmed. You’ll be redirected to log in in 10 seconds."><LoginLink primary /></Card>
	return <Card icon="email" label="Account activation" title={token ? 'Confirm your email' : 'Check your email'}
		text={token ? 'Confirm this email address to activate your TaskMind account.' : 'Open the activation link in your inbox. If you need another email, request one below.'}>
		{token && <button className={s.primary} disabled={verification.isLoading} onClick={() => verify({ token })}>{verification.isLoading ? 'Activating…' : 'Activate account'}</button>}
		<ErrorMessage error={verification.error} />
		{(!token || verification.isError) && <form className={s.form} onSubmit={e => { e.preventDefault(); resend({ email: email.trim() }) }}>
			<label className={s.field}>Work email<input type="email" required autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); delivery.reset() }} /></label>
			<button className={s.secondary} disabled={delivery.isLoading}>{delivery.isLoading ? 'Sending…' : 'Resend activation email'}</button>
			{delivery.isSuccess && <p role="status">If the account is awaiting activation, check your inbox for a new link.</p>}
			<ErrorMessage error={delivery.error} />
		</form>}
		<LoginLink />
	</Card>
}
