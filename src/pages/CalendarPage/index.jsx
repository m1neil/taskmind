import { useState } from 'react'
import { Link } from 'react-router'
import { useGetEventsQuery, useGetTasksQuery } from '@/entities/task'
import { dayKey, done } from '@/entities/task/model/dashboard'
import TaskDialog from '@/widgets/Dashboard/TaskDialog'
import Select from '@/widgets/form/Select'
import useNavigationMode from '@/shared/lib/useNavigationMode'
import EventDialog, { Modal } from './EventDialog'
import { visibleDays, navigate, timedLayout, clock } from './model'
import s from './CalendarPage.module.scss'

const modes = ['Day','3-Day','Week','Month']
const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const hours = Array.from({length:24}, (_,i)=>String(i).padStart(2,'0')+':00')
const format = (date, options) => date.toLocaleDateString('en-US', options)
const fullDate = date => format(date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})
const entryKey = e => `${e.kind}:${e.id}`

function Chip({entry, open, style}) {
	const task = entry.kind === 'task'
	const text = entry.title + (entry.startTime ? ` · ${clock(entry.startTime)}` : '')
	return <button className={s.chip} title={text} aria-label={`${task?'Task':'Event'}: ${text}`}
		style={{'--tint':entry.color,...style}} data-complete={task && done(entry) || undefined} onClick={()=>open(entry)}>
		<i aria-hidden="true" className={task?'--icon-check-square':'--icon-calendar'}/><span>{text}</span>
	</button>
}

function Month({days,selected,select,entries,open,more,compact}) {
	const today = dayKey(new Date())
	return <div className={s.month} style={{'--weeks':days.length/7}}>
		{weekdays.map(label=><div className={s.weekday} key={label}>{label}</div>)}
		{days.map(day=>{
			const key = dayKey(day), items = entries[key] ?? []
			if (compact) return <button key={key} className={s.compactDay}
				type="button" onClick={()=>select(day)} aria-pressed={key===dayKey(selected)}
				aria-label={`${fullDate(day)}: ${items.length} entries`}
				data-out={day.getMonth()!==selected.getMonth() || undefined}>
				<b aria-current={key===today?'date':undefined}>{day.getDate()}</b>
				{items.length > 0 && <span className={s.markers} aria-hidden="true">{items.length}</span>}
			</button>
			return <div className={s.cell} key={key} data-out={day.getMonth()!==selected.getMonth() || undefined}
				data-selected={key===dayKey(selected) || undefined}>
				<button className={s.pick} aria-label={`Select ${fullDate(day)}`} onClick={()=>select(day)}>
					<span data-today={key===today || undefined}>{day.getDate()}</span>
				</button>
				<div className={s.cellItems}>{items.slice(0,2).map(e=><Chip key={entryKey(e)} entry={e} open={open}/>)}
					{items.length>2 && <button className={s.more} onClick={()=>more(day)}>+{items.length-2} more</button>}
				</div>
			</div>
		})}
	</div>
}

function Timeline({ days, entries, open, add }) {
	return <div className={s.timeline} style={{'--days':days.length}}>
		<div className={s.timelineHead}><span/>{days.map(d=><b key={dayKey(d)}>{format(d,{weekday:'short',month:'short',day:'numeric'})}</b>)}
			<small>All day</small>{days.map(d=><div key={dayKey(d)}>{(entries[dayKey(d)]??[]).filter(e=>!e.startTime).map(e=><Chip key={entryKey(e)} entry={e} open={open}/>)}</div>)}
		</div>
		<div className={s.hourGrid}><aside>{hours.map(t=><small key={t}>{clock(t)}</small>)}</aside>
			{days.map(day=><div key={dayKey(day)} className={s.hourColumn}>
				{hours.map((t,h)=><button key={t} className={s.slot} aria-label={`Add event: ${fullDate(day)}, ${clock(t)}`} onClick={()=>add(day,h)}/>)}
				{timedLayout(entries[dayKey(day)]??[]).map(({entry,start,end,lane,lanes})=><Chip key={entryKey(entry)} entry={entry} open={open}
					style={{position:'absolute',top:`${start/1440*100}%`,height:`${(end-start)/1440*100}%`,left:`${lane/lanes*100}%`,width:`calc(${100/lanes}% - 2px)`}}/>)}
			</div>)}
		</div>
	</div>
}

