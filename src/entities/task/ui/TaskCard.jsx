import { done, enumIndex, priorities, formatDate } from '../model/dashboard'
import s from './TaskCard.module.scss'

export default function TaskCard({ task, onOpen, onToggle, busy }) {
	const priority = priorities[enumIndex(task.priority, priorities)]
	return <div className={s.row}>
		<input type="checkbox" checked={done(task)} disabled={busy} aria-label={`Complete ${task.title}`} onChange={() => onToggle(task)}/>
		<button className={s.title} onClick={() => onOpen(task)}><span>{task.title}</span>
			<small>{[formatDate(task.dueAt),task.categoryName].filter(Boolean).join(' · ')}</small></button>
		<span className={s.badge} data-priority={priority}>{priority}</span>
	</div>
}
