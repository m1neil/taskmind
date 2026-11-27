import { useState } from 'react'
import Checkbox from '@/widgets/form/Checkbox'
import { done, priorityOf } from '@/entities/task/model/dashboard'
import s from './TaskList.module.scss'

const dueLabel = value =>
	value
		? new Date(value).toLocaleDateString('en-US', {
				month: 'short',
				day: 'numeric',
				year: 'numeric',
			})
		: 'No due date'

function groupTasks(tasks) {
	const groups = new Map()
	for (const task of tasks) {
		const key = task.categoryId ?? 'none'
		let group = groups.get(key)
		if (!group) {
			group = {
				key,
				name: task.categoryName ?? 'No category',
				color: task.categoryColor,
				tasks: [],
			}
			groups.set(key, group)
		}
		group.tasks.push(task)
	}
	return [...groups.values()].sort((a, b) =>
		a.key === 'none' ? 1 : b.key === 'none' ? -1 : a.name.localeCompare(b.name),
	)
}

function Row({ task, onOpen, onToggle, busy }) {
	const completed = done(task)
	const priority = priorityOf(task)
	return (
		<div
			className={s.row}
			data-task={task.id}
			data-done={completed || undefined}
		>
			<span className={s.check}>
				<Checkbox
					label=""
					notLineThrough
					controlledChecked={completed}
					disabled={busy}
					aria-label={`Complete ${task.title}`}
					onChange={() => onToggle(task)}
				/>
			</span>
			<button
				type="button"
				className={s.title}
				onClick={() => onOpen(task)}
				title={task.title}
			>
				{task.title}
			</button>
			<span className={s.priority} data-priority={priority}>
				{priority}
			</span>
			<span
				className={`${s.category} ${s.hideSm}`}
				style={task.categoryColor ? { '--cat': task.categoryColor } : undefined}
			>
				{task.categoryName ?? 'No category'}
			</span>
			<span
				className={s.due}
				data-overdue={task.isOverdue || undefined}
				data-empty={!task.dueAt || undefined}
			>
				{dueLabel(task.dueAt)}
			</span>
		</div>
	)
}

export default function TaskList({ tasks, onOpen, onToggle, busy, onAdd }) {
	const [collapsed, setCollapsed] = useState(() => new Set())
	const groups = groupTasks(tasks)

	function toggle(key) {
		setCollapsed(previous => {
			const next = new Set(previous)
			if (next.has(key)) next.delete(key)
			else next.add(key)
			return next
		})
	}

	if (!tasks.length) {
		return (
			<div className={s.empty}>
				<p>No tasks match your filters.</p>
				<button type="button" onClick={onAdd}>
					<i className="--icon-plus" /> Add a task
				</button>
			</div>
		)
	}

	return (
		<div className={s.list}>
			<div className={s.head} aria-hidden="true">
				<span />
				<span>Task name</span>
				<span>Priority</span>
				<span className={s.hideSm}>Category</span>
				<span>Due date</span>
			</div>
			{groups.map(group => {
				const isCollapsed = collapsed.has(group.key)
				return (
					<section key={group.key} className={s.group}>
						<button
							type="button"
							className={s.groupHead}
							aria-expanded={!isCollapsed}
							onClick={() => toggle(group.key)}
						>
							<i className={s.chevron} data-open={!isCollapsed || undefined} />
							<i
								className={s.dot}
								style={{ background: group.color || 'var(--accent-color)' }}
							/>
							<b>{group.name}</b>
							<span className={s.groupCount}>
								{group.tasks.length}{' '}
								{group.tasks.length === 1 ? 'task' : 'tasks'}
							</span>
						</button>
						{!isCollapsed && (
							<div className={s.rows}>
								{group.tasks.map(task => (
									<Row
										key={task.id}
										task={task}
										onOpen={onOpen}
										onToggle={onToggle}
										busy={busy}
									/>
								))}
							</div>
						)}
					</section>
				)
			})}
		</div>
	)
}
