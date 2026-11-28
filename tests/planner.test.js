import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDayPlan } from '../src/entities/planner/model/buildDayPlan.js'

const date = '2026-12-02'
const base = { date, now: '2026-12-01T12:00', workingHoursStart:'09:00', workingHoursEnd:'12:00', tasks:[], events:[] }
const task = (id, min, extra={})=>({id,status:'Todo',priority:'Medium',dueAt:date+'T09:00',estimatedTimeMinutes:min,...extra})
const meeting = (id,startTime,endTime)=>({id,date,startTime,endTime})
test('applied slots override deadline day and reserve their exact time',()=>{
	const tasks = [task('moved',30,{plannedDate:date,plannedStart:'10:00:00',dueAt:'2026-12-01T12:00'}),
		task('flexible',90)]
	const plan = buildDayPlan({...base,tasks,events:[meeting('meeting','09:00','10:00')]})
	assert.deepEqual(plan.blocks.map(({id,start,end})=>[id,start,end]),[
		['meeting',540,600],['moved',600,630],['flexible',630,720],
	])
	assert.equal(plan.metrics.scheduled,2)
	assert.ok(!buildDayPlan({...base,date:'2026-12-01',tasks}).blocks.some(b=>b.id==='moved'))
})
test('reserve the union of fixed events, keep all-day notices and fit a smaller task',()=>{
	const plan = buildDayPlan({...base, events:[meeting('a','08:30','10:30'),meeting('b','10:00','11:00'),{id:'notice',date,isAllDay:true}],
		tasks:[task('long',90,{priority:'High'}),task('short',null)]})
	assert.deepEqual(plan.allDay,['notice'])
	assert.ok(plan.blocks.filter(b=>b.kind==='event').every(b=>b.conflict))
	assert.deepEqual(plan.metrics,{capacity:180,scheduled:1,free:30,load:83})
	assert.deepEqual(plan.freeWindows,[{start:690,end:720}])
	assert.equal(plan.blocks.at(-1).estimated,true)
	assert.equal(plan.unscheduled[0].id,'long')
})
test('schedule by priority, insert break and ignore completed tasks',()=>{
	const tasks = [task('low',30,{priority:'Low'}),task('medium',30),task('high',90,{status:'Review',priority:'High'}),task('done',5,{status:2})]
	const plan = buildDayPlan({...base,tasks})
	assert.deepEqual(plan.blocks.map(b=>b.id??b.kind),['high','break','medium','low'])
	assert.equal(plan.metrics.free,20)
	assert.deepEqual(plan,buildDayPlan({...base,tasks:[...tasks].reverse()}))
})
test('changing dates does not carry scheduled or unscheduled tasks into another month',()=>{
	const tasks = [task('december',30),task('too long',300),task('undated',20,{dueAt:null}),task('january',45,{dueAt:'2027-01-07T09:00'})]
	const plan = date => buildDayPlan({...base,date,tasks})
	assert.deepEqual(plan(base.date).blocks.map(b=>b.id),['december'])
	assert.deepEqual(plan(base.date).unscheduled.map(t=>t.id),['too long'])
	assert.deepEqual(plan('2027-01-06').blocks,[])
	assert.deepEqual(plan('2027-01-06').unscheduled,[])
	assert.deepEqual(plan('2027-01-06').metrics,{capacity:180,free:180,scheduled:0,load:0})
	assert.deepEqual(plan('2027-01-07').blocks.map(b=>b.id),['january'])
})
test('today starts at the next available minute and ends cleanly after work',()=>{
	const input = {...base,tasks:[task('t',30)]}
	const partial = buildDayPlan({...input,now:date+'T10:15:12'})
	assert.equal(partial.blocks[0].start,616)
	assert.equal(partial.metrics.capacity,104)
	const closed = buildDayPlan({...input,now:date+'T16:00'})
	assert.equal(closed.unscheduled[0].reason,'outside-hours')
	assert.equal(closed.metrics.capacity,0)
})
test('empty day and fully booked day',()=>{
	assert.equal(buildDayPlan(base).metrics.free,180)
	const full = buildDayPlan({...base,events:[meeting('meeting','08:00','18:00')],tasks:[task('t',30)]})
	assert.equal(full.metrics.load,100)
	assert.equal(full.unscheduled[0].reason,'day-full')
})
