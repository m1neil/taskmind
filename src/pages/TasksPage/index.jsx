import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useSearchParams } from 'react-router'
import {
	taskApi,
	useGetCategoriesQuery,
	useGetTasksQuery,
	useUpdateTaskMutation,
} from '@/entities/task'
import {
	done,
	dayKey,
	enumIndex,
	statuses,
	taskBody,
} from '@/entities/task/model/dashboard'
import Button from '@/widgets/form/Button'
import TaskDialog from '@/widgets/Dashboard/TaskDialog'
import TaskList from '@/widgets/Tasks/TaskList'
import TaskBoard from '@/widgets/Tasks/TaskBoard'
import Toolbar from '@/widgets/Tasks/Toolbar'
import useStoredState from '@/shared/lib/useStoredState'
import s from './TasksPage.module.scss'

const TasksPage = () => {
	const dispatch = useDispatch()
	const [update, mutation] = useUpdateTaskMutation()
	const [preferences, setPreferences] = useStoredState('taskmind.tasks.view', {
		view: 'list',
	})
	const view = preferences.view === 'board' ? 'board' : 'list'
	const [search, setSearch] = useState('')
	const [queryText, setQueryText] = useState('')
	useEffect(() => {
		const timer = setTimeout(() => setQueryText(search.trim()), 300)
		return () => clearTimeout(timer)
	}, [search])
	const [status, setStatus] = useState('All')
	const [sort, setSort] = useState('dueAt')
	const [filter, setFilter] = useState({
		priority: '',
		categoryId: '',
	})
	const [paramsInUrl, setParamsInUrl] = useSearchParams()
	const when = paramsInUrl.get('when') || 'all'
	const todayOnly = when === 'today'
	const changeWhen = value =>
		setParamsInUrl(prev => {
			const next = new URLSearchParams(prev)
			if (value === 'all') next.delete('when')
			else next.set('when', value)
			return next
		})
	const [dialog, setDialog] = useState(null)
	const drafts = useRef(new Map())
	const params = {
		search: queryText || undefined,
		status: status === 'All' ? undefined : status,
		priority: filter.priority || undefined,
		categoryId: filter.categoryId || undefined,
		isOverdue: when === 'overdue' || undefined,
		sortBy: sort,
	}
	const tasksQuery = useGetTasksQuery(params)
	const allTasks = tasksQuery.currentData ?? []
	const tasks = todayOnly
		? allTasks.filter(task => dayKey(task.dueAt) === dayKey(new Date()))
		: allTasks
	const { data: categories = [] } = useGetCategoriesQuery()

	const open = (key, params) =>
		setDialog({ ...params, key, resume: drafts.current.get(key) })
	const addTask = (initialStatus = 'Todo') =>
		open(`new:${initialStatus}`, { initialStatus })
	const openTask = task => open(task.id, { task })

	function switchView(next) {
		setPreferences({ view: next })
		if (next === 'board') setStatus('All')
	}

	function changeStatus(task, next) {
		const value = typeof next === 'number' ? next : enumIndex(next, statuses)
		// Only patch the cache entry that supplied the visible cards.
		if (!tasksQuery.currentData) return
		const patch = dispatch(
			taskApi.util.updateQueryData('getTasks', params, draft => {
				const item = draft?.find(item => item.id === task.id)
				if (item) item.status = value
			}),
		)
		update({ id: task.id, body: { ...taskBody(task), status: value } })
			.unwrap()
			.catch(() => patch.undo())
	}
	const toggleTask = task => changeStatus(task, done(task) ? 0 : 2)
	const moveTask = changeStatus

	return (
		<div
			className={s.page}
			data-view={view}
		>
			<header className={s.head}>
				<h1>Tasks</h1>
				<div
					className={s.switch}
					role="group"
					aria-label="Task view"
				>
					<button
						type="button"
						aria-pressed={view === 'list'}
						onClick={() => switchView('list')}
					>
						<i className="--icon-list" /> List
					</button>
					<button
						type="button"
						aria-pressed={view === 'board'}
						onClick={() => switchView('board')}
					>
						<i className="--icon-layout-grid" /> Board
					</button>
				</div>
				<div className={s.actions}>
					<Button
						icon="--icon-plus"
						text="Add Task"
						onClick={() => addTask()}
					/>
					<button
						type="button"
						className={s.bell}
						disabled
						aria-label="Notifications unavailable"
						title="Notifications unavailable"
					>
						<i className="--icon-bell" />
					</button>
				</div>
			</header>

			<Toolbar
				when={when}
				changeWhen={changeWhen}
				view={view}
				search={search}
				setSearch={setSearch}
				filter={filter}
				setFilter={setFilter}
				sort={sort}
				setSort={setSort}
				status={status}
				setStatus={setStatus}
				categories={categories}
			/>

			{mutation.isError && (
				<p
					className={s.error}
					role="alert"
				>
					Could not update the task. Please retry.
				</p>
			)}

			{tasksQuery.isError ? (
				<section className={s.state}>
					<p>Tasks unavailable.</p>
					<Button
						text="Retry"
						onClick={tasksQuery.refetch}
					/>
				</section>
			) : tasksQuery.isFetching && !tasksQuery.currentData ? (
				<section className={s.state}>
					<p>Loading tasks…</p>
				</section>
			) : view === 'list' ? (
				<TaskList
					tasks={tasks}
					onOpen={openTask}
					onToggle={toggleTask}
					onAdd={() => addTask()}
					busy={mutation.isLoading || !tasksQuery.currentData}
				/>
			) : (
				<TaskBoard
					tasks={tasks}
					onOpen={openTask}
					onToggle={toggleTask}
					onStatusChange={moveTask}
					onAdd={addTask}
					busy={mutation.isLoading || !tasksQuery.currentData}
				/>
			)}

			{dialog && (
				<TaskDialog
					task={tasks.find(task => task.id === dialog.task?.id) ?? dialog.task}
					resume={dialog.resume}
					initialStatus={dialog.initialStatus}
					initialDate={todayOnly ? dayKey(new Date()) : ''}
					onClose={snapshot => {
						if (snapshot) drafts.current.set(dialog.key, snapshot)
						else drafts.current.delete(dialog.key)
						setDialog(null)
					}}
				/>
			)}
		</div>
	)
}

export default TasksPage
