import { useState } from 'react'
import { TaskCard, useGetEventsQuery } from '@/entities/task'
import { dayKey, monday, shiftDay } from '@/entities/task/model/dashboard'
import s from './dashboard.module.scss'

export default function Calendar({ tasks, rowProps, taskState }) {
	const [selected, setSelected] = useState(() => new Date())
	const first = monday(selected)
	const { currentData, isError, refetch } = useGetEventsQuery({
		startDate: dayKey(first),
		endDate: dayKey(shiftDay(first, 6)),
	})
	const key = dayKey(selected)
	const events = currentData?.filter(event => event.date === key)
	const list = tasks.filter(t => dayKey(t.dueAt) === key)
	const today = key === dayKey(new Date())
	return (
		<section className={s.panel}>
			<div className={s.heading}>
				<h2>
					<i className="--icon-calendar" /> Calendar
				</h2>
				<div>
					<button
						aria-label="Previous week"
						onClick={() => setSelected(shiftDay(selected, -7))}
					>
						‹
					</button>{' '}
					{selected.toLocaleDateString('en-US', {
						month: 'short',
						year: 'numeric',
					})}{' '}
					<button
						aria-label="Next week"
						onClick={() => setSelected(shiftDay(selected, 7))}
					>
						›
					</button>
				</div>
			</div>
			<div className={s.week}>
				{Array.from({ length: 7 }, (_, i) => shiftDay(first, i)).map(d => (
					<button
						key={dayKey(d)}
						aria-pressed={key === dayKey(d)}
						onClick={() => setSelected(d)}
					>
						<small>{d.toLocaleDateString('en-US', { weekday: 'short' })}</small>
						{d.getDate()}
					</button>
				))}
			</div>
			<h3>{today ? "Today's Schedule" : 'Day Schedule'}</h3>
			{isError ? (
				<button onClick={refetch}>Schedule unavailable · Retry</button>
			) : !events ? (
				<p>Loading schedule…</p>
			) : !events.length ? (
				<p>No events scheduled.</p>
			) : (
				events.map(e => (
					<div
						key={e.id}
						className={s.event}
						style={{ borderLeftColor: e.color }}
					>
						<b>{e.isAllDay ? 'All day' : e.startTime?.slice(0, 5)}</b> {e.title}
					</div>
				))
			)}
			<h3>{today ? 'Tasks today' : 'Tasks on this day'}</h3>
			<div className={s.taskList}>
				{taskState ||
					(list.length ? (
						list.map(task => (
							<TaskCard
								key={task.id}
								task={task}
								{...rowProps}
							/>
						))
					) : (
						<p>No tasks due.</p>
					))}
			</div>
		</section>
	)
}
