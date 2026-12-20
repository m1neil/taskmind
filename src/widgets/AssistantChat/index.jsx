import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useSearchParams } from 'react-router'
import { selectAuthUser } from '@/entities/session'
import { chatApi } from '@/entities/assistant/api'
import { httpStatus } from '@/entities/assistant/sendChatMessage'
import { useGetEventsQuery,useGetTasksQuery } from '@/entities/task'
import Button from '@/widgets/form/Button'
import Select from '@/widgets/form/Select'
import { datedListTasks, mentionedTasks, tasksByTitle } from './replyTasks'
import s from './chat.module.scss'
import Proposal from './Proposal'

const EventDialog=lazy(()=>import('@/pages/CalendarPage/EventDialog'))
const TaskDialog=lazy(()=>import('@/widgets/Dashboard/TaskDialog'))

const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone
const time=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`
const range=(a,b)=>`${time(a)}–${time(b)}`
const reason=e=>({409:'This proposal is out of date. Ask for a new preview.',429:e?.data?.detail || 'Too many requests. Please try again later.',
	502:'The assistant could not return a usable response. Please try again.',
	503:'The assistant is unavailable right now.',504:'The assistant timed out. Please retry.'}[httpStatus(e)]??'The request could not be completed. Please retry.')

function Load({date,account}) {
	const {currentData}=chatApi.useChatDayQuery({date,timeZone:zone(),account})
	const m=currentData?.metrics
	return <div className={s.load}><div className={s.meter}>
		<strong><i className="--icon-sparkles" aria-hidden="true"/>Day load{m && ` — ${m.loadPercent}%`}</strong>
		<small>{date}{m && ` · ${m.freeMinutes} min free`}</small>
		{m && <progress aria-label="Day load" max="100" value={m.loadPercent}/>}
	</div><Link to={`/planner?date=${date}`}>View plan →</Link></div>
}

function summaryDate(turn) {
	const active=turn.actions.filter(a=>a.status!=='dismissed')
	const move=active.find(a=>a.kind==='move')
	const dates=new Set(active.map(a=>a.data.date).filter(Boolean))
	return move?.data.date??(dates.size===1?[...dates][0]:turn.planDate)
}

function Reply({turn,tasks,onOpen}) {
	if(!tasks.length)return <p>{turn.reply}</p>
	const russian=/[а-яё]/i.test(turn.reply)
	return <div className={s.reply}>
		<p>{turn.reply}</p>
		<ul className={s.taskChips}>{tasks.map(task=><li key={task.id}>
			<button type="button" aria-haspopup="dialog" style={{'--category':task.categoryName && task.categoryColor || '#919aab'}}
				onClick={()=>onOpen({type:'task',id:task.id})}>
				<strong>{task.title}</strong>
				<small>{task.categoryName || (russian?'Без категории':'No category')}</small>
			</button>
		</li>)}</ul>
	</div>
}

function Detail({target,close}) {
	const task=target.type==='task'
	const tasks=useGetTasksQuery(undefined,{skip:!task})
	const events=useGetEventsQuery({startDate:target.date,endDate:target.date},{skip:task})
	const query=task?tasks:events
	const item=query.currentData?.find(i=>i.id===target.id)
	if(!item)return <p role="status">{query.isFetching?'Opening…':'This item is unavailable.'} <button onClick={close}>Close</button></p>
	return <Suspense fallback={<p role="status">Opening…</p>}>
		{task?<TaskDialog task={item} onClose={close}/>:<EventDialog event={item} onClose={close}/>}
	</Suspense>
}

function BatchSchedule({batch,compact}) {
	const dates=[...new Set(batch.slots.map(s=>s.date))].sort()
	return <details open={!compact}><summary>Schedule · {dates.length} {dates.length===1?'day':'days'}</summary>
		{dates.map(date=><section key={date}><Link to={`/planner?date=${date}`}>{date} →</Link><ul>
			{batch.slots.filter(s=>s.date===date).map(s=><li key={s.taskId}>{range(s.start,s.end)} · {s.title}</li>)}
		</ul></section>)}</details>
}

function Action({action,onOpen,onRefresh,refreshing,compact}) {
	const [apply,app]=chatApi.useConfirmActionsMutation(),[dismiss,dis]=chatApi.useDismissActionMutation()
	const [error,setError]=useState('')
	const [stale,setStale]=useState(false)
	const [option,setOption]=useState(null)
	const {data:d,kind,status}=action, meeting=d.schedule?.meeting
	const batch=d.batch??d.options?.find(o=>o.mode===option)
	const move=option==='free'&&d.alternative?d.alternative:d.schedule
	async function run(operation) {
		setError('')
		try { await operation.unwrap() } catch(e){setError(reason(e));setStale(e?.status===409)}
	}
	const applied=status==='applied'
	const subtasks=kind==='add_subtasks'
	if(kind==='delete_task')return <div className={s.card} data-kind={kind}>
		<small>Delete task · {applied?'Deleted':status==='dismissed'?'Cancelled':stale?'Outdated':'Proposed'}</small>
		<strong>{d.title}</strong>
		{status==='proposed'&&<><span>This will delete this task and its subtasks.</span><div className={s.controls}>
			<button disabled={app.isLoading||dis.isLoading} onClick={()=>run(dismiss(action.id))}>Cancel</button>
			{stale?<Button text="New preview" disabled={refreshing} onClick={onRefresh}/>:
				<button data-danger disabled={app.isLoading||dis.isLoading} onClick={()=>run(apply({actionIds:[action.id]}))}>Delete task</button>}
		</div></>}
		{error&&<small role="alert">{error}</small>}
	</div>
	return <div className={s.card} data-kind={kind}>
		<small>{subtasks?'Subtasks':kind==='moveAll'?'Group schedule change':kind==='move'?'Schedule change':kind==='event'?'Calendar event':'Task'} · {applied?(subtasks?'Added':d.batch||kind==='move'?'Applied':'Created'):status==='dismissed'?'Dismissed':stale?'Outdated':'Proposed'}</small>
		<strong>{d.title}</strong>
		{d.alternative&&status==='proposed'&&<div className={s.controls}>
			{[['cascade','Keep requested time',d.schedule],['free','Use free time',d.alternative]].map(([key,label,p])=>
				<Button key={key} border={option!==key} aria-pressed={option===key} disabled={app.isLoading||dis.isLoading}
					text={`${label} · ${range(p.slot.start,p.slot.end)}`} onClick={()=>setOption(key)}/>)}
		</div>}
		{move?.shifted?.map(m=><span key={m.taskId}>{m.title}: {range(m.previousStart,m.previousStart+m.end-m.start)} → {range(m.start,m.end)}</span>)}
		{d.conflict&&<><span>Staying on {d.conflict.source} if only the tasks that fit are moved: {d.conflict.blocked.map(t=>t.title).join(', ')}</span>
			{status==='proposed'&&!stale&&<div className={s.controls}>{d.options.map(o=><Button key={o.mode} type="button" border={option!==o.mode} aria-pressed={option===o.mode}
				disabled={app.isLoading||dis.isLoading} text={o.mode==='spread'?'Preview across days':`Preview only the ${o.slots.length} that fit`} onClick={()=>setOption(o.mode)}/>)}</div>}</>}
		{d.receipt&&<><Link to={`/planner?date=${d.receipt.source}`}>View original day · {d.receipt.source} →</Link>
			{d.receipt.events.length>0&&<span>Calendar events kept: {d.receipt.events.join(', ')}</span>}</>}
		{batch?<><span>From {batch.source} · {batch.slots.length} tasks</span><BatchSchedule batch={batch} compact={compact}/></>:
			d.conflict||subtasks?null:
			<span>{[d.from&&`From ${d.from} →`,d.date??'No deadline',d.allDay?'All day':d.start!=null&&range(move?.slot?.start??d.start,move?.slot?.end??d.end),d.minutes&&`${d.estimated?'≈ ':''}${d.minutes} min`,d.priority&&`${d.priority} priority`].filter(Boolean).join(' · ')}</span>}
		{meeting&&<span>Meeting: {meeting.title} · {meeting.date} · {range(meeting.start,meeting.end)}</span>}
		{d.subtasks&&d.subtasks.length>0&&<ul className={s.subtasks}>{d.subtasks.map((st,i)=><li key={i}>{st.title}</li>)}</ul>}
		{status==='proposed'&&<div className={s.controls}>{stale?<Button text="New preview" disabled={refreshing} onClick={onRefresh}/>:
			(!d.conflict||batch)&&<Button text={batch?`Move ${batch.slots.length} tasks`:subtasks?'Add subtasks':kind==='move'?'Apply changes':`Create ${kind}`} disabled={app.isLoading||dis.isLoading||(d.alternative&&!option)} onClick={()=>run(apply({actionIds:[action.id],option}))}/>}
			<button disabled={app.isLoading||dis.isLoading} onClick={()=>run(dismiss(action.id))}>Dismiss</button></div>}
		{applied&&<div className={s.controls}>{action.taskId&&<button onClick={()=>onOpen({type:'task',id:action.taskId})}>Open task →</button>}
			{action.eventId&&<button onClick={()=>onOpen({type:'event',id:action.eventId,date:meeting?.date??d.date})}>Open event →</button>}</div>}
		{error&&<small role="alert">{error}</small>}
	</div>
}

function TurnActions({turn,compact,onOpen,refreshing,onRefresh}) {
	const groups=new Map()
	for(const a of turn.actions){
		const key=a.status==='proposed' && ['task','event','delete_task'].includes(a.kind)?a.kind:a.id
		if(!groups.has(key))groups.set(key,[])
		groups.get(key).push(a)
	}
	return <div className={s.cards}>{Array.from(groups,([key,actions])=>{
		const a=actions[0]
		return a.status==='proposed' && ['add_subtasks','task','event','delete_task'].includes(a.kind)
			? <Proposal key={key} {...{actions,onRefresh,refreshing,onOpen}} describeError={reason}/>
			: <Action key={key} action={a} {...{onOpen,compact,refreshing,onRefresh}}/>
	})}</div>
}

export default function AssistantChat({compact=false,inputRef}) {
	const user=useSelector(selectAuthUser)
	const account=user?.id??user?.userId??user?.email
	return account?<ChatWorkspace key={account} {...{account,compact,inputRef}}/>:null
}

function ChatWorkspace({account,compact,inputRef}) {
	const selectionKey=`taskmind.activeChat.${account}`
	const [selected,setSelected]=useState(()=>sessionStorage.getItem(selectionKey))
	const list=chatApi.useThreadsQuery(account,{refetchOnMountOrArgChange:true})
	const [create,creating]=chatApi.useNewThreadMutation(),[remove,deleting]=chatApi.useDeleteThreadMutation()
	const [confirm,setConfirm]=useState(null),[error,setError]=useState('')
	const threads=list.currentData??[]
	const thread=threads.find(t=>t.id===selected)??threads[0]
	const busy=creating.isLoading||deleting.isLoading
	function select(id){
		setSelected(id);setConfirm(null);setError('')
		if(id)sessionStorage.setItem(selectionKey,id);else sessionStorage.removeItem(selectionKey)
	}
	async function add(){
		setError('')
		try {const t=await create(account).unwrap();select(t.id)}catch{setError('Could not create chat. Please retry.')}
	}
	async function discard(){
		const id=confirm
		try {
			await remove({id,account}).unwrap()
			const key=`taskmind.chat.${account}.${id}`
			sessionStorage.removeItem(key);sessionStorage.removeItem(`${key}.draft`)
			select(threads.find(t=>t.id!==id)?.id??null)
		}catch{setError('Could not delete chat. Please retry.')}
	}
	const switcher=<div className={s.threadBar}>
		{threads.length>0&&<fieldset disabled={busy} className={s.threadSelect}><Select label="Choose chat" value={thread.id} onChange={select}
			options={threads.map((t,i)=>({value:t.id,label:t.title==='New chat'?`New chat · ${threads.length-i}`:t.title}))}/></fieldset>}
		<button className={s.newChat} ref={thread?undefined:inputRef} onClick={add} disabled={busy||list.isLoading||list.isError}>{creating.isLoading?'Creating…':'+ New chat'}</button>
		{thread&&<button className={s.deleteChat} onClick={()=>setConfirm(thread.id)} disabled={busy} aria-label="Delete selected chat">{deleting.isLoading?'Deleting…':'Delete'}</button>}
		{confirm===thread?.id&&confirm&&<div className={s.deletePrompt}>Delete “{thread.title}” and its messages? Created tasks and events will stay.
			<div className={s.controls}><Button data-danger text="Delete chat" disabled={busy} onClick={discard}/><button disabled={busy} onClick={()=>setConfirm(null)}>Cancel</button></div></div>}
		{error&&<small role="alert">{error}</small>}
	</div>
	if(thread)return <Conversation key={thread.id} threadId={thread.id} {...{account,compact,inputRef,switcher}}/>
	return <section className={`${s.chat} ${compact?s.compact:''}`} aria-label="AI Assistant"><header className={s.header}><strong>AI Assistant</strong>{compact&&<Link to="/assistant">Full chat ↗</Link>}</header>
		{switcher}<div className={s.feed}>{list.isError?<p role="alert">Could not load chats. <button onClick={list.refetch}>Retry</button></p>:
			list.isLoading?'Loading chats…':'Start a new chat to plan your tasks and day.'}</div></section>
}

function Conversation({account,threadId,compact,inputRef,switcher}) {
	const [params]=useSearchParams()
	const selected=!compact&&/^\d{4}-\d{2}-\d{2}$/.test(params.get('date')??'')?params.get('date'):undefined
	const history=chatApi.useConversationInfiniteQuery({account,threadId},{refetchOnMountOrArgChange:true})
	const [send,request]=chatApi.useSendMessageMutation({fixedCacheKey:`chat:${account}:${threadId}`})
	const key=`taskmind.chat.${account}.${threadId}`,store=sessionStorage
	const [text,setText]=useState(()=>store.getItem(`${key}.draft`)??'')
	const [pending,setPending]=useState(()=>{
		try {const body=JSON.parse(store.getItem(key));return body?.clientMessageId && typeof body.text==='string'?body:null}
		catch {return null}
	})
	const [detail,setDetail]=useState(null)
	const feed=useRef(null),bottom=useRef(true),anchor=useRef(null)
	const pages=history.currentData?.pages
	const turns=pages?.slice().reverse().flatMap(p=>p.messages)??[]
	const latest=turns.at(-1)
	const {data:tasks=[]}=useGetTasksQuery(undefined,{skip:!turns.length})
	const titleIndex=tasksByTitle(tasks)
	const firstId=turns[0]?.id
	const waiting=pages&&pending&&!turns.some(t=>t.clientMessageId===pending.clientMessageId)
	useLayoutEffect(()=>{
		const el=feed.current
		if(anchor.current && firstId!==anchor.current.id){
			el.scrollTop+=el.scrollHeight-anchor.current.height;anchor.current=null
		}else if(bottom.current)el.scrollTop=el.scrollHeight
	},[turns.length,firstId,latest?.id,waiting,request.isLoading])
	function draft(value){setText(value);store.setItem(`${key}.draft`,value)}
	async function submit(body,clearDraft=false) {
		bottom.current=true
		store.setItem(key,JSON.stringify(body));setPending(body);if(clearDraft)draft('')
		try { await send({account,body:{...body,threadId}}).unwrap();store.removeItem(key);setPending(null) } catch { /* Retry reuses clientMessageId. */ }
	}
	const canSend=text.trim()&&text.length<=2000&&!waiting&&!request.isLoading&&Boolean(pages)
	function start(e){
		e.preventDefault()
		if(canSend)submit({clientMessageId:crypto.randomUUID(),text:text.trim(),date:selected,timeZone:zone(),replyTo:latest?.id},true)
	}
	return <section className={`${s.chat} ${compact?s.compact:''}`} aria-label="AI Assistant">
		<header className={s.header}><i className="--icon-sparkles"/><div><strong>AI Assistant</strong><small>{selected?`Planning for ${selected}`:'Powered by TaskMind AI'}</small></div>
			{compact?<Link to="/assistant">Full chat ↗</Link>:<span className={s.status}>{history.isError?'Disconnected':pages?(pages[0].available?'Ready':'Unavailable'):'Connecting…'}</span>}</header>
		{switcher}
		<div className={s.feed} ref={feed} onScroll={e=>{const el=e.currentTarget;bottom.current=el.scrollHeight-el.clientHeight-el.scrollTop<72}}>
			{history.hasNextPage&&<button className={s.older} disabled={history.isFetching} onClick={()=>{anchor.current={id:turns[0].id,height:feed.current.scrollHeight};history.fetchNextPage()}}>Earlier messages ↑</button>}
			{history.isError&&<p role="alert">Could not load chat. <button onClick={history.refetch}>Retry</button></p>}
			{history.isLoading&&<p role="status">Loading conversation…</p>}
			{pages&&!history.hasNextPage&&<div className={s.bot}><small>TaskMind AI</small><p>Hello! Tell me what you need to accomplish. I can help you plan tasks, meetings, and your day.</p></div>}
			{turns.map(t=>{
				const linked=tasks.filter(task=>t.actions.some(a=>a.status==='applied'&&a.kind==='task'&&a.taskId===task.id))
				const references=datedListTasks(t,tasks)??mentionedTasks(t.reply,titleIndex)
				const chips=[...new Set([...linked,...references])]
				const actions=t.actions.filter(a=>!(a.kind==='task'&&a.status==='applied'&&linked.some(task=>task.id===a.taskId)))
				return <div className={s.turn} key={t.id}>
				<div className={s.user}><small>You</small><p>{t.text}</p></div>
				<div className={s.bot}><small>TaskMind AI</small><Reply turn={t} tasks={chips} onOpen={setDetail}/>
					{actions.length>0&&<TurnActions turn={{...t,actions}} latest={latest.id===t.id} onOpen={setDetail} compact={compact}
						refreshing={waiting||request.isLoading} onRefresh={()=>submit({clientMessageId:crypto.randomUUID(),text:t.text,date:t.planDate,timeZone:t.timeZone})}/>}</div>
				{latest.id===t.id&&<Load account={account} date={summaryDate(t)}/>}
			</div>})}
			{waiting&&<><div className={s.user}><small>You</small><p>{pending.text}</p></div>
				{request.isLoading?<p role="status">TaskMind AI is thinking…</p>:<div role="alert">{reason(request.error)} <div className={s.controls}><button onClick={()=>submit(pending)}>Retry</button>
					<button disabled={Boolean(text)&&pending.text.length+text.length+1>2000} onClick={()=>{draft([pending.text,text].filter(Boolean).join('\n'));store.removeItem(key);setPending(null)}}>Edit</button></div></div>}</>}
		</div>
		{detail&&<Detail target={detail} close={()=>setDetail(null)}/>}
		<form className={s.composer} onSubmit={start}><textarea rows="1" aria-label="Message AI Assistant" ref={inputRef} maxLength={2000} value={text}
			placeholder="Ask AI to add tasks or plan your day…" onChange={e=>draft(e.target.value)}
			onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form.requestSubmit()}}}/>
			<button className="--icon-send" aria-label="Send message" disabled={!canSend}/></form>
	</section>
}
