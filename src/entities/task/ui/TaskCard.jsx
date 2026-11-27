import Checkbox from '@/widgets/form/Checkbox'
import { done, priorityOf, formatDate } from '../model/dashboard'
import s from './TaskCard.module.scss'

export default function TaskCard({ task, onOpen, onToggle, busy, strikeOnDone }) {
	const priority = priorityOf(task)
	const completed = done(task)
	return <div className={s.row} data-done={completed || undefined} data-strike={strikeOnDone && completed || undefined}>
		<Checkbox label="" notLineThrough controlledChecked={completed} disabled={busy}
			aria-label={`Complete ${task.title}`} onChange={() => onToggle(task)}/>
		<button className={s.title} onClick={() => onOpen(task)}><span>{task.title}</span>
			<small>{[formatDate(task.dueAt),task.categoryName].filter(Boolean).join(' · ')}</small></button>
		<span className={s.badge} data-priority={priority}>{priority}</span>
	</div>
}
