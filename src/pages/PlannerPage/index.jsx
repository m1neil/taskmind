import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useGetProfileQuery } from '@/entities/profile/api/profileApi'
import { useGetEventsQuery, useGetTasksQuery } from '@/entities/task'
import { dayKey, done, priorityOf, shiftDay } from '@/entities/task/model/dashboard'
import { buildDayPlan, planningDate } from '@/entities/planner/model/buildDayPlan'
import Button from '@/widgets/form/Button'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import useNavigationMode from '@/shared/lib/useNavigationMode'
import TaskDialog from '@/widgets/Dashboard/TaskDialog'
import EventDialog from '@/pages/CalendarPage/EventDialog'
import s from './PlannerPage.module.scss'
import { AssistantDialog, EstimateDialog } from './PlannerDialogs'
import { Modal } from '@/pages/CalendarPage/EventDialog'
import ChangeCard from './ChangeCard'
import TimelineMove from './TimelineMove'
import { comparePlans } from './schedulePreview'
import chat from './Rescheduling.module.scss'

const duration = n => n < 60 ? `${n} min` : `${Math.floor(n/60)} h${n%60 ? ` ${n%60} min` : ''}`
const time = n => `${Math.floor(n/60)%12||12}:${String(n%60).padStart(2,'0')} ${n<720?'AM':'PM'}`
const colors = {High:'#ff626e',Medium:'#ffa451',Low:'#37c5d9'}
const byId = items => new Map(items.map(item=>[item.id,item]))

function Priority({value}) {
	return <b className={s.priority}><i className="--icon-flag" aria-hidden="true"/>{value} Priority</b>
}

function Interval({block,range}) {
	const pause=block.kind==='break'
	return <div className={s.rest}>
		{pause ? <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 9h13v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM16 10h2a3 3 0 0 1 0 6h-2M6 3v3m4-3v3m4-3v3"/></svg>
			: <i className="--icon-clock" aria-hidden="true"/>}
		<span>{pause?'Break':'Free time'}</span><span>{range}</span><span>{duration(block.end-block.start)}</span>
	</div>
}

function LoadingCards({summary = false}) {
	return <div className={s.skeleton} role="status" aria-label={summary?'Loading day summary':'Loading schedule'}>
		{Array.from({length:summary?2:3},(_,i)=><div key={i} aria-hidden="true"><i/><i/></div>)}
	</div>
}

function Schedule({ plan, tasks, events, open, canMove }) {
	const timeline = [...plan.blocks,...plan.freeWindows.map(w=>({...w,kind:'free'}))].sort((a,b)=>a.start-b.start)
	return <>
		{plan.allDay.length>0 && <section className={s.allDay}><h2>All day</h2>{plan.allDay.map(id=>
			<button key={id} onClick={()=>open('event',id)}>{events.get(id).title}</button>)}</section>}
		{!plan.blocks.length && <p className={s.notice}>{plan.metrics.capacity ? 'No tasks or timed events scheduled.' : 'No working time remains on this day.'}</p>}
		{timeline.map(b=>{
			const range = `${time(b.start)} – ${time(b.end)}`
			if (b.kind==='free'||b.kind==='break') return <Interval key={`${b.kind}:${b.start}`} block={b} range={range}/>
			const isTask = b.kind==='task', item = (isTask?tasks:events).get(b.id)
			const priority = isTask && priorityOf(item)
			const color = isTask ? colors[priority] : item.color
			return <div key={`${b.kind}:${b.id}`} className={s.timelineCard}>
				<button className={s.card} style={{'--tone':color}} onClick={()=>open(b.kind,b.id)}>
				<span className={s.top}><time>{range}</time><i/><small>{isTask ? item.categoryName || 'Task' : 'Calendar event'}</small></span>
				<strong>{item.title}</strong>
				<span className={s.meta}><i className="--icon-clock"/> {duration(b.end-b.start)}{b.estimated?' (estimated)':''}
					{isTask ? <Priority value={priority}/> : <b>{b.conflict ? 'Overlapping event' : 'Fixed time'}</b>}</span>
				</button>
				{isTask&&canMove&&<button className={s.moveButton} aria-label={`Move ${item.title}`} onClick={()=>open('move',b.id)}>Move</button>}
			</div>
		})}
		{plan.unscheduled.length>0 && <section className={s.pending}><h2>Unscheduled · {plan.unscheduled.length}</h2>
			{plan.unscheduled.map(t=><div className={s.pendingRow} key={t.id}><button onClick={()=>open('task',t.id)}><strong>{tasks.get(t.id).title}</strong>
				<span>{t.estimated?'Estimated: ':'Needs '}{duration(t.minutes)}. {t.reason==='outside-hours'?'Working hours have ended.':t.reason==='day-full'?'No free time remains.':`Longest free window: ${duration(t.longest)}${t.longest>=t.minutes?' (break needed before the next task)':''}.`}</span>
			</button>{canMove&&<Button border text="Move" onClick={()=>open('move',t.id)}/>}
				{t.estimated ? <Button border text="Set estimate" onClick={()=>open('estimate',t.id)}/> :
				t.reason==='no-contiguous-slot' && <Button border text="Break down" onClick={()=>open('breakdown',t.id)}/>}</div>)}</section>}
	</>
}

