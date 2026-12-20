import { TaskCard } from '@/entities/task'
import { dayKey, done, high, monday, shiftDay } from '@/entities/task/model/dashboard'
import s from './dashboard.module.scss'

export default function MyTasks({tasks, filter, setFilter, search, onAdd, rowProps, taskState, onSearch}) {
	const now = new Date(), first = monday(now)
	const text = search.trim().toLowerCase()
	const list = tasks.filter(task => {
		const day = dayKey(task.dueAt)
		return [task.title,...task.tags.map(t => t.name)].some(t => t.toLowerCase().includes(text)) &&
			(filter==='All' || (filter==='Important' && high(task)) || (filter==='Today' && day===dayKey(now)) ||
			(filter==='Week' && day>=dayKey(first) && day<=dayKey(shiftDay(first,6))))
	})
	const rows = completed => list.filter(t => done(t)===completed).map(task => <TaskCard key={task.id} task={task} {...rowProps}/>)
	return <section id="my-tasks" className={`${s.panel} ${s.tasksPanel}`}>
		<div className={s.heading}><h2><i className="--icon-list-checks" /> My Tasks</h2><button className={s.primary} onClick={onAdd}>+ Add</button></div>
		{onSearch && <input className={s.searchTasks} type="search" aria-label="Search tasks and tags" placeholder="Search tasks and tags" value={search} onChange={e=>onSearch(e.target.value)}/>}
		<div className={s.filters}>{['All','Today','Week','Important'].map(f => <button key={f} aria-pressed={f===filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
		<div className={s.taskList}>{taskState || <>{!list.length && <p>No matching tasks.</p>}{rows(false)}{list.some(done)&&<><h3>Completed</h3>{rows(true)}</>}</>}</div>
	</section>
}
