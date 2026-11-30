import { useEffect, useState } from 'react'
import {
	useGetAppearanceQuery,
	useUpdateAppearanceMutation,
} from '@/entities/profile/api/profileApi'
import {
	accentColors,
	applyAppearance,
	defaultAppearance,
} from '@/shared/lib/appearance'
import Card from '../components/Card'
import styles from '../SettingsPage.module.scss'

const themes = [
	{ value: 'dark', label: 'Dark', available: true },
	{ value: 'light', label: 'Light', available: false },
	{ value: 'system', label: 'System', available: true },
]

const normalizeAccent = value =>
	/^#[0-9a-f]{6}$/i.test(value ?? '')
		? value.toLowerCase()
		: defaultAppearance.accentColor

const normalizeTheme = value => (value === 'system' ? 'system' : 'dark')

const message = error =>
	error?.data?.error?.message ??
	'The appearance could not be saved. Please retry.'

export default function AppearanceSection() {
	const { data, isLoading, isError, refetch } = useGetAppearanceQuery()
	const [save, { isLoading: saving }] = useUpdateAppearanceMutation()
	const [draft, setDraft] = useState(null)
	const [status, setStatus] = useState(null)

	const serverTheme = normalizeTheme(data?.theme)
	const serverAccent = normalizeAccent(data?.accentColor)
	const theme = draft?.theme ?? serverTheme
	const accent = draft?.accentColor ?? serverAccent

	useEffect(() => {
		if (!data) return
		// Server values also become the cache, so the next visit starts with them.
		applyAppearance({ theme: serverTheme, accentColor: serverAccent })
	}, [data, serverTheme, serverAccent])

	const dirty =
		!!draft && (theme !== serverTheme || accent !== serverAccent)

	function chooseTheme(value) {
		const next = { theme: value, accentColor: accent }
		setDraft(next)
		setStatus(null)
		applyAppearance(next, { cache: false })
	}

	function chooseAccent(value) {
		const next = { theme, accentColor: value }
		setDraft(next)
		setStatus(null)
		applyAppearance(next, { cache: false })
	}

	function cancel() {
		setDraft(null)
		setStatus(null)
		applyAppearance({ theme: serverTheme, accentColor: serverAccent })
	}

	async function submit() {
		try {
			const updated = await save({
				theme,
				accentColor: accent.toUpperCase(),
			}).unwrap()
			applyAppearance({
				theme: updated.theme,
				accentColor: updated.accentColor,
			})
			setDraft(null)
			setStatus({ kind: 'ok', text: 'Appearance saved.' })
		} catch (error) {
			setStatus({ kind: 'error', text: message(error) })
		}
	}

	return (
		<Card
			id="appearance"
			title="Appearance"
			description="Personalize how TaskMind looks"
		>
			{isLoading && (
				<p className={styles.muted} role="status">
					Loading appearance…
				</p>
			)}

			{isError && (
				<div className={styles.inlineError} role="alert">
					<span>We could not load your appearance settings.</span>
					<button type="button" onClick={refetch}>
						Try again
					</button>
				</div>
			)}

			{data && (
				<>
					<div className={styles.group}>
						<span className={styles.groupLabel}>Theme</span>
						<div className={styles.themes}>
							{themes.map(option => (
								<button
									key={option.value}
									type="button"
									className={styles.themeOption}
									aria-pressed={theme === option.value}
									disabled={!option.available}
									title={
										option.available
											? undefined
											: 'The light theme is still in development'
									}
									onClick={() => chooseTheme(option.value)}
								>
									<span
										className={styles.themePreview}
										data-preview={option.value}
										aria-hidden="true"
									>
										<i className={styles.previewBar} />
										<i className={styles.previewLine} />
										<i className={styles.previewLine} />
										<i className={styles.previewLine} />
									</span>
									<span className={styles.themeLabel}>
										{option.label}
										{!option.available && (
											<small className={styles.soon}>Soon</small>
										)}
									</span>
								</button>
							))}
						</div>
					</div>

					<div className={styles.group}>
						<span className={styles.groupLabel}>Accent color</span>

						<div
							className={styles.swatches}
							role="group"
							aria-label="Accent color"
						>
							{accentColors.map(color => (
								<button
									key={color.value}
									type="button"
									style={{ '--swatch': color.value }}
									className={styles.swatch}
									aria-label={color.name}
									aria-pressed={accent === color.value}
									onClick={() => chooseAccent(color.value)}
								>
									{accent === color.value && (
										<i className="--icon-check" aria-hidden="true" />
									)}
								</button>
							))}
						</div>
					</div>

					<p className={styles.footnote}>
						The light palette is still in development, so Dark and System both
						use the dark interface.
					</p>

					<footer className={styles.cardFooter}>
						{status && (
							<p
								className={
									status.kind === 'error' ? styles.error : styles.saved
								}
								role={status.kind === 'error' ? 'alert' : 'status'}
							>
								{status.text}
							</p>
						)}
						<button
							type="button"
							className={styles.secondary}
							disabled={!dirty || saving}
							onClick={cancel}
						>
							Cancel
						</button>
						<button
							type="button"
							className={styles.primary}
							disabled={!dirty || saving}
							onClick={submit}
						>
							<i className="--icon-save" aria-hidden="true" />
							{saving ? 'Saving…' : 'Save changes'}
						</button>
					</footer>
				</>
			)}
		</Card>
	)
}