function Summary({ plan, today, past, busy, replan, ask, compact }) {
	const m = plan?.metrics
	const estimated = plan?.blocks.filter(b=>b.estimated).length
	const notes = plan && <>
		{past && <p>This day has passed, so the schedule is read-only.</p>}
		<p>{m.capacity ? `${duration(m.capacity)} of working time ${today?'remaining today':'on this day'}. Fixed events reserve their time first.` : 'The working window is closed. Choose another day to plan ahead.'}</p>
		{estimated>0 && <p>{estimated} scheduled {estimated===1?'task uses':'tasks use'} the default 30-minute estimate.</p>}
		{plan.blocks.some(b=>b.conflict) && <p>Some events overlap. Their shared time is counted only once.</p>}
		{plan.unscheduled.length>0 && <p>{plan.unscheduled.length} {plan.unscheduled.length===1?'task needs':'tasks need'} another window.</p>}
	</>
	return <aside className={`${s.summary} ${compact?s.compactSummary:''}`}><h2>Day load: {m?`${m.load}%`:'—'}</h2>
		<div className={s.ring} style={{'--load':`${m?.load??0}%`}}><div><strong>{m?`${m.load}%`:'—'}</strong><small>{today?'of remaining capacity':'of capacity'}</small></div></div>
		<div className={s.stats}>
			<div className={s.stat}><i className="--icon-timer"/><div><strong>{m?duration(m.free):'—'}</strong><small>Free working time</small></div></div>
			<div className={s.stat}><i className="--icon-check-square"/><div><strong>{m?`${m.scheduled} ${m.scheduled===1?'task':'tasks'}`:'—'}</strong><small>Scheduled for this day</small></div></div>
		</div>
		{compact ? <>
			<Button className={s.replan} fullWidth icon="--icon-rotate-cw" text="Replan day" disabled={!plan||busy||past} onClick={replan}/>
			<Button className={s.ask} fullWidth border icon="--icon-sparkles" text="Ask assistant" disabled={!plan || busy || past} onClick={ask}/>
			<details className={s.insights}><summary>Planning insights</summary>{notes}</details>
		</> : <>
			<section className={s.insights}><h2>Planning insights</h2>{notes}</section>
			<Button className={s.replan} icon="--icon-rotate-cw" text="Replan day" disabled={!plan||busy||past} onClick={replan}/>
			<Button border icon="--icon-sparkles" text="Ask assistant" disabled={!plan || busy || past} onClick={ask}/>
		</>}
	</aside>
}

