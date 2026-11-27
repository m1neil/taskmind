import { useEffect, useRef, useState } from 'react'
import { useCreateEventMutation, useUpdateEventMutation, useDeleteEventMutation } from '@/entities/task'
import { clock } from './model'
import s from './CalendarPage.module.scss'

export function Modal({ title, onClose, children, busy = false }) {
	const ref = useRef(null)
	useEffect(() => {
		const dialog = ref.current
		dialog.showModal()
		return () => dialog.close()
	}, [])
	return <dialog ref={ref} className={s.modal} aria-label={title} onCancel={e => { e.preventDefault(); if (!busy) onClose() }}>
		<header><h2>{title}</h2><button aria-label="Close dialog" disabled={busy} onClick={onClose}>×</button></header>
		{children}
	</dialog>
}

export default function EventDialog({ event, date, hour, onClose }) {
	const [editing, setEditing] = useState(!event)
	const [confirm, setConfirm] = useState(false)
	const [error, setError] = useState('')
	const pad = n => String(n).padStart(2,'0')
	const [draft, setDraft] = useState(() => ({
		title: event?.title ?? '', date: event?.date ?? date, color: event?.color ?? '#6c4dff',
		isAllDay: event?.isAllDay ?? false,
		startTime: event?.startTime?.slice(0,5) ?? `${pad(hour ?? 9)}:00`,
		endTime: event?.endTime?.slice(0,5) ?? (hour === 23 ? '23:59' : `${pad((hour ?? 9)+1)}:00`),
	}))
	const [create, c] = useCreateEventMutation(), [update, u] = useUpdateEventMutation(), [remove, r] = useDeleteEventMutation()
	const busy = c.isLoading || u.isLoading || r.isLoading
	const field = (key, value) => setDraft(prev => ({ ...prev, [key]: value }))
	async function save(e) {
		e.preventDefault()
		if (!draft.title.trim()) return setError('Enter an event title.')
		if (!draft.isAllDay && draft.startTime >= draft.endTime) return setError('End time must be after start time.')
		const body = { ...draft, title: draft.title.trim(), startTime: draft.isAllDay ? null : draft.startTime+':00', endTime: draft.isAllDay ? null : draft.endTime+':00' }
		try { await (event ? update({ id:event.id, body }) : create({ body })).unwrap(); onClose() }
		catch { setError('Could not save the event. Please retry.') }
	}
	async function erase() {
		try { await remove({id:event.id}).unwrap(); onClose() }
		catch { setError('Could not delete the event. Please retry.') }
	}
	return <Modal title={editing ? event ? 'Edit event' : 'Create event' : 'Event details'} {...{ onClose, busy }}>
		{editing ? <form onSubmit={save}><fieldset disabled={busy}>
			<label>Title<input required autoFocus value={draft.title} onChange={e=>field('title',e.target.value)}/></label>
			<label>Date<input type="date" required value={draft.date} onChange={e=>field('date',e.target.value)}/></label>
			<label className={s.inline}><input type="checkbox" checked={draft.isAllDay} onChange={e=>field('isAllDay',e.target.checked)}/>All day</label>
			{!draft.isAllDay && <div className={s.times}>{['startTime','endTime'].map((key,i)=><label key={key}>{i?'End':'Start'} time<input required type="time" value={draft[key]} onChange={e=>field(key,e.target.value)}/></label>)}</div>}
			<label className={s.inline}>Color<input type="color" value={draft.color} onChange={e=>field('color',e.target.value)}/></label>
			<footer><button type="button" onClick={onClose}>Cancel</button><button className={s.primary}>{busy?'Saving…':'Save event'}</button></footer>
		</fieldset></form> : <>
			<h3 style={{borderLeft:`4px solid ${event.color}`, paddingLeft:10}}>{event.title}</h3>
			<p>{event.date} · {event.isAllDay ? 'All day' : `${clock(event.startTime)} – ${clock(event.endTime)}`}</p>
			{confirm && <p>Delete this event?</p>}
			<footer>{confirm ? <><button disabled={busy} onClick={()=>setConfirm(false)}>Cancel</button><button disabled={busy} onClick={erase}>Delete event</button></> :
				<><button onClick={()=>setConfirm(true)}>Delete</button><button className={s.primary} onClick={()=>setEditing(true)}>Edit</button></>}</footer>
		</>}
		{error && <p role="alert">{error}</p>}
	</Modal>
}
