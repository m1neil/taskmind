import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Card, { ErrorMessage, LoginLink } from '@/features/auth/recovery/Card'
import { useResetPasswordMutation } from '@/features/auth/recovery/api'
import s from '@/features/auth/recovery/recovery.module.scss'

export default function ResetPasswordPage() {
	const [params] = useSearchParams()
	const token = params.get('token')
	const [mismatch, setMismatch] = useState(false)
	const [save, { isLoading, error, isSuccess }] = useResetPasswordMutation()
	if (isSuccess) return <Card icon="check" label="Password reset" title="Password updated" text="You can now log in with your new password."><LoginLink primary /></Card>
	return <Card label="Password reset" title={token ? 'Choose a new password' : 'Reset link missing'} text={token ? 'Use at least 8 characters for your new password.' : 'Open the link from your email or request another one.'}>
		{token && <form className={s.form} onChange={() => setMismatch(false)} onSubmit={async e => {
			e.preventDefault()
			const fields = new FormData(e.currentTarget)
			const newPassword = fields.get('password')
			const newPasswordConfirmation = fields.get('confirmation')
			if (newPassword !== newPasswordConfirmation) { setMismatch(true); return }
			await save({ token, newPassword, newPasswordConfirmation })
		}}>
			<label className={s.field}>New password<input name="password" type="password" minLength={8} autoComplete="new-password" required /></label>
			<label className={s.field}>Confirm password<input name="confirmation" type="password" autoComplete="new-password" required /></label>
			{mismatch && <p className={s.error} role="alert">The passwords don’t match.</p>}
			<ErrorMessage error={error} />
			<button className={s.primary} disabled={isLoading}>{isLoading ? 'Saving…' : 'Save new password'}</button>
		</form>}
		<Link className={s.link} to="/auth/forgot-password">Request a new reset link</Link>
		<LoginLink />
	</Card>
}
