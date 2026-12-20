import { useEffect, useRef, useState } from 'react'
import { useAddSubtaskMutation, useCreateTaskMutation, useDeleteSubtaskMutation, useDeleteTaskMutation, useGetCategoriesQuery, useUpdateSubtaskMutation, useUpdateTaskMutation } from '@/entities/task'
import { dayKey, done, enumIndex, formatDate, priorities, statusLabel, statuses, taskBody } from '@/entities/task/model/dashboard'
import Button from '@/widgets/form/Button'
import s from './dialog.module.scss'
import TaskEditor from './TaskEditor'
import Breakdown from './Breakdown'
import Checkbox from '@/widgets/form/Checkbox'
import editorStyles from './editor.module.scss'

function initialDraft(task) {
	const date = task?.dueAt && new Date(task.dueAt)
	const pad = n => String(n).padStart(2, '0')
	return {
		title:task?.title ?? '', description:task?.description ?? '',
		priority:task ? enumIndex(task.priority,priorities) : 1, categoryId:task?.categoryId ?? '',
		date:date ? dayKey(date) : '',
		time:date ? `${pad(date.getHours())}:${pad(date.getMinutes())}` : '',
		minutes:task?.estimatedTimeMinutes ?? '', tags:task?.tags.map(t=>t.name).join(', ') ?? '',
		subtasks:task?.subtasks.map(t=>({...t,key:t.id})) ?? [],
	}
}

const MOTION = 160