export default function PlannerPage() {
	const [now,setNow] = useState(()=>new Date())
	const [params,setParams] = useSearchParams()
	const raw = params.get('date')
	const parsed = new Date(`${raw}T12:00:00`)
	const date = raw && dayKey(parsed)===raw ? parsed : now
	const [dialog,setDialog] = useState(null), drafts = useRef(new Map())
	const [notice,setNotice] = useState('')
	useEffect(()=>{
		if(!notice)return
		const timer=setTimeout(()=>setNotice(''),6000)
		return ()=>clearTimeout(timer)
	},[notice])
	const key = dayKey(date)
	const past = key < dayKey(now)
	const compact = useNavigationMode() === 'bottom'
	// One cached range supports day-to-day navigation without a network round trip.
	const weekStart = shiftDay(date,-((date.getDay()+6)%7))
	const profile = useGetProfileQuery(), tasks = useGetTasksQuery(), events = useGetEventsQuery({startDate:dayKey(weekStart),endDate:dayKey(shiftDay(weekStart,6))})
	const datedTasks = (tasks.data??[]).filter(t=>planningDate(t) && !done(t))
	const markedDates = new Set(datedTasks.map(planningDate))
	const dayEvents = events.currentData?.filter(event=>event.date===key)
	const queries = [profile,tasks,events]
	const error = queries.some(q=>q.isError)
	const busy = queries.some(q=>q.isFetching)
	const user = profile.data
	const validHours = user?.workingHoursStart && user?.workingHoursEnd && user.workingHoursEnd>user.workingHoursStart
	const loading = !error && (!dayEvents || !tasks.data || !user)
	const inputs = !error && validHours && tasks.data && dayEvents ? {date:key,now,
		workingHoursStart:user.workingHoursStart, workingHoursEnd:user.workingHoursEnd,tasks:tasks.data, events:dayEvents} : null
	const storageKey=`taskmind.dayPlan.${user?.id??user?.userId??user?.email}.${key}`
	const version=inputs && JSON.stringify([user.workingHoursStart,user.workingHoursEnd,datedTasks.map(t=>[t.id,t.status,t.priority,t.plannedDate,t.plannedStart,t.dueAt,t.estimatedTimeMinutes]),dayEvents.map(e=>[e.id,e.isAllDay,e.startTime,e.endTime])])
	const [accepted,setAccepted]=useState(null)
	let saved=accepted?.key===storageKey?accepted:null
	if(!saved && inputs){try {saved=JSON.parse(sessionStorage.getItem(storageKey))}catch{/* Storage unavailable */}}
	const plan = inputs && (saved?.version===version?saved.plan:buildDayPlan(inputs))
	const taskMap = byId(tasks.data??[]), eventMap = byId(dayEvents??[])
	const open = (kind,id)=>setDialog({kind,id,item:(kind==='event'?eventMap:taskMap).get(id),resume:drafts.current.get(id)})
	function select(d) { setParams(prev=>{prev.set('date',dayKey(d));return prev}); setNow(new Date());setNotice('');setDialog(null) }
	function saveDay(next){
		const record={key:storageKey,version,plan:next}
		setAccepted(record)
		try{sessionStorage.setItem(storageKey,JSON.stringify(record))}catch{/* Keep the current view in memory. */}
	}
	function accept(next,count){
		saveDay(next)
		setDialog(null);setNotice(`Applied ${count} schedule ${count===1?'change':'changes'}.`)
		// Pull the saved server state so later navigation cannot show stale cards.
		queries.forEach(q=>q.refetch())
	}
	function replan() {
		const next=buildDayPlan({...inputs,now:new Date()})
		const preview=comparePlans(plan,next,taskMap,eventMap)
		if(!preview.rows.length && preview.before===preview.after){saveDay(next);setNotice('Your schedule is already up to date.');return}
		setDialog({kind:'replan',preview,next,version})
	}
	function project({slot,meeting,shifted=[]}){
		const clock=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`
		const moves=new Map([slot,...(shifted??[])].filter(Boolean).map(move=>[move.taskId,move]))
		return buildDayPlan({...inputs,tasks:inputs.tasks.map(t=>{
			const move=moves.get(t.id)
			return move?{...t,plannedDate:move.date,plannedStart:clock(move.start),estimatedTimeMinutes:move.end-move.start}:t
		}),
			events:meeting?[...inputs.events.filter(e=>e.id!==meeting.source?.id),{...meeting,id:meeting.source?.id??'preview-meeting',startTime:clock(meeting.start),endTime:clock(meeting.end)}]:inputs.events})
	}
	const summary = loading
		? <aside className={`${s.summary} ${compact?s.compactSummary:''}`}><LoadingCards summary/></aside>
		: <Summary plan={plan} today={key===dayKey(now)} past={past} busy={busy} replan={replan} ask={()=>setDialog({kind:'assistant'})} compact={compact}/>
	const dateLabel = date.toLocaleDateString('en-US', compact
		? {weekday:'short',month:'short',day:'numeric',year:'numeric'}
		: {weekday:'long',month:'long',day:'numeric',year:'numeric'})
	return <div className={`${s.page} ${compact?s.compact:''}`}><section className={s.main}>
		<header><div className={s.heading}><h1>Planner</h1>{compact && <button className={s.todayBtn} onClick={()=>select(new Date())}>Today</button>}</div>
			<p>{past?'Read-only schedule for this date':'Your suggested schedule for the day'}</p></header>
		<nav className={s.nav} aria-label="Planning date"><button aria-label="Previous day" onClick={()=>select(shiftDay(date,-1))}>‹</button>
			<SchedulePicker label="Choose planning date" value={key} clearable={false} markedDates={markedDates}
				triggerText={dateLabel}
				onChange={value=>select(new Date(`${value}T12:00:00`))}/>
			{!compact && <button onClick={()=>select(new Date())}>Today</button>}
			<button aria-label="Next day" onClick={()=>select(shiftDay(date,1))}>›</button></nav>
		{notice&&<p className={s.notice} role="status">{notice}</p>}
		{compact && summary}
		{error ? <p role="alert">Could not load your schedule. <button onClick={()=>queries.forEach(q=>q.refetch())}>Retry</button></p> :
			loading ? <LoadingCards/> :
			user && !validHours ? <p className={s.notice}>Set a working day with an end time after its start in your profile.</p> :
			plan && (dialog?.kind==='move' && taskMap.has(dialog.id) && !past ?
				<TimelineMove key={`${key}:${dialog.id}`} task={taskMap.get(dialog.id)} {...{plan,inputs}} tasks={taskMap} events={eventMap}
					onCancel={()=>setDialog(null)} onRefresh={()=>queries.forEach(q=>q.refetch())}
					onApplied={message=>{setDialog(null);setNow(new Date());setNotice(message)}}/> :
				<Schedule {...{plan,open}} tasks={taskMap} events={eventMap} canMove={!past&&!busy}/>)}
	</section>{!compact && summary}
		{dialog?.kind==='replan' && <Modal title="Rescheduling" onClose={()=>setDialog(null)}>
			<div className={chat.previewScroll}><ChangeCard preview={dialog.preview} status={dialog.version!==version?'Schedule changed. Close and replan again.':null}
				onApply={()=>accept(dialog.next,dialog.preview.rows.length)} onDiscard={()=>setDialog(null)}/></div></Modal>}
		{dialog?.kind==='assistant' && plan && <AssistantDialog key={key} date={key} tasks={taskMap} events={eventMap} plan={plan} project={project} accept={accept}
			onApplied={(d,count)=>{select(new Date(`${d}T12:00:00`));setNotice(`Applied ${count} schedule ${count===1?'change':'changes'}.`)}} onClose={()=>setDialog(null)}/>}
		{dialog?.kind==='estimate' && <EstimateDialog task={taskMap.get(dialog.id)??dialog.item} onClose={()=>setDialog(null)}/>}
		{(dialog?.kind==='task'||dialog?.kind==='breakdown') && <TaskDialog task={taskMap.get(dialog.id)??dialog.item} resume={dialog.kind==='breakdown'?{...dialog.resume,edit:true,ai:true}:dialog.resume} onClose={snapshot=>{
			if(snapshot) drafts.current.set(dialog.id,snapshot); else drafts.current.delete(dialog.id)
			setDialog(null)
		}}/>}
		{dialog?.kind==='event' && <EventDialog event={eventMap.get(dialog.id)??dialog.item} onClose={()=>setDialog(null)}/>}
	</div>
}
