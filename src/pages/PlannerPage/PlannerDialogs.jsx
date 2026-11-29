import { useState } from 'react'
import { Link } from 'react-router'
import { baseApi } from '@/shared/api/baseApi'
import { useUpdateTaskMutation } from '@/entities/task'
import { taskBody } from '@/entities/task/model/dashboard'
import { Modal } from '@/pages/CalendarPage/EventDialog'
import Button from '@/widgets/form/Button'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import s from './PlannerPage.module.scss'

const api = baseApi.injectEndpoints({
	endpoints: build => ({
		plannerDay: build.query({
			query: params => ({ url: 'planner/day', params }),
		}),
		askPlanner: build.mutation({
			query: body => ({ url: 'planner/assistant', method: 'POST', body }),
		}),
		previewSchedule: build.mutation({
			query: body => ({
				url: 'planner/scheduling/preview',
				method: 'POST',
				body,
			}),
		}),
		applySchedule: build.mutation({
			query: body => ({
				url: 'planner/scheduling/apply',
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Events', 'Tasks', 'Analytics'],
		}),
	}),
})

export function EstimateDialog({ task, onClose }) {
	const [value, setValue] = useState(task.estimatedTimeMinutes ?? '')
	const [update, { isLoading, isError }] = useUpdateTaskMutation()
	return (
		<Modal
			title="Set estimate"
			onClose={onClose}
			busy={isLoading}
		>
			<form
				className={s.dialogBody}
				onSubmit={async e => {
					e.preventDefault()
					const result = await update({
						id: task.id,
						body: { ...taskBody(task), estimatedTimeMinutes: Number(value) },
					})
					if (!result.error) onClose()
				}}
			>
				<p>{task.title}</p>
				<SchedulePicker
					mode="duration"
					value={value}
					onChange={setValue}
				/>
				{isError && (
					<p role="alert">Could not save the estimate. Please retry.</p>
				)}
				<footer>
					<Button
						type="button"
						border
						text="Cancel"
						disabled={isLoading}
						onClick={onClose}
					/>
					<Button
						type="submit"
						text="Save estimate"
						disabled={!value || isLoading}
					/>
				</footer>
			</form>
		</Modal>
	)
}

const interval = slot =>
	slot
		? [slot.startMinute, slot.endMinute]
				.map(n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`)
				.join(' – ')
		: 'Unscheduled'
const slotTime = n =>
	`${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`
export function AssistantDialog({ date, tasks, onApplied, onClose }) {
	const [instruction, setInstruction] = useState(''),
		[reply, setReply] = useState(null),
		[error, setError] = useState('')
	const [getDay, day] = api.useLazyPlannerDayQuery(),
		[ask, request] = api.useAskPlannerMutation()
	const [preview, previewState] = api.usePreviewScheduleMutation(),
		[apply, applyState] = api.useApplyScheduleMutation()
	const busy =
		day.isFetching ||
		request.isLoading ||
		previewState.isLoading ||
		applyState.isLoading
	const proposal = reply?.proposal
	async function confirm() {
		setError('')
		try {
			await apply(proposal).unwrap()
			onApplied(proposal.slot?.date ?? proposal.meeting.date)
		} catch (e) {
			setReply(null)
			setError(
				e.status === 409
					? 'The task or time slot changed. Preview the request again.'
					: 'Could not confirm the schedule. Reload the plan before retrying.',
			)
		}
	}
	async function submit(e) {
		e.preventDefault()
		setError('')
		setReply(null)
		const params = {
			date,
			timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		}
		try {
			if (instruction.trim()) {
				const result = await preview({
					...params,
					instruction: instruction.trim(),
				}).unwrap()
				if (result.outcome !== 'other') {
					setReply(result)
					return
				}
			}
			const { planVersion } = await getDay(params, false).unwrap()
			if (!planVersion) throw { status: 503 }
			const locale = /[а-яё]/i.test(instruction) ? 'ru' : 'en'
			const result = await ask({
				...params,
				planVersion,
				mode: instruction.trim() ? 'suggest' : 'analyze',
				instruction: instruction.trim(),
				locale,
			}).unwrap()
			setReply(result)
		} catch (failure) {
			setError(
				failure.status === 409
					? 'Your schedule changed. Try again to use the latest plan.'
					: failure.status === 429
						? 'Too many assistant requests. Wait a minute and try again.'
						: failure.status === 504
							? 'The assistant took too long to answer. Please retry.'
							: [400, 404, 502, 503].includes(failure.status)
								? 'The planner assistant is unavailable right now. You can still use Replan day.'
								: 'Could not reach the planner assistant. Please retry.',
			)
		}
	}
	return (
		<Modal
			title="Ask assistant"
			onClose={onClose}
			busy={applyState.isLoading}
		>
			<form
				className={s.dialogBody}
				onSubmit={submit}
			>
				<label>
					Planning request · {date}
					<textarea
						disabled={busy}
						maxLength={1000}
						value={instruction}
						onChange={e => {
							setInstruction(e.target.value)
							setReply(null)
							setError('')
						}}
						placeholder="Move a task to tomorrow at 16:00, or leave blank to analyze the day…"
					/>
				</label>
				<small>
					Preview a change, then apply it to your planner. Task deadlines stay
					unchanged.
				</small>
				<Link to={`/assistant?date=${date}`}>
					Open full chat for this day →
				</Link>
				{error && <p role="alert">{error}</p>}
				{proposal && (
					<section aria-live="polite">
						<h3>Schedule preview</h3>
						{[proposal.meeting, proposal.slot]
							.filter(Boolean)
							.map((item, i) => (
								<p key={i}>
									<strong>{item.title}</strong> · {item.date} ·{' '}
									{slotTime(item.start)}–{slotTime(item.end)}
								</p>
							))}
					</section>
				)}
				{reply && !proposal && (
					<section aria-live="polite">
						<h3>
							{reply.outcome === 'clarify'
								? 'Planning request'
								: reply.outcome === 'proposal'
									? 'Suggested changes'
									: reply.outcome === 'no_change'
										? 'No changes suggested'
										: 'Plan analysis'}
						</h3>
						<p>{reply.summary}</p>
						{!!reply.insights?.length && (
							<details open={reply.outcome === 'analysis'}>
								<summary>Day details ({reply.insights.length})</summary>
								{reply.insights.map((i, n) => (
									<p key={n}>{i.message}</p>
								))}
							</details>
						)}
						{reply.changes?.map(c => (
							<p key={c.taskId}>
								<strong>{tasks.get(c.taskId)?.title ?? 'Task'}</strong>:{' '}
								{interval(c.from)} → {interval(c.to)}. {c.reason}
							</p>
						))}
						{reply.proposedPlan?.metrics && (
							<p>
								Proposed load: {reply.proposedPlan.metrics.loadPercent}% ·{' '}
								{reply.proposedPlan.metrics.freeMinutes} min free
							</p>
						)}
					</section>
				)}
				<footer>
					<Button
						border
						type="button"
						text="Close"
						disabled={applyState.isLoading}
						onClick={onClose}
					/>
					{proposal ? (
						<Button
							type="button"
							disabled={busy}
							text={busy ? 'Saving…' : 'Apply changes'}
							onClick={confirm}
						/>
					) : (
						<Button
							type="submit"
							disabled={busy}
							text={
								busy
									? 'Requesting…'
									: instruction.trim()
										? 'Preview changes'
										: 'Analyze day'
							}
						/>
					)}
				</footer>
			</form>
		</Modal>
	)
}
