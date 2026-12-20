import { useEffect, useRef, useState } from 'react'
import { useCreateEventMutation, useUpdateEventMutation, useDeleteEventMutation, useCreateTaskMutation } from '@/entities/task'
import Checkbox from '@/widgets/form/Checkbox'
import Button from '@/widgets/form/Button'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import Select from '@/widgets/form/Select'
import { priorities } from '@/entities/task/model/dashboard'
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
	const [type, setType] = useState('Event')
	const [task, setTask] = useState({title:'',date,priority:1})
	const [createTask, t] = useCreateTaskMutation()
	const pad = n => String(n).padStart(2,'0')
	const [draft, setDraft] = useState(() => ({
		title: event?.title ?? '', date: event?.date ?? date, color: event?.color ?? '#6c4dff',
		isAllDay: event?.isAllDay ?? false,
		startTime: event?.startTime?.slice(0,5) ?? `${pad(hour ?? 9)}:00`,
		endTime: event?.endTime?.slice(0,5) ?? (hour === 23 ? '23:59' : `${pad((hour ?? 9)+1)}:00`),
	}))
	const [create, c] = useCreateEventMutation(), [update, u] = useUpdateEventMutation(), [remove, r] = useDeleteEventMutation()
	const busy = c.isLoading || u.isLoading || r.isLoading || t.isLoading
	const field = (key, value) => setDraft(prev => ({ ...prev, [key]: value }))
	async function save(e) {
		e.preventDefault()
		if (type === 'Task') {
			if (!task.title.trim()) return setError('Enter a task title.')
			try {
				await createTask({body:{title:task.title.trim(),priority:task.priority,dueAt:new Date(`${task.date}T09:00`).toISOString()}}).unwrap()
				onClose()
			} catch { setError('Could not save the task. Please retry.') }
			return
		}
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
	const taskField = (key,value) => setTask(prev=>({...prev,[key]:value}))
	return <Modal title={editing ? event ? 'Edit event' : `Create ${type.toLowerCase()}` : 'Event details'} {...{ onClose, busy }}>
		{!event && <div className={s.typeSwitch} role="group" aria-label="Entry type">{['Event','Task'].map(name=><button key={name} disabled={busy} aria-pressed={type===name} onClick={()=>{setType(name);setError('')}}>{name}</button>)}</div>}
		{editing ? <form onSubmit={save}><fieldset disabled={busy}>
			<label className={s.field}>Title<input required autoFocus value={type==='Task'?task.title:draft.title} onChange={e=>(type==='Task'?taskField:field)('title',e.target.value)}/></label>
			{type==='Task' ? <>
				<div className={s.field}>Deadline<SchedulePicker value={task.date} clearable={false} onChange={v=>taskField('date',v)}/></div>
				<div className={s.field}>Priority<Select label="Priority" options={priorities.map((label,value)=>({label,value}))} value={task.priority} onChange={v=>taskField('priority',v)}/></div>
			</> : <>
				<div className={s.field}>Date<SchedulePicker label="Date" value={draft.date} clearable={false} onChange={v=>field('date',v)}/></div>
				<Checkbox label="All day" controlledChecked={draft.isAllDay} notLineThrough onChange={e=>field('isAllDay',e.target.checked)}/>
				{!draft.isAllDay && <div className={s.times}>{['startTime','endTime'].map((key,i)=>{
					const label = i?'End time':'Start time'
					return <div className={s.field} key={key}>{label}<SchedulePicker mode="time" label={label} clearable={false} value={draft[key]} onChange={v=>field(key,v)}/></div>
				})}</div>}
				<div className={s.field}>Color<div className={s.palette} role="group" aria-label="Event color">{[...new Set(['#6c4dff','#3b82f6','#06b6d4','#22c55e','#f59e0b','#f97316','#ef4444','#ec4899',(event?.color??'#6c4dff').toLowerCase()])].map(color=><button key={color} type="button" style={{'--swatch':color}} aria-label={`Color ${color}`} aria-pressed={draft.color.toLowerCase()===color} onClick={()=>field('color',color)}>{draft.color.toLowerCase()===color?'✓':''}</button>)}</div></div>
			</>}
			<footer><Button type="button" border text="Cancel" onClick={onClose}/><Button type="submit" text={busy?'Saving…':`Save ${type.toLowerCase()}`}/></footer>
		</fieldset></form> : <>
			<h3 style={{borderLeft:`4px solid ${event.color}`, paddingLeft:10}}>{event.title}</h3>
			<p>{event.date} · {event.isAllDay ? 'All day' : `${clock(event.startTime)} – ${clock(event.endTime)}`}</p>
			{confirm && <p>Delete this event?</p>}
			<footer>{confirm ? <><Button border text="Cancel" disabled={busy} onClick={()=>setConfirm(false)}/><Button data-danger text="Delete event" disabled={busy} onClick={erase}/></> :
				<><Button border text="Delete" onClick={()=>setConfirm(true)}/><Button text="Edit" onClick={()=>setEditing(true)}/></>}</footer>
		</>}
		{error && <p role="alert">{error}</p>}
	</Modal>
}
