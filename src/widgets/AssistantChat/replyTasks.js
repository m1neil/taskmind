import { done } from '../../entities/task/model/dashboard.js'

const normalize = text => text.trim().toLowerCase().replace(/\s+/g, ' ')

// A dated list can identify tasks that an unscoped title lookup considers ambiguous.
export function datedListTasks(turn, tasks) {
	const lines = turn.reply.split('\n')
	const header = /^(?:Незавершённые задачи|Незавершені завдання|Unfinished tasks) \((\d{4}-\d{2}-\d{2})\):$/.exec(lines[0])
	if (!header || !lines.slice(1).every(line => line.startsWith('• '))) return null
	const dateFormat = new Intl.DateTimeFormat('sv-SE', {timeZone: turn.timeZone})
	const candidates = new Map()
	for (const task of tasks) {
		if (done(task)) continue
		const date = task.plannedDate ?? (task.dueAt && dateFormat.format(new Date(task.dueAt)))
		if (date !== header[1]) continue
		const key = normalize(task.title)
		if (!candidates.has(key)) candidates.set(key, [])
		candidates.get(key).push(task)
	}
	return lines.slice(1).flatMap(line => {
		const task = candidates.get(normalize(line.slice(2)))?.shift()
		return task ? [task] : []
	})
}

export function tasksByTitle(tasks) {
	const index = new Map()
	for (const task of tasks) {
		const key = normalize(task.title)
		// A prose reference cannot distinguish two tasks with identical titles.
		index.set(key, index.has(key) ? null : task)
	}
	return index
}

export function mentionedTasks(reply, index) {
	const found = new Set()
	// Match complete quoted titles, bold titles or list entries, not words in prose.
	for (const match of reply.matchAll(/«([^»\n]+)»|“([^”\n]+)”|"([^"\n]+)"|\*\*([^*\n]+)\*\*|^\s*(?:[-•]|\d+[.)])\s+([^\n]+)/gm)) {
		const title = match.slice(1).find(Boolean)
		const task = index.get(normalize(title))
		if (task) found.add(task)
	}
	return [...found]
}
