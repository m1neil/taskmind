import test from 'node:test'
import assert from 'node:assert/strict'
import { comparePlans, fromDayDto, slotLabel } from '../src/pages/PlannerPage/schedulePreview.js'

const block = (id, start, end, extra = {}) => ({ kind:'task', id, title:id, start, end, ...extra })
const plan = (date, blocks, load = 50) => ({ date, blocks, metrics:{ load } })

test('reports only moved blocks with human readable before and after', () => {
	const diff = comparePlans(
		plan('2026-12-03', [block('a', 540, 570), block('b', 600, 630)]),
		plan('2026-12-03', [block('a', 540, 570), block('b', 660, 690)], 60),
		new Map(),
		new Map(),
	)
	assert.equal(diff.rows.length, 1)
	assert.deepEqual(diff.rows[0], {
		key: 'task:b',
		title: 'b',
		from: '2026-12-03 · 10:00–10:30',
		to: '2026-12-03 · 11:00–11:30',
	})
	assert.equal(diff.before, 50)
	assert.equal(diff.after, 60)
})

test('shows a task that no longer fits as unscheduled', () => {
	const diff = comparePlans(
		plan('2026-12-03', [block('a', 540, 570), block('b', 600, 630)]),
		plan('2026-12-03', [block('a', 540, 570)]),
		new Map(),
		new Map(),
	)
	assert.equal(diff.rows[0].to, 'Unscheduled')
	assert.equal(diff.rows[0].from, '2026-12-03 · 10:00–10:30')
})

test('falls back to task titles and labels empty slots', () => {
	assert.equal(slotLabel('2026-12-03', null), 'Unscheduled')
	const diff = comparePlans(
		plan('2026-12-03', []),
		{ date:'2026-12-03', blocks:[{ kind:'task', id:'x', start:600, end:630 }], metrics:{ load:25 } },
		new Map([['x', { id:'x', title:'Design review' }]]),
		new Map(),
	)
	assert.equal(diff.rows[0].title, 'Design review')
	assert.equal(diff.rows[0].from, 'Unscheduled')
})

test('maps the server day response to the local plan shape', () => {
	const local = fromDayDto({
		date:'2026-12-03',
		blocks:[{ kind:'task', sourceId:'t', title:'Task', startMinute:540, endMinute:570, usesDefaultEstimate:true, hasConflict:false }],
		allDayEvents:[{ id:'e' }],
		freeWindows:[{ startMinute:570, endMinute:600 }],
		unscheduled:[{ taskId:'u', requiredMinutes:45, usesDefaultEstimate:false, reason:'day-full', largestFreeWindowMinutes:30 }],
		metrics:{ loadPercent:72, capacityMinutes:480, freeMinutes:30, scheduledTaskCount:1 },
	})
	assert.deepEqual(local.blocks[0], { kind:'task', id:'t', title:'Task', start:540, end:570, estimated:true, conflict:false })
	assert.deepEqual(local.allDay, ['e'])
	assert.deepEqual(local.freeWindows, [{ start:570, end:600 }])
	assert.equal(local.unscheduled[0].longest, 30)
	assert.deepEqual(local.metrics, { load:72, capacity:480, free:30, scheduled:1 })
})
