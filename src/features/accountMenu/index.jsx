import { useEffect, useId, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router'
import { logout, sessionApi, storedSession } from '@/entities/session'
import routes from '@/shared/config/routes/frontRoutes'
import s from './menu.module.scss'

export default function AccountMenu({ children, triggerClass, above = false }) {
	const [open, setOpen] = useState(false)
	const root = useRef(null)
	const trigger = useRef(null)
	const id = useId()
	const navigate = useNavigate()
	const dispatch = useDispatch()
	const [revoke] = sessionApi.useSignOutMutation()
	const [signingOut, setSigningOut] = useState(false)
	const visible = open || signingOut

	useEffect(() => {
		if (!open) return
		function dismiss(event) {
			if (!root.current?.contains(event.target)) setOpen(false)
		}
		document.addEventListener('pointerdown', dismiss)
		return () => document.removeEventListener('pointerdown', dismiss)
	}, [open])

	async function signOut() {
		if (signingOut) return
		setSigningOut(true)
		const session = storedSession()
		if (session) await revoke(session.token)
		session?.remove()
		dispatch(logout())
		dispatch(sessionApi.util.resetApiState())
		navigate(routes.pages.authLayout.LoginPage.navigationPath, { replace: true })
	}

	return (
		<div ref={root} className={s.root}
			onPointerEnter={e => { if (e.pointerType === 'mouse') setOpen(true) }}
			onPointerLeave={() => {
				if (!root.current.contains(document.activeElement)) setOpen(false)
			}}
			onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
			onKeyDown={e => {
				if (open && e.key === 'Escape') {
					setOpen(false)
					trigger.current.focus()
				}
			}}>
			<button ref={trigger} type="button" className={triggerClass} aria-label="Account menu"
				aria-expanded={visible} aria-controls={id} onClick={() => setOpen(true)}>
				{children}
			</button>
			<div inert={!visible} data-open={visible} id={id} className={`${s.menu} ${above ? s.above : ''}`}>
				<Link inert={signingOut} to={`${routes.pages.mainLayout.SettingsPage.navigationPath}#profile`}
					onClick={() => setOpen(false)}>Profile</Link>
				<button type="button" disabled={signingOut} onClick={signOut}>
					{signingOut && <span className={s.spinner} aria-hidden="true" />}
					<span aria-live="polite">{signingOut ? 'Signing out…' : 'Sign out'}</span>
				</button>
			</div>
		</div>
	)
}
