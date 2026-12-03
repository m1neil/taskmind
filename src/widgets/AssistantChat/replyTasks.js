const normalize = text => text.trim().toLowerCase().replace(/\s+/g, ' ')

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
