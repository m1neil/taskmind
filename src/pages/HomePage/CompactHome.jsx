import { useState } from 'react'
import { Link } from 'react-router'
import { TaskCard } from '@/entities/task'
import { dayKey, done, statusOf } from '@/entities/task/model/dashboard'
import AccountMenu from '@/features/accountMenu'
import Calendar from '@/widgets/Dashboard/Calendar'
import MyTasks from '@/widgets/Dashboard/MyTasks'
import s from './HomePage.module.scss'

export default function CompactHome({profile, tasks, taskState, onAdd, onAddToday, rowProps}) {
	const [filter, setFilter] = useState('All')
	const [search, setSearch] = useState('')
	const now = new Date()
	const day = dayKey(now)
	const list = tasks ?? []
	const today = list.filter(t => dayKey(t.dueAt) === day)
		.sort((a, b) => Number(done(a)) - Number(done(b)) || new Date(a.dueAt) - new Date(b.dueAt))
	const visible = today.slice(0, 3)
	const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
	const name = profile?.fullName?.trim().split(/\s+/)[0]
	const stats = [
		["Today's tasks", today.length],
		['In progress', list.filter(t => statusOf(t) === 'InProgress').length],
		['Overdue', list.filter(t => t.dueAt && dayKey(t.dueAt) < day && !done(t)).length],
	]
	return <div className={s.compact}>
		<header className={s.top}>
			<div><h1>{greeting}{name && `, ${name}`}!</h1><p>{now.toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'})}</p></div>
			<AccountMenu triggerClass={s.account}>{name?.[0] ?? 'U'}</AccountMenu>
		</header>
		<section className={s.today}>
			<div className={s.sectionHead}><h2>Today's tasks</h2><Link to="/tasks?when=today">All tasks</Link></div>
			{taskState || (visible.length ? visible.map(task => <TaskCard key={task.id} task={task} strikeOnDone {...rowProps}/>) :
				<p>No tasks scheduled for today.</p>)}
			<button className={s.add} onClick={onAddToday}>+ Add task for today</button>
		</section>
		<section className={s.daily}>
			<div className={s.sectionHead}><h2>Daily overview</h2><Link to="/analytics">All analytics</Link></div>
			<dl>{stats.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{tasks ? value : '—'}</dd></div>)}</dl>
		</section>
		<MyTasks tasks={list} {...{filter, setFilter, search, onAdd, rowProps, taskState}} onSearch={setSearch}/>
		<Calendar tasks={list} {...{rowProps, taskState}}/>
	</div>
}
