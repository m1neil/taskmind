import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useGetProfileQuery } from '@/entities/profile/api/profileApi'
import { useGetEventsQuery, useGetTasksQuery } from '@/entities/task'
import { dayKey, done, priorityOf, shiftDay } from '@/entities/task/model/dashboard'
import { buildDayPlan, planningDate } from '@/entities/planner/model/buildDayPlan'
import Button from '@/widgets/form/Button'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import TaskDialog from '@/widgets/Dashboard/TaskDialog'
import EventDialog from '@/pages/CalendarPage/EventDialog'
import s from './PlannerPage.module.scss'
import { AssistantDialog, EstimateDialog } from './PlannerDialogs'

const duration = n => n < 60 ? `${n} min` : `${Math.floor(n/60)} h${n%60 ? ` ${n%60} min` : ''}`
const time = n => `${Math.floor(n/60)%12||12}:${String(n%60).padStart(2,'0')} ${n<720?'AM':'PM'}`
const colors = {High:'#ff626e',Medium:'#ffa451',Low:'#37c5d9'}
const byId = items => new Map(items.map(item=>[item.id,item]))

function LoadingCards({summary = false}) {
	return <div className={s.skeleton} role="status" aria-label={summary?'Loading day summary':'Loading schedule'}>
		{Array.from({length:summary?2:3},(_,i)=><div key={i} aria-hidden="true"><i/><i/></div>)}
	</div>
}

function Schedule({ plan, tasks, events, open }) {
	const timeline = [...plan.blocks,...plan.freeWindows.map(w=>({...w,kind:'free'}))].sort((a,b)=>a.start-b.start)
	return <>
		{plan.allDay.length>0 && <section className={s.allDay}><h2>All day</h2>{plan.allDay.map(id=>
			<button key={id} onClick={()=>open('event',id)}>{events.get(id).title}</button>)}</section>}
		{!plan.blocks.length && <p className={s.notice}>{plan.metrics.capacity ? 'No tasks or timed events scheduled.' : 'No working time remains on this day.'}</p>}
		{timeline.map(b=>{
			const range = `${time(b.start)} – ${time(b.end)}`
			if (b.kind==='free') return <div className={`${s.rest} ${s.free}`} key={`free:${b.start}`}><i className="--icon-clock"/> Free window · {range} · {duration(b.end-b.start)}</div>
			if (b.kind==='break') return <div className={s.rest} key={`break:${b.start}`}><i className="--icon-clock"/> Break · {range} · {duration(b.end-b.start)}</div>
			const isTask = b.kind==='task', item = (isTask?tasks:events).get(b.id)
			const priority = isTask && priorityOf(item)
			const color = isTask ? colors[priority] : item.color
			return <button key={`${b.kind}:${b.id}`} className={s.card} style={{'--tone':color}} onClick={()=>open(b.kind,b.id)}>
				<span className={s.top}><time>{range}</time><i/><small>{isTask ? item.categoryName || 'Task' : 'Calendar event'}</small></span>
				<strong>{item.title}</strong>
				<span className={s.meta}><i className="--icon-clock"/> {duration(b.end-b.start)}{b.estimated?' (estimated)':''}
					<b>{isTask ? `${priority} priority` : b.conflict ? 'Overlapping event' : 'Fixed time'}</b></span>
			</button>
		})}
		{plan.unscheduled.length>0 && <section className={s.pending}><h2>Unscheduled · {plan.unscheduled.length}</h2>
			{plan.unscheduled.map(t=><div className={s.pendingRow} key={t.id}><button onClick={()=>open('task',t.id)}><strong>{tasks.get(t.id).title}</strong>
				<span>{t.estimated?'Estimated: ':'Needs '}{duration(t.minutes)}. {t.reason==='outside-hours'?'Working hours have ended.':t.reason==='day-full'?'No free time remains.':`Longest free window: ${duration(t.longest)}${t.longest>=t.minutes?' (break needed before the next task)':''}.`}</span>
			</button>{t.estimated ? <Button border text="Set estimate" onClick={()=>open('estimate',t.id)}/> :
				t.reason==='no-contiguous-slot' && <Button border text="Break down" onClick={()=>open('breakdown',t.id)}/>}</div>)}</section>}
	</>
}

function Summary({ plan, today, busy, replan, ask }) {
	const m = plan?.metrics
	const estimated = plan?.blocks.filter(b=>b.estimated).length
	return <aside className={s.summary}><h2>Day load: {m?`${m.load}%`:'—'}</h2>
		<div className={s.ring} style={{'--load':`${m?.load??0}%`}}><div><strong>{m?`${m.load}%`:'—'}</strong><small>{today?'of remaining capacity':'of capacity'}</small></div></div>
		<div className={s.stat}><i className="--icon-timer"/><div><strong>{m?duration(m.free):'—'}</strong><small>Free working time</small></div></div>
		<div className={s.stat}><i className="--icon-check-square"/><div><strong>{m?`${m.scheduled} ${m.scheduled===1?'task':'tasks'}`:'—'}</strong><small>Scheduled for this day</small></div></div>
		<section className={s.insights}><h2>Planning insights</h2>{plan && <>
			<p>{m.capacity ? `${duration(m.capacity)} of working time ${today?'remaining today':'on this day'}. Fixed events reserve their time first.` : 'The working window is closed. Choose another day to plan ahead.'}</p>
			{estimated>0 && <p>{estimated} scheduled {estimated===1?'task uses':'tasks use'} the default 30-minute estimate.</p>}
			{plan.blocks.some(b=>b.conflict) && <p>Some events overlap. Their shared time is counted only once.</p>}
			{plan.unscheduled.length>0 && <p>{plan.unscheduled.length} {plan.unscheduled.length===1?'task needs':'tasks need'} another window.</p>}
		</>}</section>
		<Button className={s.replan} icon="--icon-rotate-cw" text="Replan day" disabled={busy} onClick={replan}/>
		<Button border icon="--icon-sparkles" text="Ask assistant" disabled={!plan || busy} onClick={ask}/>
	</aside>
}

