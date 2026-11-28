import { useLayoutEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useSearchParams } from 'react-router'
import { selectAuthUser } from '@/entities/session'
import { chatApi } from '@/entities/assistant/api'
import { useGetEventsQuery,useGetTasksQuery } from '@/entities/task'
import Button from '@/widgets/form/Button'
import EventDialog from '@/pages/CalendarPage/EventDialog'
import TaskDialog from '@/widgets/Dashboard/TaskDialog'
import s from './chat.module.scss'

const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone
const time=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`
const range=(a,b)=>`${time(a)}–${time(b)}`
const reason=e=>({409:'This proposal is out of date. Ask for a new preview.',429:'Too many requests. Try again in a minute.',
	503:'The assistant is unavailable right now.',504:'The assistant timed out. Please retry.'}[e?.status]??'The request could not be completed. Please retry.')

function Load({date,account}) {
	const {currentData}=chatApi.useChatDayQuery({date,timeZone:zone(),account})
	if(!currentData)return <Link to={`/planner?date=${date}`}>View plan · {date} →</Link>
	const m=currentData.metrics
	return <div className={s.load}><div><strong>Day load · {m.loadPercent}%</strong><small>{date} · {m.freeMinutes} min free</small>
		<progress max="100" value={m.loadPercent}/></div><Link to={`/planner?date=${date}`}>View plan →</Link></div>
}

function summaryDate(turn) {
	const active=turn.actions.filter(a=>a.status!=='dismissed')
	const move=active.find(a=>a.kind==='move')
	const dates=new Set(active.map(a=>a.data.date).filter(Boolean))
	return move?.data.date??(dates.size===1?[...dates][0]:turn.planDate)
}

function Detail({target,close}) {
	const task=target.type==='task'
	const tasks=useGetTasksQuery(undefined,{skip:!task})
	const events=useGetEventsQuery({startDate:target.date,endDate:target.date},{skip:task})
	const query=task?tasks:events
	const item=query.currentData?.find(i=>i.id===target.id)
	if(!item)return <p role="status">{query.isFetching?'Opening…':'This item is unavailable.'} <button onClick={close}>Close</button></p>
	return task?<TaskDialog task={item} onClose={close}/>:<EventDialog event={item} onClose={close}/>
}

function Action({action,onOpen,onRefresh,refreshing}) {
	const [apply,app]=chatApi.useConfirmActionsMutation(),[dismiss,dis]=chatApi.useDismissActionMutation()
	const [error,setError]=useState('')
	const [stale,setStale]=useState(false)
	const {data:d,kind,status}=action, meeting=d.schedule?.meeting
	async function run(operation) {
		setError('')
		try { await operation.unwrap() } catch(e){setError(reason(e));setStale(e?.status===409)}
	}
	const applied=status==='applied'
	return <div className={s.card} data-kind={kind}>
		<small>{d.batch?'Group schedule change':kind==='move'?'Schedule change':kind==='event'?'Calendar event':'Task'} · {applied?(d.batch||kind==='move'?'Applied':'Created'):status==='dismissed'?'Dismissed':stale?'Outdated':'Proposed'}</small>
		<strong>{d.title}</strong>
		{d.batch?<><span>From {d.batch.source} · {d.batch.slots.length} tasks</span>
			<details><summary>View schedule</summary><ul>{d.batch.slots.map(slot=><li key={slot.taskId}><strong>{slot.title}</strong> · {slot.date} · {range(slot.start,slot.end)}</li>)}</ul></details></>:
			<span>{[d.from&&`From ${d.from} →`,d.date??'No deadline',d.allDay?'All day':d.start!=null&&range(d.start,d.end),d.minutes&&`${d.minutes} min`,d.priority&&`${d.priority} priority`].filter(Boolean).join(' · ')}</span>}
		{meeting&&<span>Meeting: {meeting.title} · {meeting.date} · {range(meeting.start,meeting.end)}</span>}
		{status==='proposed'&&<div className={s.controls}>{stale?<Button text="New preview" disabled={refreshing} onClick={onRefresh}/>:
			<Button text={d.batch?`Move all (${d.batch.slots.length})`:kind==='move'?'Apply changes':`Create ${kind}`} disabled={app.isLoading||dis.isLoading} onClick={()=>run(apply([action.id]))}/>}
			<button disabled={app.isLoading||dis.isLoading} onClick={()=>run(dismiss(action.id))}>Dismiss</button></div>}
		{applied&&<div className={s.controls}>{action.taskId&&<button onClick={()=>onOpen({type:'task',id:action.taskId})}>Open task →</button>}
			{action.eventId&&<button onClick={()=>onOpen({type:'event',id:action.eventId,date:meeting?.date??d.date})}>Open event →</button>}</div>}
		{error&&<small role="alert">{error}</small>}
	</div>
}

export default function AssistantChat({compact=false,inputRef}) {
	const user=useSelector(selectAuthUser)
	const account=user?.id??user?.userId??user?.email
	return account?<Conversation key={account} {...{account,compact,inputRef}}/>:null
}

function Conversation({account,compact,inputRef}) {
	const [params]=useSearchParams()
	const selected=!compact&&/^\d{4}-\d{2}-\d{2}$/.test(params.get('date')??'')?params.get('date'):undefined
	const history=chatApi.useConversationInfiniteQuery(account,{refetchOnMountOrArgChange:true})
	const [send,request]=chatApi.useSendMessageMutation({fixedCacheKey:`chat:${account}`})
	const key=`taskmind.chat.${account}`,store=sessionStorage
	const [text,setText]=useState(()=>store.getItem(`${key}.draft`)??'')
	const [pending,setPending]=useState(()=>JSON.parse(store.getItem(key)??'null'))
	const [detail,setDetail]=useState(null)
	const feed=useRef(null),bottom=useRef(true),anchor=useRef(null)
	const pages=history.currentData?.pages
	const turns=pages?.slice().reverse().flatMap(p=>p.messages)??[]
	const latest=turns.at(-1)
	const firstId=turns[0]?.id
	const waiting=pending&&!turns.some(t=>t.clientMessageId===pending.clientMessageId)
	useLayoutEffect(()=>{
		const el=feed.current
		if(anchor.current && firstId!==anchor.current.id){
			el.scrollTop+=el.scrollHeight-anchor.current.height;anchor.current=null
		}else if(bottom.current)el.scrollTop=el.scrollHeight
	},[turns.length,firstId,latest?.id,waiting,request.isLoading])
	function draft(value){setText(value);store.setItem(`${key}.draft`,value)}
	async function submit(body) {
		bottom.current=true
		store.setItem(key,JSON.stringify(body));setPending(body);draft('')
		try { await send({account,body}).unwrap();store.removeItem(key);setPending(null) } catch { /* Retry reuses clientMessageId. */ }
	}
	function start(e){
		e.preventDefault()
		if(text.trim()&&!waiting&&!request.isLoading)submit({clientMessageId:crypto.randomUUID(),text:text.trim(),date:selected,timeZone:zone()})
	}
	return <section className={`${s.chat} ${compact?s.compact:''}`} aria-label="AI Assistant">
		<header className={s.header}><i className="--icon-sparkles"/><div><strong>AI Assistant</strong><small>{selected?`Planning for ${selected}`:'Powered by TaskMind AI'}</small></div>
			{compact?<Link to="/assistant">Full chat ↗</Link>:<span className={s.status}>{history.isError?'Disconnected':pages?(pages[0].available?'Ready':'Unavailable'):'Connecting…'}</span>}</header>
		<div className={s.feed} ref={feed} onScroll={e=>{const el=e.currentTarget;bottom.current=el.scrollHeight-el.clientHeight-el.scrollTop<72}}>
			{history.hasNextPage&&<button className={s.older} disabled={history.isFetching} onClick={()=>{anchor.current={id:turns[0].id,height:feed.current.scrollHeight};history.fetchNextPage()}}>Earlier messages ↑</button>}
			{history.isError&&<p role="alert">Could not load chat. <button onClick={history.refetch}>Retry</button></p>}
			{history.isLoading&&<p role="status">Loading conversation…</p>}
			{pages&&!history.hasNextPage&&<div className={s.bot}><small>TaskMind AI</small><p>Hello! Tell me what you need to accomplish. I can help you plan tasks, meetings, and your day.</p></div>}
			{turns.map(t=><div className={s.turn} key={t.id}>
				<div className={s.user}><small>You</small><p>{t.text}</p></div>
				<div className={s.bot}><small>TaskMind AI</small><p>{t.reply}</p>
					{t.actions.length>0&&<div className={s.cards}>{t.actions.map(a=><Action key={a.id} action={a} onOpen={setDetail}
						refreshing={waiting||request.isLoading} onRefresh={()=>submit({clientMessageId:crypto.randomUUID(),text:t.text,date:t.planDate,timeZone:t.timeZone})}/>)}</div>}</div>
				{latest.id===t.id&&<Load account={account} date={summaryDate(t)}/>}
			</div>)}
			{waiting&&<><div className={s.user}><small>You</small><p>{pending.text}</p></div>
				{request.isLoading?<p role="status">TaskMind AI is thinking…</p>:<div role="alert">{reason(request.error)} <button onClick={()=>submit(pending)}>Retry</button>
					<button onClick={()=>{draft(pending.text);store.removeItem(key);setPending(null)}}>Edit</button></div>}</>}
		</div>
		{detail&&<Detail target={detail} close={()=>setDetail(null)}/>}
		<form className={s.composer} onSubmit={start}><textarea rows="1" aria-label="Message AI Assistant" ref={inputRef} maxLength={2000} value={text}
			placeholder="Ask AI to add tasks or plan your day…" onChange={e=>draft(e.target.value)}
			onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form.requestSubmit()}}}/>
			<button className="--icon-send" aria-label="Send message" disabled={!text.trim()||waiting||request.isLoading||!pages}/></form>
	</section>
}
