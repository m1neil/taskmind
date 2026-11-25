import { useEffect, useRef, useState } from 'react'
import Select from '../Select'
import s from './SchedulePicker.module.scss'

const pad = n => String(n).padStart(2, '0')
const key = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
const options = length => Array.from({length}, (_,i) => ({value:i,label:pad(i)}))
const hours = options(24), minutes = options(60)

export default function SchedulePicker({duration = false, value, onChange}) {
	const root = useRef(null), trigger = useRef(null)
	const [open,setOpen] = useState(false)
	const [month,setMonth] = useState(new Date())
	const date = !duration && value ? new Date(value) : new Date()
	const total = Number(value) || 0
	const h = duration ? Math.floor(total/60) : value ? date.getHours() : 9
	const m = duration ? total%60 : value ? date.getMinutes() : 0
	const label = duration ? 'Estimated duration' : 'Deadline'
	const display = !value ? label : duration ? `${h ? `${h}h ` : ''}${m || !h ? `${m}m` : ''}` :
		`${date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})} · ${pad(h)}:${pad(m)}`
	function time(hour,minute) {
		onChange(duration ? (hour*60+minute || '') : `${key(date)}T${pad(hour)}:${pad(minute)}`)
	}
	function close(){setOpen(false);trigger.current?.focus()}
	useEffect(()=>{
		if(!open)return
		const outside=e=>{if(!root.current?.contains(e.target))setOpen(false)}
		document.addEventListener('pointerdown',outside)
		return ()=>document.removeEventListener('pointerdown',outside)
	},[open])
	const first = new Date(month.getFullYear(),month.getMonth(),1)
	const offset = (first.getDay()+6)%7
	const length = new Date(month.getFullYear(),month.getMonth()+1,0).getDate()
	return <div ref={root} className={s.picker} onBlur={e=>{if(e.relatedTarget&&!root.current.contains(e.relatedTarget))setOpen(false)}}
		onKeyDown={e=>{if(open&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}}>
		<button ref={trigger} type="button" className={s.trigger} aria-label={`${label}: ${display}`} aria-expanded={open} onClick={()=>{setMonth(date);setOpen(!open)}}>
			<i className={duration?'--icon-clock':'--icon-calendar'}/>{display}</button>
		{open&&<section className={s.popup} aria-label={label}>
			{!duration&&<>
				<div className={s.heading}><button type="button" aria-label="Previous month" onClick={()=>setMonth(new Date(first.getFullYear(),first.getMonth()-1,1))}>‹</button>
					<b aria-live="polite">{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</b>
					<button type="button" aria-label="Next month" onClick={()=>setMonth(new Date(first.getFullYear(),first.getMonth()+1,1))}>›</button></div>
				<div className={s.days}>{['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=><small key={d}>{d}</small>)}
					{Array.from({length},(_,i)=>{
						const day = key(new Date(first.getFullYear(),first.getMonth(),i+1))
						return <button key={day} type="button" style={!i?{gridColumnStart:offset+1}:undefined} aria-label={day}
							aria-current={day===key(new Date())?'date':undefined} aria-pressed={Boolean(value&&day===key(date))}
							onClick={()=>onChange(`${day}T${pad(h)}:${pad(m)}`)}>{i+1}</button>
					})}</div></>}
			<div className={s.time}><div><small>Hours</small>{duration?
				<input aria-label="Duration hours" type="number" min="0" max="9999" value={h} onChange={e=>time(Math.max(0,Math.min(9999,Math.trunc(Number(e.target.value)))),m)}/>:
				<Select label="Hours" value={h} options={hours} onChange={v=>time(v,m)}/>}</div>
				<div><small>Minutes</small><Select label="Minutes" value={m} options={minutes} onChange={v=>time(h,v)}/></div></div>
			<div className={s.actions}><button type="button" onClick={()=>{onChange('');close()}}>Clear</button><button type="button" onClick={close}>Done</button></div>
		</section>}
	</div>
}
