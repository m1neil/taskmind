import { useRef,useState } from 'react'
import { useSelector } from 'react-redux'
import { selectAuthUser } from '@/entities/session'
import { useGetProfileQuery } from '@/entities/profile/api/profileApi'
import { useGetSummaryQuery,useGetTasksQuery,useUpdateTaskMutation } from '@/entities/task'
import { done,taskBody } from '@/entities/task/model/dashboard'
import Header from '@/widgets/Header'
import Calendar from '@/widgets/Dashboard/Calendar'
import MyTasks from '@/widgets/Dashboard/MyTasks'
import Summary from '@/widgets/Dashboard/Summary'
import TaskDialog from '@/widgets/Dashboard/TaskDialog'
import s from './HomePage.module.scss'

export default function HomePage() {
	const user=useSelector(selectAuthUser)
	const {data:profile}=useGetProfileQuery()
	const tasks=useGetTasksQuery()
	const {data:summary}=useGetSummaryQuery()
	const [update,mutation]=useUpdateTaskMutation()
	const [search,setSearch]=useState(''),[filter,setFilter]=useState('All'),[dialog,setDialog]=useState(null)
	const [prompt,setPrompt]=useState('')
	const assistant=useRef(null)
	const drafts=useRef(new Map())
	const open=(key,params)=>setDialog({...params,key,resume:drafts.current.get(key)})
	const onOpen=task=>open(task.id,{task})
	const rowProps={onOpen,busy:mutation.isLoading,onToggle:t=>update({id:t.id,body:{...taskBody(t),status:done(t)?0:2}})}
	const taskState=tasks.isError?<button onClick={tasks.refetch}>Tasks unavailable · Retry</button>:tasks.isLoading?<p>Loading tasks…</p>:null
	const list=tasks.data??[]
	return <div className={s.home}><div className={s.center}>
		<Header name={(profile??user)?.fullName} search={search} onSearch={setSearch}/>
		<Summary tasks={tasks.data} profile={profile??user} summary={summary} now={new Date()} onOpen={onOpen}
			onMessage={()=>assistant.current?.focus()} onPriority={()=>{setFilter('Important');setSearch('');document.getElementById('my-tasks')?.scrollIntoView({block:'nearest'})}}/>
		{mutation.isError&&<p role="alert">Could not change task status. Please retry.</p>}
		<div className={s.panels}><Calendar tasks={list} {...{rowProps,taskState}}/>
			<MyTasks tasks={list} {...{filter,setFilter,search,rowProps,taskState}} onAdd={()=>open('new',{})}/></div>
	</div><aside className={s.assistant}>
		<header><i className="--icon-sparkles"/> AI Assistant</header>
		<p>What are you working on? Describe a task and I can suggest a plan with subtasks.</p>
		<form onSubmit={e=>{e.preventDefault();if(prompt.trim())open(`ai:${prompt.trim()}`,{prompt:prompt.trim()})}}>
			<input ref={assistant} value={prompt} maxLength={2000} onChange={e=>setPrompt(e.target.value)} placeholder="Describe a task…" aria-label="Task to break down"/>
			<button disabled={!prompt.trim()} aria-label="Open AI task planner" className="--icon-send"/>
		</form></aside>
		{dialog&&<TaskDialog task={list.find(t=>t.id===dialog.task?.id)??dialog.task} resume={dialog.resume} initialPrompt={dialog.prompt} onClose={snapshot=>{
			if(snapshot)drafts.current.set(dialog.key,snapshot)
			else drafts.current.delete(dialog.key)
			setDialog(null)
		}}/>}
	</div>
}
