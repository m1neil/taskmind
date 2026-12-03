const clock = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`
export const slotLabel = (date, block) => block ? `${date} · ${clock(block.start)}–${clock(block.end)}` : 'Unscheduled'

export function comparePlans(before, after, tasks, events) {
	const slots = plan => new Map(plan.blocks.filter(b => b.id != null).map(b => [`${b.kind}:${b.id}`, b]))
	const old = slots(before), next = slots(after)
	const rows = []
	for (const key of new Set([...old.keys(), ...next.keys()])) {
		const a = old.get(key), b = next.get(key)
		if (a && b && a.start === b.start && a.end === b.end) continue
		const item = b ?? a
		rows.push({ key, title: item.title ?? (item.kind === 'task' ? tasks : events).get(item.id)?.title ?? 'Calendar event',
			from: a ? slotLabel(before.date, a) : item.kind === 'event' ? 'Not scheduled' : 'Unscheduled',
			to: b ? slotLabel(after.date, b) : 'Unscheduled' })
	}
	return { rows, date: after.date, before: before.metrics.load, after: after.metrics.load }
}

export function fromDayDto(day) {
	return {
		date: day.date, blocks: day.blocks.map(b => ({ kind:b.kind, id:b.sourceId, title:b.title, start:b.startMinute, end:b.endMinute, estimated:b.usesDefaultEstimate, conflict:b.hasConflict })),
		allDay:day.allDayEvents.map(e=>e.id), freeWindows:day.freeWindows.map(w=>({start:w.startMinute,end:w.endMinute})),
		unscheduled:day.unscheduled.map(t=>({id:t.taskId,minutes:t.requiredMinutes,estimated:t.usesDefaultEstimate,reason:t.reason,longest:t.largestFreeWindowMinutes})),
		metrics:{load:day.metrics.loadPercent,capacity:day.metrics.capacityMinutes,free:day.metrics.freeMinutes,scheduled:day.metrics.scheduledTaskCount},
	}
}
