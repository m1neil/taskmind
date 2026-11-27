import { useState } from 'react'
import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	closestCorners,
	useDraggable,
	useDroppable,
	useSensor,
	useSensors,
} from '@dnd-kit/core'
import Checkbox from '@/widgets/form/Checkbox'
import {
	done,
	formatDate,
	priorityOf,
	statusOf,
	statuses,
} from '@/entities/task/model/dashboard'
import s from './TaskBoard.module.scss'

const columns = [
	{ key: 'Todo', label: 'Backlog', color: '#8b95a8' },
	{ key: 'InProgress', label: 'In Progress', color: '#8b5cf6' },
	{ key: 'Review', label: 'Review', color: '#ffa149' },
	{ key: 'Done', label: 'Done', color: '#2dd4bf' },
]

function CardView({ task, handleProps, overlay, busy, onOpen, onToggle }) {
	const completed = done(task)
	const priority = priorityOf(task)
	const total = task.subtasks.length
	const finished = task.subtasks.filter(item => item.isCompleted).length
	return (
		<article className={s.card} data-done={completed || undefined}>
			<div className={s.cardTop}>
				{handleProps ? (
					<button
						type="button"
						className={s.grip}
						aria-label={`Move ${task.title}`}
						{...handleProps}
					>
						<i className="--icon-grip-vertical" />
					</button>
				) : (
					<span className={s.grip} aria-hidden="true">
						<i className="--icon-grip-vertical" />
					</span>
				)}
				{completed && (
					<Checkbox
						label=""
						notLineThrough
						controlledChecked
						disabled={busy || overlay}
						readOnly={overlay}
						aria-label={`Complete ${task.title}`}
						onChange={onToggle ? () => onToggle(task) : undefined}
					/>
				)}
				{onOpen ? (
					<button
						type="button"
						className={s.title}
						onClick={() => onOpen(task)}
					>
						{task.title}
					</button>
				) : (
					<span className={s.title}>{task.title}</span>
				)}
			</div>
			<div className={s.meta}>
				<span className={s.priority} data-priority={priority}>
					{priority}
				</span>
				{task.categoryName && (
					<span
						className={s.category}
						style={
							task.categoryColor ? { '--cat': task.categoryColor } : undefined
						}
					>
						{task.categoryName}
					</span>
				)}
				{task.dueAt && (
					<span
						className={s.due}
						data-overdue={task.isOverdue || undefined}
					>
						<i className="--icon-calendar" />
						{formatDate(task.dueAt)}
					</span>
				)}
			</div>
			{total > 0 && (
				<div className={s.progress}>
					<small>
						<span>Progress</span>
						<span>
							{finished} / {total} tasks
						</span>
					</small>
					<span className={s.bar}>
						<span style={{ width: `${task.progressPercent}%` }} />
					</span>
				</div>
			)}
		</article>
	)
}

function DraggableCard({ task, ...props }) {
	const { attributes, listeners, setNodeRef, isDragging } =
		useDraggable({ id: task.id, disabled: props.busy })
	return (
		<div
			ref={setNodeRef}
			className={s.dragWrap}
			data-task={task.id}
			data-dragging={isDragging || undefined}
		>
			<CardView
				task={task}
				handleProps={{ ...listeners, ...attributes }}
				{...props}
			/>
		</div>
	)
}

function Column({ column, tasks, busy, onOpen, onToggle, onAdd }) {
	const { setNodeRef, isOver } = useDroppable({ id: column.key })
	return (
		<section
			ref={setNodeRef}
			className={s.column}
			data-status={column.key}
			style={{ '--column': column.color }}
			data-over={isOver || undefined}
		>
			<header className={s.columnHead}>
				<i className={s.dot} />
				<b>{column.label}</b>
				<span className={s.columnCount}>{tasks.length}</span>
			</header>
			<div className={s.cards}>
				{tasks.map(task => (
					<DraggableCard
						key={task.id}
						task={task}
						busy={busy}
						onOpen={onOpen}
						onToggle={onToggle}
					/>
				))}
			</div>
			<button type="button" className={s.add} onClick={() => onAdd(column.key)}>
				<i className="--icon-plus" /> Add task
			</button>
		</section>
	)
}

export default function TaskBoard({
	tasks,
	busy,
	onOpen,
	onToggle,
	onStatusChange,
	onAdd,
}) {
	const [activeId, setActiveId] = useState(null)
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(KeyboardSensor),
	)
	const activeTask = tasks.find(task => task.id === activeId)
	const byStatus = Object.fromEntries(columns.map(column => [column.key, []]))
	for (const task of tasks) {
		const key = statusOf(task)
		;(byStatus[key] ?? byStatus.Todo).push(task)
	}

	function end({ active, over }) {
		setActiveId(null)
		if (!over) return
		const task = tasks.find(item => item.id === active.id)
		const next = String(over.id)
		if (task && statuses.includes(next) && statusOf(task) !== next) {
			onStatusChange(task, next)
		}
	}

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={closestCorners}
			onDragStart={e => setActiveId(e.active.id)}
			onDragCancel={() => setActiveId(null)}
			onDragEnd={end}
		>
			<div className={s.board}>
				{columns.map(column => (
					<Column
						key={column.key}
						column={column}
						tasks={byStatus[column.key]}
						busy={busy}
						onOpen={onOpen}
						onToggle={onToggle}
						onAdd={onAdd}
					/>
				))}
			</div>
			<DragOverlay dropAnimation={{ duration: 160, easing: 'ease' }}>
				{activeTask ? (
					<div className={s.overlay}>
						<CardView task={activeTask} overlay busy />
					</div>
				) : null}
			</DragOverlay>
		</DndContext>
	)
}