export default function PlannerPage() {
	const [now,setNow] = useState(()=>new Date())
	const [params,setParams] = useSearchParams()
	const raw = params.get('date')
	const parsed = new Date(`${raw}T12:00:00`)
	const date = raw && dayKey(parsed)===raw ? parsed : now
	const [dialog,setDialog] = useState(null), drafts = useRef(new Map())
	const key = dayKey(date)
	const past = key < dayKey(now)
	// One cached range supports day-to-day navigation without a network round trip.
	const weekStart = shiftDay(date,-((date.getDay()+6)%7))
	const profile = useGetProfileQuery(undefined,{skip:past}), tasks = useGetTasksQuery(), events = useGetEventsQuery({startDate:dayKey(weekStart),endDate:dayKey(shiftDay(weekStart,6))})
	const datedTasks = (tasks.data??[]).filter(t=>planningDate(t) && !done(t))
	const markedDates = new Set(datedTasks.map(planningDate))
	const dayTasks = datedTasks.filter(t=>planningDate(t)===key)
	const dayEvents = events.currentData?.filter(event=>event.date===key)
	const queries = past ? [tasks,events] : [profile,tasks,events]
	const error = queries.some(q=>q.isError)
	const busy = queries.some(q=>q.isFetching)
	const user = profile.data
	const validHours = user?.workingHoursStart && user?.workingHoursEnd && user.workingHoursEnd>user.workingHoursStart
	const loading = !error && (!dayEvents || !tasks.data || (!past && !user))
	const plan = !past && !error && validHours && tasks.data && dayEvents ? buildDayPlan({date:key,now,
		workingHoursStart:user.workingHoursStart, workingHoursEnd:user.workingHoursEnd,tasks:tasks.data, events:dayEvents}) : null
	const taskMap = byId(tasks.data??[]), eventMap = byId(dayEvents??[])
	const open = (kind,id)=>setDialog({kind,id,item:(kind==='event'?eventMap:taskMap).get(id),resume:drafts.current.get(id)})
	function select(d) { setParams(prev=>{prev.set('date',dayKey(d));return prev}); setNow(new Date()) }
	function replan() { setNow(new Date()); queries.forEach(q=>q.refetch()) }
	return <div className={s.page}><section className={s.main}>
		<header><h1>Planner</h1><p>{past?'Task deadlines and calendar events':'Your suggested schedule for the day'}</p></header>
		<nav className={s.nav} aria-label="Planning date"><button aria-label="Previous day" onClick={()=>select(shiftDay(date,-1))}>‹</button>
			<SchedulePicker label="Choose planning date" value={key} clearable={false} markedDates={markedDates}
				triggerText={date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}
				onChange={value=>select(new Date(`${value}T12:00:00`))}/>
			<button onClick={()=>select(new Date())}>Today</button><button aria-label="Next day" onClick={()=>select(shiftDay(date,1))}>›</button></nav>
		{error ? <p role="alert">Could not load your schedule. <button onClick={replan}>Retry</button></p> :
			loading ? <LoadingCards/> : past ? <><p className={s.notice}>No saved schedule for this date.</p>
				{dayTasks.map(t=><button key={t.id} className={s.card} style={{'--tone':colors[priorityOf(t)]}} onClick={()=>open('task',t.id)}>
						<span>{t.plannedStart ? `Planned · ${t.plannedStart.slice(0,5)}` : 'Task deadline'} · {priorityOf(t)} priority</span><strong>{t.title}</strong></button>)}
				{!dayTasks.length && !dayEvents.length && <p>No task deadlines or calendar events.</p>}
				{[...dayEvents].sort((a,b)=>(a.startTime??'').localeCompare(b.startTime??'')).map(e=><button className={s.card} style={{'--tone':e.color}} key={e.id} onClick={()=>open('event',e.id)}>
						<span>{e.isAllDay?'All day':`${e.startTime.slice(0,5)} – ${e.endTime.slice(0,5)}`}</span><strong>{e.title}</strong></button>)}</> :
			user && !validHours ? <p className={s.notice}>Set a working day with an end time after its start in your profile.</p> :
			plan && <Schedule {...{plan,open}} tasks={taskMap} events={eventMap}/>}
	</section>{!past && (loading ? <aside className={s.summary}><LoadingCards summary/></aside> : <Summary plan={plan} today={key===dayKey(now)} busy={busy} replan={replan} ask={()=>setDialog({kind:'assistant'})}/>)}
		{dialog?.kind==='assistant' && <AssistantDialog date={key} tasks={taskMap} onApplied={d=>{select(new Date(`${d}T12:00:00`));setDialog(null)}} onClose={()=>setDialog(null)}/>}
		{dialog?.kind==='estimate' && <EstimateDialog task={taskMap.get(dialog.id)??dialog.item} onClose={()=>setDialog(null)}/>}
		{(dialog?.kind==='task'||dialog?.kind==='breakdown') && <TaskDialog task={taskMap.get(dialog.id)??dialog.item} resume={dialog.kind==='breakdown'?{...dialog.resume,edit:true,ai:true}:dialog.resume} onClose={snapshot=>{
			if(snapshot) drafts.current.set(dialog.id,snapshot); else drafts.current.delete(dialog.id)
			setDialog(null)
		}}/>}
		{dialog?.kind==='event' && <EventDialog event={eventMap.get(dialog.id)??dialog.item} onClose={()=>setDialog(null)}/>}
	</div>
}
