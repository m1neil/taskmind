import { useState } from 'react'
import Card, { ErrorMessage, LoginLink } from '@/features/auth/recovery/Card'
import { useForgotPasswordMutation } from '@/features/auth/recovery/api'
import s from '@/features/auth/recovery/recovery.module.scss'

export default function ForgotPassPage() {
	const [email, setEmail] = useState('')
	const [sentTo, setSentTo] = useState('')
	const [resent, setResent] = useState(false)
	const [send, { isLoading, error, reset }] = useForgotPasswordMutation()

	async function request(address) {
		setResent(false)
		const result = await send({ email: address })
		if (!result.error) {
			setResent(Boolean(sentTo))
			setSentTo(address)
		}
	}

	if (sentTo) return <Card icon="email" label="Check your email" title="Reset link requested"
		text={`If ${sentTo} is linked to a TaskMind account, you’ll receive an email with a link to choose a new password.`}>
		<p className={s.note}><span aria-hidden="true">ⓘ</span>Didn't get the email? Check your spam folder, then resend the link below.</p>
		<LoginLink primary />
		<button className={s.secondary} disabled={isLoading} onClick={() => request(sentTo)}>{isLoading ? 'Sending…' : '↻  Resend email'}</button>
		{resent && <p role="status">A new link has been requested.</p>}
		<ErrorMessage error={error} />
		<p className={s.center}>Used the wrong address? <button className={s.link} disabled={isLoading} onClick={() => {
			reset(); setEmail(''); setSentTo(''); setResent(false)
		}}>Start over</button></p>
	</Card>

	return <Card label="Password reset" title="Reset your password" text="Enter the email linked to your TaskMind account and we’ll send you a secure reset link.">
		<form className={s.form} onSubmit={e => { e.preventDefault(); request(email.trim()) }}>
			<label className={s.field}>Work email<input required type="email" autoComplete="email" placeholder="alex.kim@company.com" value={email} onChange={e => setEmail(e.target.value)} /></label>
			<button className={s.primary} disabled={isLoading}>{isLoading && <span aria-hidden="true" className={`--icon-loader ${s.spin}`} />}{isLoading ? 'Sending reset link' : 'Send reset link'}</button>
			<ErrorMessage error={error} />
		</form>
		<p className={s.note}><span aria-hidden="true">ⓘ</span>Reset links expire after one hour. Check your spam folder if the email does not arrive.</p>
		<LoginLink />
	</Card>
}
