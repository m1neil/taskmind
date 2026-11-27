export const priorities = ['Low', 'Medium', 'High']
// Keep numeric order in sync with TaskMind.Domain.Enums.TaskStatus (Review is appended last).
export const statuses = ['Todo', 'InProgress', 'Done', 'Review']
export const statusLabels = ['To Do', 'In Progress', 'Done', 'Review']
export const boardStatuses = ['Todo', 'InProgress', 'Review', 'Done']
export const enumIndex = (value, names) =>
	typeof value === 'number'
		? value
		: names.findIndex(
				name => name.toLowerCase() === String(value).toLowerCase(),
			)
export const done = task => enumIndex(task.status, statuses) === 2
export const statusOf = task => statuses[enumIndex(task.status, statuses)]
export const statusLabel = task => statusLabels[enumIndex(task.status, statuses)]
export const priorityOf = task => priorities[enumIndex(task.priority, priorities)]
export const high = task => enumIndex(task.priority, priorities) === 2
export const dayKey = value => {
	if (!value) return ''
	const d = new Date(value)
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function shiftDay(date, offset) {
	const result = new Date(date)
	result.setDate(result.getDate() + offset)
	return result
}
export const monday = date => shiftDay(date, -((date.getDay() + 6) % 7))
export const formatDate = value =>
	value
		? new Date(value).toLocaleDateString('en-US', {
				month: 'short',
				day: 'numeric',
			})
		: 'No due date'
export const taskBody = task => ({
	title: task.title,
	description: task.description,
	status: enumIndex(task.status, statuses),
	priority: enumIndex(task.priority, priorities),
	categoryId: task.categoryId,
	dueAt: task.dueAt,
	estimatedTimeMinutes: task.estimatedTimeMinutes,
	tags: task.tags.map(tag => tag.name),
})
