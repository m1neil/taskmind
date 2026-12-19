import { useState } from 'react'
import { chatApi } from '@/entities/assistant/api'
import Checkbox from '@/widgets/form/Checkbox'
import s from './chat.module.scss'

const clock = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
const duration = minutes => minutes % 60 === 0 ? `${minutes / 60} h` : `${minutes} min`

export default function Proposal({ actions, onRefresh, refreshing, describeError }) {
	const {kind, data} = actions[0]
	const subtasks = kind === 'add_subtasks'
	const noun = subtasks ? 'subtask' : kind
	const rows = subtasks ? data.subtasks.map((item, index) => ({id:index, item})) :
		actions.map(action => ({id:action.id, item:action.data}))
	const [excluded, setExcluded] = useState([])
	const [error, setError] = useState(null)
	const [busy, setBusy] = useState(false)
	const [apply] = chatApi.useConfirmActionsMutation()
	const [dismiss] = chatApi.useDismissActionMutation()
	const selected = rows.filter(row => !excluded.includes(row.id)).map(row => row.id)
	const label = count => noun + (count === 1 ? '' : 's')
	async function confirm(mode) {
		setBusy(true); setError(null)
		try {
			if (mode === 'cancel') {
				for (const action of actions) await dismiss(action.id).unwrap()
			} else {
				const ids = mode === 'all' ? rows.map(row => row.id) : selected
				await apply(subtasks ? {actionIds:[actions[0].id], subtaskIndices:ids} : {actionIds:ids}).unwrap()
			}
		} catch (e) { setError(e) }
		finally { setBusy(false) }
	}
	return <fieldset disabled={busy} className={s.proposal}>
		<header><i aria-hidden="true">◇</i><div>
			<strong>{subtasks ? `Task decomposition: “${data.title}”` : kind === 'event' ? 'Calendar event proposal' : 'Task proposal'}</strong>
			<p>Review {rows.length} proposed {label(rows.length)} and choose what to add to your plan.</p>
		</div></header>
		<div className={s.proposalRows}>{rows.map(({id,item}) => <Checkbox key={id}
			notLineThrough controlledChecked={!excluded.includes(id)}
			onChange={e => setExcluded(e.target.checked ? excluded.filter(x=>x!==id) : [...excluded,id])}
			label={<>
			<span className={s.itemTitle}>{item.title}
				{item.date && <small>{item.date}{kind==='event' && (item.allDay ? ' · All day' : ` · ${clock(item.start)}–${clock(item.end)}`)}</small>}
				{!subtasks && item.subtasks?.map((sub,i)=><small key={i}>• {sub.title}</small>)}
			</span>
			{item.minutes>0 && <em className={s.duration}>◷ {duration(item.minutes)}</em>}
			{['Low','Medium','High'].includes(item.priority) && <em className={s.priority} data-level={item.priority}>{item.priority} Priority</em>}
			</>}/>)}</div>
		{error && <p role="alert">{describeError(error)}</p>}
		<footer className={s.controls}>
			<button type="button" onClick={()=>confirm('cancel')}>Cancel</button>
			{error?.status===409 ? <button disabled={refreshing} onClick={onRefresh}>New preview</button> :
				<>
					{rows.length>1 && (subtasks || kind==='task') &&
						<button type="button" onClick={()=>confirm('all')}>{subtasks?'Add':'Create'} all {label(rows.length)} ({rows.length})</button>}
					<button type="button" disabled={!selected.length} onClick={()=>confirm('selected')}>✓ {subtasks?'Add':'Create'} selected ({selected.length})</button>
				</>}
		</footer>
	</fieldset>
}
