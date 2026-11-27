import { useEffect, useRef, useState } from 'react'
import Checkbox from '@/widgets/form/Checkbox'
import Select from '@/widgets/form/Select'
import { priorities } from '@/entities/task/model/dashboard'
import s from './Toolbar.module.scss'

const statusPills = [
	{ label: 'All', value: 'All' },
	{ label: 'To Do', value: 'Todo' },
	{ label: 'In Progress', value: 'InProgress' },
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
}) {
	const [open, setOpen] = useState(false)
	const root = useRef(null)
	const input = useRef(null)
	const activeFilters =
		Number(Boolean(filter.priority)) +
		Number(Boolean(filter.categoryId)) +
		Number(Boolean(filter.overdue))
	const update = patch => setFilter(prev => ({ ...prev, ...patch }))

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
		if (!open) return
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
	}, [open])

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

			<div ref={root} className={s.filters}>
				<button
					type="button"
					className={s.control}
					aria-expanded={open}
					aria-haspopup="true"
					onClick={() => setOpen(!open)}
				>
					<i className="--icon-filter" /> Filter
					{activeFilters > 0 && <b className={s.count}>{activeFilters}</b>}
				</button>
				{open && (
					<section
						className={s.popover}
						aria-label="Task filters"
						onPointerDown={e => e.stopPropagation()}
					>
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
						<Checkbox
							label="Overdue only"
							notLineThrough
							controlledChecked={filter.overdue}
							onChange={e => update({ overdue: e.target.checked })}
						/>
						<footer className={s.popoverFooter}>
							<button
								type="button"
								disabled={!activeFilters}
								onClick={() =>
									setFilter({ priority: '', categoryId: '', overdue: false })
								}
							>
								Clear all
							</button>
							<button type="button" onClick={() => setOpen(false)}>
								Done
							</button>
						</footer>
					</section>
				)}
			</div>

			<div className={s.sort}>
				<Select
					label="Sort tasks"
					prefix="Sort: "
					icon={<i className="--icon-arrow-up-down" />}
					value={sort}
					options={sortOptions}
					onChange={setSort}
				/>
			</div>

			{view === 'list' && (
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