export default function TaskDialog({ task, initialPrompt='', initialDate='', resume, initialStatus='Todo', onClose: unmount }) {
	const dialog = useRef(null)
	const outsideStart=useRef(false)
	const [edit,setEdit] = useState(resume?.edit??!task)
	const [draft,setDraft] = useState(()=>resume?.draft??({...initialDraft(task),...(!task && {date:initialDate}),title:task?.title??initialPrompt}))
	const [ai,setAi] = useState(resume?.ai??Boolean(initialPrompt))
	const [plan,setPlan] = useState(resume?.plan??null)
	const [newTitle,setNewTitle] = useState(resume?.newTitle??'')
	const [confirm,setConfirm] = useState(false)
	const [busy,setBusy] = useState(false)
	const [error,setError] = useState('')
	// Keep acknowledged operations when a later subtask request fails.
	const saved = useRef(resume?.saved??{id:task?.id, subtasks:new Map(task?.subtasks.map(t=>[t.id,t]))})
	const {data:categories=[],isError:categoryError} = useGetCategoriesQuery(undefined,{skip:!edit})
	const [create] = useCreateTaskMutation(), [update] = useUpdateTaskMutation(), [remove] = useDeleteTaskMutation()
	const [addSub] = useAddSubtaskMutation(), [updateSub] = useUpdateSubtaskMutation(), [removeSub] = useDeleteSubtaskMutation()
	useEffect(()=>{
		const el=dialog.current
		el.showModal()
		return ()=>el.close()
	},[])
	useEffect(()=>{
		const el=dialog.current
		if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
		const animation=el.animate([{opacity:0},{opacity:1}],{duration:MOTION,easing:'ease-out'})
		return ()=>animation.cancel()
	},[ai,edit])
	function close(keep){
		const el=dialog.current
		if(el.inert)return
		const finish=()=>unmount(keep&&edit?{edit,draft,ai,plan,newTitle,saved:saved.current}:null)
		if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
		el.dataset.closing='true'
		el.inert=true
		el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{duration:MOTION,easing:'ease-in',fill:'forwards'}).finished.then(finish,()=>{})
	}
	const onClose=()=>close(true)
	function outside(e){
		if(e.target!==dialog.current)return false
		const box=dialog.current.getBoundingClientRect()
		return e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom
	}
	const field = (key,value)=>setDraft(prev=>({...prev,[key]:value}))
	async function run(fn) {
		setBusy(true); setError('')
		try { await fn() } catch (e) { setError((typeof e?.data?.error==='string'?e.data.error:e?.data?.error?.message) || 'Could not finish saving your changes. Please retry.') }
		finally { setBusy(false) }
	}
	async function save(e) {
		e.preventDefault()
		if (!draft.title.trim()) {setError('Enter a task title.');return}
		const rows = newTitle.trim() ? [...draft.subtasks,{key:crypto.randomUUID(),title:newTitle.trim(),isCompleted:false}] : draft.subtasks
		field('subtasks',rows); setNewTitle('')
		await run(async()=>{
			const state=saved.current
			const body={title:draft.title.trim(),description:draft.description,priority:Number(draft.priority),
				categoryId:draft.categoryId||null,
				dueAt:draft.date?new Date(`${draft.date}T${draft.time||'09:00'}`).toISOString():null,
				estimatedTimeMinutes:draft.minutes===''?null:Number(draft.minutes),
				tags:draft.tags.split(',').map(t=>t.trim()).filter(Boolean)}
			if (!state.id) {
				state.id=(await create({body}).unwrap()).id
				const status=enumIndex(initialStatus,statuses)
				if (status) await update({id:state.id,body:{...body,status}}).unwrap()
			}
			else await update({id:state.id,body:{...body,status:task?enumIndex(task.status,statuses):enumIndex(initialStatus,statuses)}}).unwrap()
			for (const [key,old] of state.subtasks) if (!rows.some(t=>t.key===key)) {
				await removeSub({id:old.id}).unwrap(); state.subtasks.delete(key)
			}
			for (const [position,row] of rows.entries()) {
				let old=state.subtasks.get(row.key)
				if (!old) {
					old=await addSub({id:state.id,body:{title:row.title.trim()}}).unwrap()
					state.subtasks.set(row.key,old)
				}
				const changes={title:row.title.trim(),isCompleted:row.isCompleted,position}
				if (Object.entries(changes).some(([k,v])=>old[k]!==v)) {
					await updateSub({id:old.id,body:changes}).unwrap()
					state.subtasks.set(row.key,{...old,...changes})
				}
			}
			close(false)
		})
	}
	function startEdit() {
		setDraft(initialDraft(task))
		saved.current.subtasks=new Map(task.subtasks.map(t=>[t.id,t]))
		setConfirm(false); setEdit(true)
	}
	const progress=edit?(draft.subtasks.length?Math.round(100*draft.subtasks.filter(t=>t.isCompleted).length/draft.subtasks.length):0):task.progressPercent
	return <dialog ref={dialog} className={`${s.motion} ${ai?editorStyles.ai:edit?editorStyles.dialog:s.dialog}`} aria-label={ai?'Break down task with AI':edit?(task?'Edit task':'Create task'):'Task detail'}
		onPointerDown={e=>{outsideStart.current=outside(e)}} onPointerUp={e=>{if(!busy&&outsideStart.current&&outside(e))onClose();outsideStart.current=false}}
		onCancel={e=>{e.preventDefault();if(!busy)onClose()}}>
		{!edit && <header><i className="--icon-check-square"/><div><h2>Task Detail</h2><small>View and manage task details</small></div><button disabled={busy} onClick={onClose} aria-label="Close dialog">×</button></header>}
		{ai?<Breakdown plan={plan} setPlan={setPlan} initialPrompt={[draft.title,draft.description].filter(Boolean).join(' — ').slice(0,2000)} onBack={()=>setAi(false)} onAdd={rows=>{
			const seen=new Set(draft.subtasks.map(t=>t.title.trim().toLowerCase()))
			const additions=rows.filter(row=>{const key=row.title.trim().toLowerCase();if(seen.has(key))return false;seen.add(key);return true})
			field('subtasks',[...draft.subtasks,...additions.map(row=>({key:crypto.randomUUID(),title:row.title.trim(),isCompleted:false}))]);setAi(false)
		}}/>:edit?<TaskEditor {...{task,draft,field,categories,categoryError,newTitle,setNewTitle,busy,onClose,save,error}} onCancel={()=>close(false)} onBreakdown={()=>setAi(true)}/>:<div className={s.body}>
			<small>TASK TITLE</small><h2>{task.title}</h2><div className={s.chips}><span>{priorities[enumIndex(task.priority,priorities)]} Priority</span>{task.categoryName&&<span>{task.categoryName}</span>}<span>{statusLabel(task)}</span></div>
			<small>DESCRIPTION</small><p>{task.description||'No description.'}</p>
			<div className={s.metrics}><div><small>DUE DATE</small>{formatDate(task.dueAt)}</div><div><small>DURATION</small>{task.estimatedTimeMinutes?`${task.estimatedTimeMinutes} min`:'No estimate'}</div><div><small>PROGRESS</small>{progress}%</div></div>
			<section className={s.checklist}><h3>Subtasks · {task.subtasks.filter(t=>t.isCompleted).length}/{task.subtasks.length}</h3>
			{task.subtasks.map(t=><div key={t.id}><Checkbox label={t.title} controlledChecked={t.isCompleted} disabled={busy} onChange={()=>run(()=>updateSub({id:t.id,body:{title:t.title,isCompleted:!t.isCompleted,position:t.position}}).unwrap())}/></div>)}</section>
			<button className={s.suggestion} onClick={()=>{startEdit();setAi(true)}}><b>✧ AI Suggestion</b><span>Generate smaller steps for this task →</span></button>
			<footer>{confirm?<><span>Delete this task?</span><Button disabled={busy} border text="Cancel" onClick={()=>setConfirm(false)}/><Button data-danger disabled={busy} text="Delete task" onClick={()=>run(async()=>{await remove({id:task.id}).unwrap();onClose()})}/></>:<>
				<button className={s.danger} disabled={busy} onClick={()=>setConfirm(true)}>Delete</button><Button disabled={busy} border text="Edit" onClick={startEdit}/>
				<Button disabled={busy} text={done(task)?'Reopen':'Mark Complete'} onClick={()=>run(async()=>{await update({id:task.id,body:{...taskBody(task),status:done(task)?0:2}}).unwrap();onClose()})}/></>}</footer>
		</div>}
		{!edit&&error&&<p role="alert" className={s.error}>{error}</p>}
	</dialog>
}
