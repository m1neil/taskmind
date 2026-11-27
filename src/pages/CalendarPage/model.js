import { shiftDay } from '../../entities/task/model/dashboard.js'

const daysIn = { Day: 1, '3-Day': 3, Week: 7 }
export function visibleDays(date, mode) {
	let first = date, count = daysIn[mode]
	if (mode === 'Week') first = shiftDay(date, -date.getDay())
	if (mode === 'Month') {
		const start = new Date(date.getFullYear(), date.getMonth(), 1)
		first = shiftDay(start, -start.getDay())
		const last = new Date(date.getFullYear(), date.getMonth() + 1, 0)
		count = Math.ceil((start.getDay() + last.getDate()) / 7) * 7
	}
	return Array.from({ length: count }, (_, i) => shiftDay(first, i))
}
export function navigate(date, mode, step) {
	if (mode !== 'Month') return shiftDay(date, step * daysIn[mode])
	const last = new Date(date.getFullYear(), date.getMonth() + step + 1, 0)
	last.setDate(Math.min(date.getDate(), last.getDate()))
	return last
}
export const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
export function clock(time) {
	const hour = Number(time.slice(0, 2)), min = time.slice(3, 5)
	return `${hour % 12 || 12}${min === '00' ? '' : ':' + min} ${hour < 12 ? 'AM' : 'PM'}`
}

// Allocate lanes inside each cluster of overlapping intervals.
export function timedLayout(entries) {
	const result = []
	let group = [], ends = []
	function flush() {
		result.push(...group.map(item => ({ ...item, lanes: ends.length })))
		group = []; ends = []
	}
	for (const entry of entries.filter(e => e.startTime).sort((a,b) => a.startTime.localeCompare(b.startTime))) {
		const start = minutes(entry.startTime), end = minutes(entry.endTime)
		if (ends.length && ends.every(value => value <= start)) flush()
		let lane = ends.findIndex(value => value <= start)
		if (lane < 0) lane = ends.length
		ends[lane] = end
		group.push({ entry, start, end, lane })
	}
	flush()
	return result
}
