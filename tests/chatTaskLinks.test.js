import test from 'node:test'
import assert from 'node:assert/strict'
import { datedListTasks } from '../src/widgets/AssistantChat/replyTasks.js'

test('dated chat lists link each matching task, even with repeated titles', () => {
	const turn = {timeZone:'Europe/Kyiv',reply:'Незавершённые задачи (2026-12-21):\n• Защита диплома\n• Презентация\n• Защита диплома'}
	const task = {title:'Защита диплома',status:'Todo',dueAt:'2026-12-20T23:00:00Z'}
	const rows = [
		{...task,id:1,plannedDate:'2026-12-22'},
		{...task,id:2,status:'Done'},
		{...task,id:3},
		{...task,id:4,title:'Презентация'},
		{...task,id:5},
	]
	assert.deepEqual(datedListTasks(turn,rows).map(t=>t.id),[3,4,5])
})
