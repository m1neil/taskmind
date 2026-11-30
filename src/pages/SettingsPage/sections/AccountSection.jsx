import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router'
import {
	useChangePasswordMutation,
	useDeleteAccountMutation,
	useGetProfileQuery,
} from '@/entities/profile/api/profileApi'
import { logout } from '@/entities/session'
import { storedSession } from '@/entities/session/model/refreshTokenStorage'
import { taskApi } from '@/entities/task'
import { baseApi } from '@/shared/api/baseApi'
import frontRoutes from '@/shared/config/routes/frontRoutes'
import store from '@/app/store'
import { Modal } from '@/pages/CalendarPage/EventDialog'
import Card from '../components/Card'
import styles from '../SettingsPage.module.scss'

const message = (error, fallback) =>
	error?.data?.error?.message ?? error?.data?.detail ?? fallback

const day = value => {
	const pad = number => String(number).padStart(2, '0')
	return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

function ChangePasswordDialog({ onClose }) {
	const [change, { isLoading }] = useChangePasswordMutation()
	const [draft, setDraft] = useState({
		oldPassword: '',
		newPassword: '',
		confirmation: '',
	})
	const [status, setStatus] = useState(null)

	const field = (key, value) => {
		setDraft(current => ({ ...current, [key]: value }))
		setStatus(null)
	}

	async function submit(event) {
		event.preventDefault()
		if (!draft.oldPassword) {
			return setStatus({ kind: 'error', text: 'Enter your current password.' })
		}
		if (draft.newPassword.length < 8) {
			return setStatus({
				kind: 'error',
				text: 'The new password must be at least 8 characters.',
			})
		}
		if (draft.newPassword !== draft.confirmation) {
			return setStatus({ kind: 'error', text: 'The passwords do not match.' })
		}
		try {
			await change({
				oldPassword: draft.oldPassword,
				newPassword: draft.newPassword,
				newPasswordConfirmation: draft.confirmation,
			}).unwrap()
			setDraft({ oldPassword: '', newPassword: '', confirmation: '' })
			setStatus({
				kind: 'ok',
				text: 'Password changed. Use the new password next time you sign in.',
			})
		} catch (error) {
			setStatus({
				kind: 'error',
				text: message(error, 'The password could not be changed. Please retry.'),
			})
		}
	}

	return (
		<Modal title="Change password" onClose={onClose} busy={isLoading}>
			<form className={styles.dialogForm} onSubmit={submit}>
				<label className={styles.field}>
					<span>Current password</span>
					<input
						type="password"
						autoFocus
						autoComplete="current-password"
						required
						value={draft.oldPassword}
						onChange={event => field('oldPassword', event.target.value)}
					/>
				</label>
				<label className={styles.field}>
					<span>New password</span>
					<input
						type="password"
						autoComplete="new-password"
						required
						minLength={8}
						value={draft.newPassword}
						onChange={event => field('newPassword', event.target.value)}
					/>
					<small className={styles.hint}>At least 8 characters.</small>
				</label>
				<label className={styles.field}>
					<span>Confirm new password</span>
					<input
						type="password"
						autoComplete="new-password"
						required
						value={draft.confirmation}
						onChange={event => field('confirmation', event.target.value)}
					/>
				</label>
				{status && (
					<p
						className={status.kind === 'error' ? styles.error : styles.saved}
						role={status.kind === 'error' ? 'alert' : 'status'}
					>
						{status.text}
					</p>
				)}
				<footer className={styles.dialogFooter}>
					<button
						type="button"
						className={styles.secondary}
						disabled={isLoading}
						onClick={onClose}
					>
						{status?.kind === 'ok' ? 'Done' : 'Cancel'}
					</button>
					{status?.kind !== 'ok' && (
						<button type="submit" className={styles.primary} disabled={isLoading}>
							{isLoading ? 'Saving…' : 'Change password'}
						</button>
					)}
				</footer>
			</form>
		</Modal>
	)
}

function DeleteAccountDialog({ onClose, onDeleted }) {
	const [remove, { isLoading }] = useDeleteAccountMutation()
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')

	async function submit(event) {
		event.preventDefault()
		if (!password) return setError('Enter your password to continue.')
		try {
			await remove({ password }).unwrap()
			onDeleted()
		} catch (cause) {
			setError(
				message(
					cause,
					'The account could not be deleted. Check the password and retry.',
				),
			)
		}
	}

	return (
		<Modal title="Delete account" onClose={onClose} busy={isLoading}>
			<form className={styles.dialogForm} onSubmit={submit}>
				<p className={styles.dangerText}>
					This permanently deletes your account, tasks, events and chats. This
					action cannot be undone.
				</p>
				<label className={styles.field}>
					<span>Password</span>
					<input
						type="password"
						autoFocus
						autoComplete="current-password"
						required
						value={password}
						onChange={event => {
							setPassword(event.target.value)
							setError('')
						}}
					/>
				</label>
				{error && (
					<p className={styles.error} role="alert">
						{error}
					</p>
				)}
				<footer className={styles.dialogFooter}>
					<button
						type="button"
						className={styles.secondary}
						disabled={isLoading}
						onClick={onClose}
					>
						Cancel
					</button>
					<button
						type="submit"
						className={styles.dangerButton}
						disabled={isLoading || !password}
					>
						<i className="--icon-trash" aria-hidden="true" />
						{isLoading ? 'Deleting…' : 'Delete forever'}
					</button>
				</footer>
			</form>
		</Modal>
	)
}

export default function AccountSection() {
	const { data: profile } = useGetProfileQuery()
	const [dialog, setDialog] = useState(null)
	const [status, setStatus] = useState(null)
	const [exporting, setExporting] = useState(false)
	const dispatch = useDispatch()
	const navigate = useNavigate()

	async function exportData() {
		setExporting(true)
		setStatus(null)
		try {
			const now = new Date()
			const from = new Date(now)
			from.setFullYear(from.getFullYear() - 1)
			const to = new Date(now)
			to.setFullYear(to.getFullYear() + 1)
			const [tasks, events, categories] = await Promise.all([
				store
					.dispatch(
						taskApi.endpoints.getTasks.initiate(undefined, {
							subscribe: false,
						}),
					)
					.unwrap(),
				store
					.dispatch(
						taskApi.endpoints.getEvents.initiate(
							{ startDate: day(from), endDate: day(to) },
							{ subscribe: false },
						),
					)
					.unwrap(),
				store
					.dispatch(
						taskApi.endpoints.getCategories.initiate(undefined, {
							subscribe: false,
						}),
					)
					.unwrap(),
			])
			const payload = {
				exportedAt: now.toISOString(),
				profile,
				tasks,
				events,
				categories,
			}
			const file = new Blob([JSON.stringify(payload, null, 2)], {
				type: 'application/json',
			})
			const url = URL.createObjectURL(file)
			const link = document.createElement('a')
			link.href = url
			link.download = `taskmind-export-${day(now)}.json`
			document.body.appendChild(link)
			link.click()
			link.remove()
			URL.revokeObjectURL(url)
			setStatus({ kind: 'ok', text: 'Your data was downloaded.' })
		} catch (error) {
			setStatus({
				kind: 'error',
				text: message(error, 'Your data could not be exported. Please retry.'),
			})
		} finally {
			setExporting(false)
		}
	}

	function finishDeletion() {
		storedSession()?.remove()
		dispatch(logout())
		dispatch(baseApi.util.resetApiState())
		navigate(frontRoutes.pages.authLayout.LoginPage.navigationPath, {
			replace: true,
		})
	}

	return (
		<Card
			id="account"
			title="Account"
			description="Manage access to your TaskMind account"
		>
			<div className={styles.accountActions}>
				<button
					type="button"
					className={styles.secondary}
					onClick={() => setDialog('password')}
				>
					<i className="--icon-lock" aria-hidden="true" />
					Change password
				</button>
				<button
					type="button"
					className={styles.linkButton}
					disabled={exporting}
					title="Downloads tasks, events, and categories as JSON"
					onClick={exportData}
				>
					<i className="--icon-download" aria-hidden="true" />
					{exporting ? 'Preparing export…' : 'Export my data'}
				</button>
			</div>

			{status && (
				<p
					className={status.kind === 'error' ? styles.error : styles.saved}
					role={status.kind === 'error' ? 'alert' : 'status'}
				>
					{status.text}
				</p>
			)}

			<div className={styles.dangerZone}>
				<p>
					Permanently delete your account and all associated data. This action
					cannot be undone.
				</p>
				<button
					type="button"
					className={styles.dangerButton}
					onClick={() => setDialog('delete')}
				>
					<i className="--icon-trash" aria-hidden="true" />
					Delete account
				</button>
			</div>

			{dialog === 'password' && (
				<ChangePasswordDialog onClose={() => setDialog(null)} />
			)}
			{dialog === 'delete' && (
				<DeleteAccountDialog
					onClose={() => setDialog(null)}
					onDeleted={finishDeletion}
				/>
			)}
		</Card>
	)
}
