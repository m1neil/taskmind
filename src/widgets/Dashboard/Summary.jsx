import { dayKey, done, high, formatDate } from '@/entities/task/model/dashboard'
import s from './dashboard.module.scss'

const minutes = time => time ? Number(time.slice(0,2))*60 + Number(time.slice(3,5)) : NaN

export default function Summary({ tasks, profile, summary, now, onPriority, onMessage, onOpen }) {
	const today = tasks?.filter(t => dayKey(t.dueAt) === dayKey(now))
	const scheduled = today?.filter(t => t.estimatedTimeMinutes != null)
	const load = scheduled?.reduce((total,t) => total+t.estimatedTimeMinutes,0)
	const capacity = minutes(profile?.workingHoursEnd)-minutes(profile?.workingHoursStart)
	const percent = scheduled?.length && capacity > 0 ? Math.round(load/capacity*100) : null
	const next = tasks?.filter(t => !done(t) && t.dueAt && new Date(t.dueAt)>=now)
		.sort((a,b) => new Date(a.dueAt)-new Date(b.dueAt))[0]
	const count = summary?.todayTasks?.length ?? today?.length
	const greeting = now.getHours()<12 ? 'Good morning' : now.getHours()<18 ? 'Good afternoon' : 'Good evening'
	return <>
		<div><h1>{greeting}{profile?.fullName && `, ${profile.fullName.trim().split(/\s+/)[0]}`}!</h1>
			<p>{count == null ? 'Your daily overview.' : `You have ${count} ${count===1?'task':'tasks'} scheduled for today.`}</p></div>
		<div className={s.stats}>
			<section className={s.load}><b className={s.ring} style={{'--load':`${Math.min(percent ?? 0,100)}%`}}><span>{percent == null?'—':`${percent}%`}</span></b>
				<div><h3>Day Load</h3><small>{percent == null?'No estimate':`${+(load/60).toFixed(1)} of ${+(capacity/60).toFixed(1)} hours`}</small></div></section>
			<section><small>Priority Tasks</small><strong>{tasks?.filter(t => high(t)&&!done(t)).length ?? '—'}</strong><button onClick={onPriority}>View →</button></section>
			<section><small>Next Deadline</small>{next ? <button className={s.deadline} onClick={() => onOpen(next)}>{formatDate(next.dueAt)}, {new Date(next.dueAt).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</button> : <h3>{tasks?'No upcoming deadline':'—'}</h3>}<small>{next?.title}</small></section>
			<section><h3><i className="--icon-sparkles" /> AI Assistant</h3><small>Ask about your tasks</small><button className={s.primary} onClick={onMessage}>Message →</button></section>
		</div>
	</>
}
