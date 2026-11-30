import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { updateUser } from '@/entities/session'
import {
	useGetProfileQuery,
	useUpdateProfileMutation,
} from '@/entities/profile/api/profileApi'
import Card from '../components/Card'
import styles from '../SettingsPage.module.scss'

const pad = value => String(value).padStart(2, '0')

function initials(name = '') {
	const parts = name.trim().split(/\s+/).filter(Boolean)
	if (!parts.length) return '?'
	return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}

function zoneLabel() {
	const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
	const offset = -new Date().getTimezoneOffset()
	const sign = offset >= 0 ? '+' : '-'
	const hours = pad(Math.floor(Math.abs(offset) / 60))
	const minutes = pad(Math.abs(offset) % 60)
	return { zone, label: `UTC${sign}${hours}:${minutes} — ${zone.replaceAll('_', ' ')}` }
}

const message = error =>
	error?.data?.error?.message ??
	error?.data?.detail ??
	'The profile could not be saved. Please retry.'

export default function ProfileSection() {
	const { data, isLoading, isError, refetch } = useGetProfileQuery()
	const [save, { isLoading: saving }] = useUpdateProfileMutation()
	const dispatch = useDispatch()
	const [draft, setDraft] = useState(null)
	const [status, setStatus] = useState(null)
	const { zone, label } = zoneLabel()

	const serverForm = data
		? {
				fullName: data.fullName ?? '',
				start: data.workingHoursStart ?? '09:00',
				end: data.workingHoursEnd ?? '18:00',
			}
		: null
	const form = draft ?? serverForm

	const field = (key, value) => {
		setDraft(current => ({ ...(current ?? form), [key]: value }))
		setStatus(null)
	}

	const dirty =
		!!draft &&
		!!serverForm &&
		(form.fullName !== serverForm.fullName ||
			form.start !== serverForm.start ||
			form.end !== serverForm.end)

	function reset() {
		setDraft(null)
		setStatus(null)
	}

	async function submit(event) {
		event.preventDefault()
		if (!form) return
		if (!form.fullName.trim()) {
			return setStatus({ kind: 'error', text: 'Enter your full name.' })
		}
		if (form.end <= form.start) {
			return setStatus({
				kind: 'error',
				text: 'Working hours must end after they start.',
			})
		}
		try {
			const updated = await save({
				fullName: form.fullName.trim(),
				workingHoursStart: form.start,
				workingHoursEnd: form.end,
			}).unwrap()
			dispatch(updateUser(updated))
			setDraft(null)
			setStatus({ kind: 'ok', text: 'Profile saved.' })
		} catch (error) {
			setStatus({ kind: 'error', text: message(error) })
		}
	}

	return (
		<Card
			id="profile"
			title="Profile"
			description="Manage your personal information and preferences"
		>
			{isLoading && (
				<p className={styles.muted} role="status">
					Loading your profile…
				</p>
			)}

			{isError && (
				<div className={styles.inlineError} role="alert">
					<span>We could not load your profile.</span>
					<button type="button" onClick={refetch}>
						Try again
					</button>
				</div>
			)}

			{data && form && (
				<>
					<div className={styles.identity}>
						<span className={styles.avatar} aria-hidden="true">
							{initials(form.fullName || data.fullName)}
						</span>
						<div className={styles.identityText}>
							<strong>{form.fullName || data.fullName}</strong>
							<small>{data.email}</small>
							<button
								type="button"
								className={styles.photoButton}
								disabled
								title="Photo upload is not available yet"
							>
								<i className="--icon-camera" aria-hidden="true" />
								Change photo
							</button>
						</div>
					</div>

					<form className={styles.profileForm} onSubmit={submit}>
						<div className={styles.fieldGrid}>
							<label className={styles.field}>
								<span>Full Name</span>
								<input
									type="text"
									maxLength={200}
									required
									value={form.fullName}
									onChange={event => field('fullName', event.target.value)}
								/>
							</label>

							<label className={styles.field}>
								<span>Email</span>
								<input
									type="email"
									value={data.email}
									readOnly
									title="Email changes are not supported yet"
								/>
							</label>

							<div className={styles.field}>
								<span>Time Zone</span>
								<div className={styles.iconField}>
									<i className="--icon-globe" aria-hidden="true" />
									<input
										type="text"
										value={label}
										readOnly
										title={zone}
										aria-label="Time zone"
									/>
								</div>
								<small className={styles.hint}>
									Detected from your browser.
								</small>
							</div>

							<div className={styles.field}>
								<span>Working Hours</span>
								<div className={styles.hours}>
									<div className={styles.iconField}>
										<i className="--icon-clock" aria-hidden="true" />
										<input
											type="time"
											required
											aria-label="Working hours start"
											value={form.start}
											onChange={event => field('start', event.target.value)}
										/>
									</div>
									<em>to</em>
									<div className={styles.iconField}>
										<i className="--icon-clock" aria-hidden="true" />
										<input
											type="time"
											required
											aria-label="Working hours end"
											value={form.end}
											onChange={event => field('end', event.target.value)}
										/>
									</div>
								</div>
								<small className={styles.hint}>
									Used by AI to calculate your daily capacity.
								</small>
							</div>
						</div>

						<footer className={styles.cardFooter}>
							{status && (
								<p
									className={status.kind === 'error' ? styles.error : styles.saved}
									role={status.kind === 'error' ? 'alert' : 'status'}
								>
									{status.text}
								</p>
							)}
							<button
								type="button"
								className={styles.secondary}
								disabled={!dirty || saving}
								onClick={reset}
							>
								Cancel
							</button>
							<button
								type="submit"
								className={styles.primary}
								disabled={!dirty || saving}
							>
								<i className="--icon-save" aria-hidden="true" />
								{saving ? 'Saving…' : 'Save changes'}
							</button>
						</footer>
					</form>
				</>
			)}
		</Card>
	)
}
