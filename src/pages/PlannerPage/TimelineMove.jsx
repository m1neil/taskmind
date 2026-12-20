import { useEffect, useState } from 'react'
import { dayKey } from '@/entities/task/model/dashboard'
import { plannerApi } from './plannerApi'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import { moveWindows, suggestStart, toClock, toMinute } from './moveWindows'
import s from './PlannerPage.module.scss'

export default function TimelineMove({task,plan,inputs,tasks,events,onCancel,onApplied,onRefresh}) {
	const [value,setValue]=useState(''), [error,setError]=useState('')
	const [now,setNow]=useState(()=>new Date())
	const [apply,{isLoading}]=plannerApi.useApplyScheduleMutation()
	useEffect(()=>{
		const timer=setInterval(()=>setNow(new Date()),15000)
		return ()=>clearInterval(timer)
	},[])
	const original=plan.blocks.find(b=>b.kind==='task'&&b.id===task.id)?.start
	const minutes=task.estimatedTimeMinutes || 30
	const end=toMinute(inputs.workingHoursEnd)
	const today=dayKey(now)
	const start=Math.max(toMinute(inputs.workingHoursStart),plan.date<today?end:
		plan.date===today?Math.ceil((now.getHours()*3600000+now.getMinutes()*60000+now.getSeconds()*1000+now.getMilliseconds())/60000):0)
	const {free,occupied}=moveWindows(plan.blocks,task.id,start,end)
	const requested=toMinute(value)
	const valid=free.some(w=>requested>=w.start && requested+minutes<=w.end) && requested!==original
	const alternative=suggestStart(free,minutes,Number.isFinite(requested)?requested:start,original)
	const conflict=occupied.find(b=>requested<b.end && requested+minutes>b.start)
	const label=b=>b.kind==='event'?events.get(b.id)?.title:b.kind==='task'?tasks.get(b.id)?.title:'Break'
	const range=(a,b)=>`${toClock(a)}–${toClock(b)}`
	const pick=n=>{setValue(toClock(n));setError('')}
	async function confirm(){
		if(!valid || isLoading)return
		try {
			await apply({timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,
				slot:{taskId:task.id,title:task.title,version:task.updatedAt,date:plan.date,start:requested,end:requested+minutes}}).unwrap()
			onApplied(`Moved ${task.title} to ${range(requested,requested+minutes)}.`)
		}catch(e){
			if(e.status===409){onRefresh();setValue('');setError('The schedule changed. Choose a time from the refreshed timeline.')}
			else setError('Could not save the move. Please retry.')
		}
	}
	return <section className={s.movePanel} aria-label="Move task">
		<h2>Move {task.title}</h2>
		<p>{plan.date} · {minutes} min. Choose a highlighted window or enter a start time.</p>
		<fieldset disabled={isLoading}>
			<SchedulePicker mode="time" label="Start time" value={value} triggerText={value || 'Choose start time'}
				onChange={next=>{setValue(next);setError('')}}/>
			<div className={s.moveTimeline}>
				{[...occupied,...free.map(w=>({...w,kind:'free'}))].sort((a,b)=>a.start-b.start).map(b=>{
					const available=b.kind==='free'
					const candidate=available?suggestStart([b],minutes,b.start,original):b.start
					return <button type="button" key={`${b.kind}:${b.id??b.start}`} data-free={available&&candidate!=null}
						disabled={candidate==null} onClick={()=>pick(candidate)}>
						{range(b.start,b.end)} · {available?(candidate==null?'Too short or unchanged':'Available'):label(b)}
					</button>
				})}
			</div>
			<div aria-live="polite">
				{alternative==null&&!valid?<p>No other {minutes}-minute slot fits in the remaining working hours.</p>:
					value&&!valid&&<p>{requested===original?'Already scheduled at this time.':conflict?`Conflicts with ${label(conflict)} (${range(conflict.start,conflict.end)}).`:'Outside the available working time.'}
						{' '}<button onClick={()=>pick(alternative)}>Use {range(alternative,alternative+minutes)}</button></p>}
			</div>
			{error&&<p role="alert">{error}</p>}
			<footer><button onClick={onCancel}>Cancel</button>
				<button disabled={!valid} onClick={confirm}>{isLoading?'Saving…':valid?`Move to ${range(requested,requested+minutes)}`:'Move task'}</button></footer>
		</fieldset>
	</section>
}
