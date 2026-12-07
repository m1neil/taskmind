import {useState} from 'react'
import Button from '@/widgets/form/Button'
import Checkbox from '@/widgets/form/Checkbox'
import Select from '@/widgets/form/Select'
import SchedulePicker from '@/widgets/form/SchedulePicker'
import {priorities} from '@/entities/task/model/dashboard'
import {chatApi} from '@/entities/assistant/api'
import s from './editor.module.scss'

export default function TaskEditor({task,draft,field,categories,categoryError,newTitle,setNewTitle,busy,onClose,onCancel,save,error,onBreakdown}) {
	const [adding,setAdding]=useState(false)
	const [refine,request]=chatApi.useRefineTaskMutation()
	const [notice,setNotice]=useState('')
	async function refineDraft(){
		setNotice('')
		try {
			const result=await refine({title:draft.title,description:draft.description,minutes:Number(draft.minutes)||null}).unwrap()
			field('title',result.title);field('minutes',result.minutes)
			setNotice(result.assumption||'Draft updated. Review the title and duration before saving.')
		}catch(e){setNotice(e.status===429?'Too many requests. Please try again in a minute.':[502,503,504].includes(e.status)?'The AI service is busy right now. Your draft has been kept. Please retry.':'Could not refine the task. Your draft has been kept.')}
	}
	const tag=draft.pendingTag??''
	const setTag=value=>field('pendingTag',value)
	const tags=draft.tags.split(',').map(t=>t.trim()).filter(Boolean)
	const commitTag=()=>{if(tag.trim())field('tags',[...new Set([...tags,tag.trim()])].join(', '));setTag('')}
	function addRow(){
		if(!newTitle.trim())return
		field('subtasks',[...draft.subtasks,{key:crypto.randomUUID(),title:newTitle.trim(),isCompleted:false}])
		setNewTitle('');setAdding(false)
	}
	return <form onSubmit={save} noValidate><fieldset disabled={busy||request.isLoading} className={s.form}>
		<header><h2>{task?'Edit Task':'Create Task'}</h2><button type="button" aria-label="Close dialog" onClick={onClose}>×</button></header>
		<input className={s.control} autoFocus required placeholder="Task name" aria-label="Task name" value={draft.title} onChange={e=>field('title',e.target.value)}/>
		<textarea className={s.control} aria-label="Description" placeholder="Description (optional)" value={draft.description} onChange={e=>field('description',e.target.value)}/>
		<Button border type="button" icon="--icon-sparkles" disabled={!draft.title.trim()} text={request.isLoading?'Estimating…':'Refine title & estimate'} onClick={refineDraft}/>
		{notice&&<small role="status">{notice}</small>}
		<div className={s.grid}>
			<Select label="Priority" prefix="Priority: " icon={<i className={s.dot} data-level={draft.priority}/>} value={draft.priority} options={priorities.map((label,value)=>({label,value}))} onChange={v=>field('priority',v)}/>
			<Select label="Category" icon={<i className="--icon-tag"/>} value={draft.categoryId} options={[{value:'',label:'Category'},...categories.map(c=>({value:c.id,label:c.name}))]} onChange={v=>field('categoryId',v)}/>
		</div>
		<div className={s.grid}>
			<SchedulePicker mode="date" value={draft.date} onChange={v=>field('date',v)}/>
			<SchedulePicker mode="duration" value={draft.minutes} onChange={v=>field('minutes',v)}/>
		</div>
		{categoryError&&<small>Categories unavailable.</small>}
		<section className={s.subtasks}><div><b>Subtasks</b><button type="button" onClick={()=>setAdding(true)}>＋ Add</button></div>
			{draft.subtasks.length>0&&<section className={s.subList}>{draft.subtasks.map(row=><div key={row.key}><Checkbox label={row.title} controlledChecked={row.isCompleted} onChange={e=>field('subtasks',draft.subtasks.map(t=>t.key===row.key?{...t,isCompleted:e.target.checked}:t))}/>
				<button type="button" aria-label={`Remove ${row.title}`} onClick={()=>field('subtasks',draft.subtasks.filter(t=>t.key!==row.key))}>×</button></div>)}</section>}
			{(adding||newTitle)&&<div className={s.newSub}><input autoFocus placeholder="Subtask name" aria-label="Subtask name" value={newTitle} onChange={e=>setNewTitle(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addRow()}}}/><button type="button" disabled={!newTitle.trim()} onClick={addRow}>Add</button></div>}
		</section>
		<div className={s.tags}># {tags.map(t=><button type="button" key={t} aria-label={`Remove tag ${t}`} onClick={()=>field('tags',tags.filter(v=>v!==t).join(', '))}>{t} ×</button>)}
			<input aria-label="Add tag" placeholder="Add tag…" value={tag} onBlur={commitTag} onChange={e=>setTag(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();commitTag()}}}/></div>
		{error&&<p role="alert">{error}</p>}
		<footer><Button type="button" icon="--icon-sparkles" text="Break down with AI" onClick={onBreakdown}/><Button type="button" border text="Cancel" className={s.cancel} onClick={onCancel}/><Button type="submit" text={busy?'Saving…':task?'Save changes':'Create'}/></footer>
	</fieldset></form>
}