export default function CalendarPage() {
	const shell = useNavigationMode()
	const compact = shell !== 'desktop'
	const [mode,setMode] = useState('Month'), [selected,select] = useState(()=>new Date())
	const [dialog,setDialog] = useState(null)
	const days = visibleDays(selected,mode), first = days[0], last = days.at(-1)
	const events = useGetEventsQuery({startDate:dayKey(first),endDate:dayKey(last)})
	const tasks = useGetTasksQuery()
	const entries = {}
	function put(date,entry) { (entries[date] ??= []).push(entry) }
	for (const t of tasks.data??[]) if (t.dueAt) put(dayKey(t.dueAt),{...t,kind:'task',color:t.categoryColor||'#a394ff'})
	for (const e of events.currentData??[]) put(e.date,{...e,kind:'event',startTime:e.isAllDay?null:e.startTime})
	for (const list of Object.values(entries)) list.sort((a,b)=>(a.startTime??'').localeCompare(b.startTime??'') || a.title.localeCompare(b.title))
	const open = entry => setDialog({type:entry.kind,entry})
	const add = (date,hour) => { select(date); setDialog({type:'event',date:dayKey(date),hour}) }
	const close = () => setDialog(null)
	const period = mode==='Month' ? format(selected,{month:'long',year:'numeric'}) : new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).formatRange(first,last)
	const months = Array.from({length:12},(_,value)=>({value,label:format(new Date(selected.getFullYear(),value,1),{month:compact?'short':'long',year:'numeric'})}))
	const selectedItems = entries[dayKey(selected)] ?? []
	const otherDays = days.filter(d => d.getMonth() === selected.getMonth() && dayKey(d) !== dayKey(selected) && entries[dayKey(d)]?.length)
		.sort((a,b) => Math.abs(a-selected) - Math.abs(b-selected)).slice(0,3)
	const planLink = <Link className={s.planLink} to={`/planner?date=${dayKey(selected)}`}>Day plan →</Link>
	const month = <Month {...{days,selected,entries,open,compact}} select={compact?select:add} more={day=>setDialog({type:'day',day})}/>
	return <div className={`${s.page} ${compact?s.adaptive:''}`} data-mode={mode}>
		<header className={s.bar}><h1>Calendar</h1>{compact ?
			<div className={s.modeSelect}><Select label="Calendar view" options={modes.map(value=>({value,label:value}))} value={mode} onChange={setMode}/></div>
			: <div className={s.modes}>{modes.map(m=><button key={m} aria-pressed={m===mode} onClick={()=>setMode(m)}>{m}</button>)}</div>}
			<div className={s.nav}><button aria-label="Previous period" onClick={()=>select(navigate(selected,mode,-1))}>‹</button>{mode==='Month' ?
				<Select label="Choose month" value={selected.getMonth()} options={months} onChange={m=>select(navigate(selected,'Month',m-selected.getMonth()))}/> : <strong>{period}</strong>}
				<button aria-label="Next period" onClick={()=>select(navigate(selected,mode,1))}>›</button></div>
			<button className={s.today} onClick={()=>select(new Date())}>Today</button><button className={s.primary} onClick={()=>add(selected)}>＋ Add Event</button>
			{compact && mode!=='Month' && planLink}
		</header>
		{(events.isError || tasks.isError) && <p role="alert">Some calendar entries could not be loaded. <button onClick={()=>{if(events.isError) events.refetch(); if(tasks.isError) tasks.refetch()}}>Retry</button></p>}
		{mode==='Month' ? compact ? <div className={s.monthLayout}>
			{month}
			<section className={s.dayAgenda} aria-label="Selected day schedule">
				<header><h2>{fullDate(selected)}</h2>{planLink}</header>
				<div className={s.agenda}>{selectedItems.map(entry=><Chip key={entryKey(entry)} {...{entry,open}}/>)}</div>
				{!selectedItems.length && !events.isError && !tasks.isError && <p>{!events.currentData || !tasks.data ? 'Loading schedule…' : 'No tasks or events scheduled.'}</p>}
				{!selectedItems.length && otherDays.length > 0 && <div className={s.nearby}>
					<h3>Other days this month</h3>
					{otherDays.map(d => <button key={dayKey(d)} onClick={()=>select(d)}>
						<strong>{format(d,{weekday:'short',month:'short',day:'numeric'})}</strong>
						<span>{entries[dayKey(d)][0].title}</span>
					</button>)}
				</div>}
			</section>
		</div> : month : <Timeline {...{days,entries,open,add}}/>}
		{dialog?.type==='day' && <Modal title={fullDate(dialog.day)} onClose={close}><div className={s.agenda}>{(entries[dayKey(dialog.day)]??[]).map(e=><Chip key={entryKey(e)} entry={e} open={open}/>)}</div></Modal>}
		{dialog?.type==='event' && <EventDialog event={dialog.entry} date={dialog.date} hour={dialog.hour} onClose={close}/>}
		{dialog?.type==='task' && <TaskDialog task={tasks.data?.find(t=>t.id===dialog.entry.id)??dialog.entry} onClose={close}/>}
	</div>
}
