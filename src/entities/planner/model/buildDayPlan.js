import { dayKey, done, enumIndex, priorities, statusOf } from '../../task/model/dashboard.js'

const defaults = { defaultMinutes: 30, workBeforeBreak: 90, breakMinutes: 10 }
const minute = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const byTime = (a, b) => a.start - b.start || a.end - b.end || String(a.id).localeCompare(String(b.id))
export const planningDate = task => task.plannedDate ?? dayKey(task.dueAt)

// The deadline selects the local planning day, not a specific time slot.
export function buildDayPlan({ date, now, workingHoursStart, workingHoursEnd, tasks, events, rules }) {
	const policy = { ...defaults, ...rules }
	const clock = new Date(now)
	const end = minute(workingHoursEnd)
	const start = Math.min(end, Math.max(minute(workingHoursStart), date === dayKey(clock)
		? clock.getHours() * 60 + clock.getMinutes() + Number(clock.getSeconds() > 0 || clock.getMilliseconds() > 0) : 0))
	const capacity = end - start
	const forDay = events.filter(e => e.date === date)
	const allDay = forDay.filter(e => e.isAllDay).map(e => e.id)
	const dayTasks = tasks.filter(t => !done(t) && planningDate(t) === date)
	const pinned = dayTasks.filter(t => t.plannedStart).map(t => ({
		kind:'task', id:t.id, start:minute(t.plannedStart), end:minute(t.plannedStart)+(t.estimatedTimeMinutes || policy.defaultMinutes),
		estimated:!t.estimatedTimeMinutes, fixed:true,
	}))
	const meetings = forDay.filter(e => !e.isAllDay).map(e => ({
		kind: 'event', id: e.id, start: minute(e.startTime), end: minute(e.endTime), conflict: false,
	})).concat(pinned).sort(byTime)
	const blocks = [...meetings]
	const windows = []
	let cursor = start, latest
	for (const e of meetings) {
		if (latest && e.start < latest.end) latest.conflict = e.conflict = true
		if (!latest || e.end > latest.end) latest = e
		if (e.end <= start || e.start >= end) continue
		if (cursor < e.start) windows.push({ start: cursor, end: e.start })
		cursor = Math.max(cursor, Math.min(e.end, end))
	}
	if (cursor < end) windows.push({ start: cursor, end })

	const pending = dayTasks.filter(t => !t.plannedStart).map(t => {
		return { id: t.id,
			priority: enumIndex(t.priority, priorities), started: statusOf(t) === 'InProgress',
			minutes: t.estimatedTimeMinutes || policy.defaultMinutes, estimated: !t.estimatedTimeMinutes }
	}).sort((a,b) => b.priority-a.priority ||
		Number(b.started)-Number(a.started) || String(a.id).localeCompare(String(b.id)))

	const freeWindows = []
	let worked = 0, scheduled = pinned.length
	for (const window of windows) {
		cursor = window.start
		while (pending.length && cursor < window.end) {
			const rest = worked >= policy.workBeforeBreak ? policy.breakMinutes : 0
			if (rest && window.end - cursor >= rest && !pending.some(t => t.minutes + rest <= window.end - cursor)) {
				// The unused end of this window already provides a pause.
				worked = 0
				break
			}
			const i = pending.findIndex(t => t.minutes + rest <= window.end - cursor)
			if (i === -1) break
			const [task] = pending.splice(i, 1)
			if (rest) {
				blocks.push({ kind: 'break', start: cursor, end: cursor + rest })
				cursor += rest; worked = 0
			}
			blocks.push({ kind: 'task', id: task.id, start: cursor, end: cursor + task.minutes, estimated: task.estimated })
			cursor += task.minutes; worked += task.minutes; scheduled++
		}
		if (cursor < window.end) {
			freeWindows.push({ start: cursor, end: window.end })
			if (window.end - cursor >= policy.breakMinutes) worked = 0
		}
	}
	const free = freeWindows.reduce((sum,w) => sum + w.end-w.start, 0)
	const longest = Math.max(0,...freeWindows.map(w => w.end-w.start))
	return { date, allDay, blocks: blocks.sort(byTime), freeWindows,
		unscheduled: pending.map(t => ({ id:t.id, minutes:t.minutes, estimated:t.estimated, longest,
			reason: !capacity ? 'outside-hours' : !free ? 'day-full' : 'no-contiguous-slot' })),
		metrics: { capacity, free, scheduled, load: capacity ? Math.round(100*(capacity-free)/capacity) : 0 } }
}
