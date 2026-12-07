import { useEffect, useRef, useState } from 'react'
import useNavigationMode from '@/shared/lib/useNavigationMode'
import Select from '@/widgets/form/Select'
import { priorities } from '@/entities/task/model/dashboard'
import s from './Toolbar.module.scss'

const statusPills = [
	{ label: 'All', value: 'All' },
	{ label: 'To Do', value: 'Todo' },
	{ label: 'In Progress', value: 'InProgress' },
	{ label: 'Review', value: 'Review' },
	{ label: 'Done', value: 'Done' },
]

const sortOptions = [
	{ value: 'dueAt', label: 'Due Date' },
	{ value: 'priority', label: 'Priority' },
	{ value: 'title', label: 'Title' },
	{ value: 'createdAt', label: 'Created' },
]

export default function Toolbar({
	view,
	search,
	setSearch,
	filter,
	setFilter,
	sort,
	setSort,
	status,
	setStatus,
	categories,
	when,
	changeWhen,
}) {
	const compact = useNavigationMode() !== 'desktop'
	const [open, setOpen] = useState(false)
	const root = useRef(null)
	const input = useRef(null)
	const sheet = useRef(null)
	const Panel = compact ? 'dialog' : 'section'
	useEffect(() => {
		if (open && compact) sheet.current.showModal()
	}, [open, compact])
	const activeFilters =
		Number(Boolean(filter.priority)) +
		Number(Boolean(filter.categoryId)) +
		Number(compact && view === 'list' && status !== 'All')
	const update = patch => setFilter(prev => ({ ...prev, ...patch }))
	const sortControl = <Select label="Sort tasks" prefix="Sort: "
		icon={<i className="--icon-arrow-up-down" />} value={sort}
		options={sortOptions} onChange={setSort}/>

	useEffect(() => {
		const shortcut = e => {
			if (
				(e.ctrlKey || e.metaKey) &&
				e.key.toLowerCase() === 'k' &&
				!document.querySelector('dialog[open]')
			) {
				e.preventDefault()
				input.current?.focus()
			}
		}
		window.addEventListener('keydown', shortcut)
		return () => window.removeEventListener('keydown', shortcut)
	}, [])

	useEffect(() => {
		if (!open || compact) return
		const outside = e => {
			if (!root.current?.contains(e.target)) setOpen(false)
		}
		const escape = e => {
			if (e.key === 'Escape') setOpen(false)
		}
		window.addEventListener('pointerdown', outside)
		window.addEventListener('keydown', escape)
		return () => {
			window.removeEventListener('pointerdown', outside)
			window.removeEventListener('keydown', escape)
		}
	}, [open, compact])

	return (
		<div className={s.toolbar}>
			<label className={s.search}>
				<i className="--icon-search" />
				<input
					ref={input}
					type="search"
					value={search}
					onChange={e => setSearch(e.target.value)}
					aria-label="Search tasks"
					placeholder="Search tasks…"
				/>
				<kbd>⌘ K</kbd>
			</label>
			<div className={`${s.pills} ${s.quick}`} role="group" aria-label="Filter by due date">
				{['all','today','overdue'].map(value => <button type="button" key={value}
					aria-pressed={when === value} onClick={() => changeWhen(value)}>
					{value[0].toUpperCase() + value.slice(1)}
				</button>)}
			</div>

			<div ref={root} className={s.filters}>
				<button
					type="button"
					className={s.control}
					aria-expanded={open}
					aria-haspopup={compact ? 'dialog' : undefined}
					onClick={() => setOpen(!open)}
				>
					<i aria-hidden="true" className="--icon-filter" /> Filter
					{activeFilters > 0 && <b className={s.count}>{activeFilters}</b>}
				</button>
				{open && (
					<Panel
						ref={sheet}
						className={s.popover}
						aria-label="Task filters"
						onCancel={compact ? () => setOpen(false) : undefined}
						onClick={compact ? e => {
							if (e.target !== e.currentTarget) return
							const rect = e.currentTarget.getBoundingClientRect()
							if (e.clientY < rect.top || e.clientX < rect.left || e.clientX > rect.right || e.clientY > rect.bottom) setOpen(false)
						} : undefined}
						onPointerDown={e => e.stopPropagation()}
					>
						{compact && <h2>Task filters</h2>}
						{compact && <div className={s.sheetSort}>{sortControl}</div>}
						{compact && view === 'list' && <><small>Status</small><div className={s.chips}>
							{statusPills.map(pill => <button key={pill.value} aria-pressed={status === pill.value} onClick={()=>setStatus(pill.value)}>{pill.label}</button>)}
						</div></>}
						<small>Priority</small>
						<div className={s.chips}>
							{priorities.map(priority => (
								<button
									key={priority}
									type="button"
									aria-pressed={filter.priority === priority}
									onClick={() =>
										update({
											priority:
												filter.priority === priority ? '' : priority,
										})
									}
								>
									{priority}
								</button>
							))}
						</div>
						<small>Category</small>
						<Select
							label="Filter by category"
							value={filter.categoryId}
							options={[
								{ value: '', label: 'All categories' },
								...categories.map(category => ({
									value: category.id,
									label: category.name,
								})),
							]}
							onChange={value => update({ categoryId: value })}
						/>
						<footer className={s.popoverFooter}>
							<button
								type="button"
								disabled={!activeFilters}
								onClick={() => {
									setFilter({ priority: '', categoryId: '' })
									if (compact) setStatus('All')
								}}
							>
								Clear all
							</button>
							<button type="button" onClick={() => setOpen(false)}>
								Done
							</button>
						</footer>
					</Panel>
				)}
			</div>

			<div className={s.sort}>
				{sortControl}
			</div>

			{!compact && view === 'list' && (
				<div className={s.pills} role="group" aria-label="Filter by status">
					{statusPills.map(pill => (
						<button
							key={pill.value}
							type="button"
							aria-pressed={status === pill.value}
							onClick={() => setStatus(pill.value)}
						>
							{pill.label}
						</button>
					))}
				</div>
			)}
		</div>
	)
}
