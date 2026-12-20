import { useEffect, useRef, useState } from 'react'
import ChangeCard from './ChangeCard'
import { comparePlans, fromDayDto, slotLabel } from './schedulePreview'
import chat from './Rescheduling.module.scss'
import { Link } from 'react-router'
import { plannerApi as api } from './plannerApi'
import { useUpdateTaskMutation } from '@/entities/task'
import { taskBody } from '@/entities/task/model/dashboard'
import { Modal } from '@/pages/CalendarPage/EventDialog'
import Button from '@/widgets/form/Button'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import s from './PlannerPage.module.scss'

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

export function AssistantDialog({ date, tasks, events, plan, project, accept, onApplied, onClose }) {
	const [instruction, setInstruction] = useState(''),
		[messages, setMessages] = useState([]),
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
	const feed = useRef(null)
	useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight},[messages,busy,error])
	const append = message => setMessages(prev=>[...prev,message])
	const mark = status => setMessages(prev=>prev.map((m,i)=>i===prev.length-1?{...m,status}:m))
	async function confirm(message) {
		setError('')
		try {
			if(message.proposal) {
				await apply(message.proposal).unwrap()
				onApplied(message.proposal.slot?.date ?? message.proposal.meeting.date,message.preview.rows.length)
			} else {
				const day=await getDay({date,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone},false).unwrap()
				if(day.planVersion!==message.version) throw {status:409}
				accept(message.next,message.preview.rows.length)
			}
		} catch (e) {
			if(e.status===409)mark('Outdated')
			setError(
				e.status === 409
					? 'The task or time slot changed. Preview the request again.'
					: 'Could not confirm the schedule. Reload the plan before retrying.',
			)
		}
	}
	async function submit(text) {
		if(busy)return
		setError('')
		setInstruction('')
		const pendingMessage = {user:true,text:text || 'Analyze this day'}
		append(pendingMessage)
		const params = {
			date,
			timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		}
		const last=messages.at(-1)
		const context=last?.clarify ? `${last.instruction}\nAssistant: ${last.text}\n` : ''
		const instructionForApi=text ? context.slice(0,1000-text.length)+text : ''
		try {
			if (text) {
				const result = await preview({
					...params,
					instruction: instructionForApi,
				}).unwrap()
				if (result.outcome !== 'other') {
					if(result.proposal){
						const choices=[]
						for(const proposal of [result.proposal,result.alternative].filter(Boolean)){
						const next=project(proposal)
						const diff=comparePlans(plan,next,tasks,events)
						const slot=proposal.slot
						const meeting=proposal.meeting
						if(meeting){
							const source=meeting.source
							diff.rows=diff.rows.filter(r=>r.key!==`event:${source?.id??'preview-meeting'}`)
							diff.rows.unshift({key:'meeting',title:meeting.title,from:source?slotLabel(source.date,source):'Not scheduled',to:slotLabel(meeting.date,meeting)})
						}
						if(slot){
							const key=`task:${slot.taskId}`
							const original=plan.blocks.find(b=>b.kind==='task'&&b.id===slot.taskId)
							let from=slotLabel(date,original)
							const task=tasks.get(slot.taskId)
							const source=task?.plannedDate??task?.dueAt?.slice(0,10)
							if(!original&&source&&source!==date){
								const sourceDay=await getDay({...params,date:source},false).unwrap()
								const old=sourceDay.blocks.find(b=>b.kind==='task'&&b.sourceId===slot.taskId)
								from=slotLabel(source,old&&{start:old.startMinute,end:old.endMinute})
							}
							diff.rows=diff.rows.filter(r=>r.key!==key)
							if(from!==slotLabel(slot.date,slot))diff.rows.unshift({key,title:slot.title,from,to:slotLabel(slot.date,slot)})
						}
						for(const move of proposal.shifted??[]){
							const key=`task:${move.taskId}`
							diff.rows=diff.rows.filter(row=>row.key!==key)
							diff.rows.push({key,title:move.title,from:slotLabel(move.date,{start:move.previousStart,end:move.previousStart+move.end-move.start}),to:slotLabel(move.date,move)})
						}
						if(diff.rows.length)choices.push({preview:diff,proposal})
						}
						append({text:result.summary||(choices.length?'Review the proposed schedule.':'Your schedule is already up to date.'),choices})
					}else append({text:result.summary||'No schedule changes.',clarify:result.outcome==='clarify',instruction:instructionForApi})
					return
				}
			}
			const { planVersion } = await getDay(params, false).unwrap()
			if (!planVersion) throw { status: 503 }
			const locale = /[а-яё]/i.test(text) ? 'ru' : 'en'
			const result = await ask({
				...params,
				planVersion,
				mode: text ? 'suggest' : 'analyze',
				instruction: instructionForApi,
				locale,
			}).unwrap()
			const next=result.proposedPlan && fromDayDto(result.proposedPlan)
			if(next && (next.blocks.some(b=>b.kind==='task'?!tasks.has(b.id):b.kind==='event'&&!events.has(b.id)) ||
				next.allDay.some(id=>!events.has(id)) || next.unscheduled.some(t=>!tasks.has(t.id)))) throw {status:409}
			const diff=next && comparePlans(plan,next,tasks,events)
			if(diff)for(const row of diff.rows)row.reason=result.changes?.find(c=>row.key===`task:${c.taskId}`)?.reason
			append({text:result.summary,insights:result.insights,preview:diff?.rows.length?diff:null,next,version:result.basePlanVersion})
		} catch (failure) {
			// Keep the failed request editable, without overwriting the next draft.
			setMessages(prev => prev.filter(message => message !== pendingMessage))
			setInstruction(draft=>draft || text)
			const status = failure?.originalStatus ?? failure?.status
			setError(
				status === 409
					? 'Your schedule changed. Try again to use the latest plan.'
					: status === 429
						? 'Too many assistant requests. Wait a minute and try again.'
						: status === 504 || status === 'TIMEOUT_ERROR'
							? 'The assistant took too long to answer. Please retry.'
							: [400, 404, 500, 502, 503].includes(status)
								? 'The planner assistant is unavailable right now. You can still use Replan day.'
								: status === 'FETCH_ERROR'
									? 'Could not reach the planner assistant. Check your connection and retry.'
									: status === 401
										? 'Your session expired. Sign in and try again.'
										: 'Could not process the planning request. Please retry.',
			)
		}
	}
	return (
		<Modal
			title="Rescheduling assistant"
			onClose={onClose}
			busy={applyState.isLoading}
		>
			<div className={chat.workspace}>
				<small>Planning for {date} · <Link to={`/assistant?date=${date}`}>Full chat ↗</Link></small>
				<div className={chat.history} ref={feed} role="log" aria-label="Planning conversation">
					<div className={chat.message}><small>TaskMind AI</small>Which task would you like to move, and when?
						<button className={chat.hint} disabled={busy} onClick={()=>submit('')}>Analyze this day →</button></div>
					{messages.map((m,i)=><div className={chat.message} data-user={Boolean(m.user)} key={i}>
						<small>{m.user?'You':'TaskMind AI'}</small>{m.text}
						{!!m.insights?.length&&<details><summary>Day details</summary>{m.insights.map((v,k)=><p key={k}>{v.message}</p>)}</details>}
						{m.choices?.map((choice,k)=><div key={k}>
							{m.choices.length>1&&<strong>{k===0?'Keep requested time':'Use free time instead'}</strong>}
							<ChangeCard preview={choice.preview} busy={busy} status={m.status||(i!==messages.length-1?'Earlier preview':null)}
								onApply={()=>confirm(choice)} onDiscard={()=>mark('Discarded')}/>
						</div>)}
						{m.preview&&<ChangeCard preview={m.preview} busy={busy} status={m.status||(i!==messages.length-1?'Earlier preview':null)}
							onApply={()=>confirm(m)} onDiscard={()=>mark('Discarded')}/>}
					</div>)}
					{busy&&<small role="status">{applyState.isLoading?'Applying changes…':'Analyzing your schedule…'}</small>}
					{error&&<small role="alert">{error}</small>}
				</div>
				<form className={chat.compose} onSubmit={e=>{e.preventDefault();if(instruction.trim())submit(instruction.trim())}}>
					<textarea aria-label="Planning request" rows={2} maxLength={1000} value={instruction}
						onChange={e=>setInstruction(e.target.value)} placeholder="Move Design review to tomorrow at 16:00…"
						onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form.requestSubmit()}}}/>
					<Button text="Send" type="submit" disabled={!instruction.trim()||busy}/>
				</form>
			</div>
		</Modal>
	)
}
