import { useBreakdownMutation } from '@/entities/task'
import Button from '@/widgets/form/Button'
import Checkbox from '@/widgets/form/Checkbox'
import Select from '@/widgets/form/Select'
import s from './editor.module.scss'

const PRIORITIES = ['High', 'Medium', 'Low']

export default function Breakdown({
	initialPrompt,
	plan,
	setPlan,
	onBack,
	onAdd,
}) {
	const { prompt, chosen, rows } = plan ?? {
		prompt: initialPrompt,
		chosen: [],
		rows: [],
	}
	const [generate, { error, isLoading, reset }] = useBreakdownMutation()
	const setPrompt = text => setPlan({ prompt: text, rows: [], chosen: [] })
	const setChosen = chosen => setPlan({ prompt, rows, chosen })
	const setRowPriority = (index, priority) => {
		const nextRows = rows.map((r, i) => i === index ? { ...r, priority } : r)
		setPlan({ prompt, rows: nextRows, chosen })
	}
	async function submit(e) {
		e.preventDefault()
		if (prompt.trim() && !isLoading) {
			setPlan({ prompt, rows: [], chosen: [] })
			const result = await generate(prompt.trim())
			if (result.data) setPlan({ prompt, rows: result.data, chosen: [] })
		}
	}
	return (
		<section className={s.planner}>
			<header>
				<h2>
					<i className="--icon-brain" /> Break down task with AI
				</h2>
				<button
					aria-label="Back to task"
					onClick={e => { e.stopPropagation(); onBack(); }}
				>
					×
				</button>
			</header>
			<form
				className={s.query}
				onSubmit={submit}
			>
				<i className="--icon-search" />
				<input
					autoFocus
					required
					maxLength={2000}
					aria-label="Describe your task"
					placeholder="What do you want to achieve?"
					value={prompt}
					disabled={isLoading}
					onChange={e => {
						setPrompt(e.target.value)
						reset()
					}}
				/>
				<button disabled={isLoading || !prompt.trim()}>
					{isLoading ? 'Generating…' : 'Generate'}
				</button>
			</form>
			<small>
				Generated subtasks <b>{rows.length}</b>
			</small>
			{error ? (
				<p role="alert">
					{[502, 503, 504].includes(error.status)
						? 'The AI service is busy right now. Please retry in a moment.'
						: error.data?.detail || 'Generation unavailable. Try again.'}
				</p>
			) : (
				!rows.length && (
					<p role="status">
						{isLoading
							? 'Preparing your plan…'
							: 'Enter a request to generate subtasks.'}
					</p>
				)
			)}
			<div>
				{rows.map((row, i) => (
					<div
						className={s.proposal}
						key={i}
					>
						<Checkbox
							notLineThrough
							label={`${String(i + 1).padStart(2, '0')} · ${row.title}`}
							controlledChecked={chosen.includes(i)}
							onChange={e =>
								setChosen(
									e.target.checked
										? [...chosen, i]
										: chosen.filter(n => n !== i),
								)
							}
						/>
						<em>
							{row.minutes % 60 ? `${row.minutes}m` : `${row.minutes / 60}h`}
						</em>
						<Select
							label="Priority"
							value={row.priority || 'Medium'}
							options={PRIORITIES.map(p => ({ value: p, label: p }))}
							onChange={v => setRowPriority(i, v)}
						/>
					</div>
				))}
			</div>
			<Button
				icon="--icon-plus"
				fullWidth
				disabled={!rows.length || isLoading}
				text={
					chosen.length
						? `Add selected to plan (${chosen.length})`
						: 'Add all to plan'
				}
				onClick={() =>
					onAdd(rows.filter((_, i) => !chosen.length || chosen.includes(i)))
				}
			/>
		</section>
	)
}
