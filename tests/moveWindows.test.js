import test from 'node:test'
import assert from 'node:assert/strict'
import {moveWindows,suggestStart} from '../src/pages/PlannerPage/moveWindows.js'

test('a 14:00 fixed event offers 15:00 instead; the moving task releases its old slot',()=>{
	const {free}=moveWindows([{kind:'task',id:1,start:540,end:570},{kind:'event',id:1,start:840,end:900}],1,540,1080)
	assert.deepEqual(free,[{start:540,end:840},{start:900,end:1080}])
	assert.equal(suggestStart(free,30,840,540),900)
})

test('overlapping commitments and a break cannot be combined into a free window',()=>{
	const {free}=moveWindows([{kind:'event',start:500,end:630},{kind:'task',id:2,start:610,end:660},
		{kind:'break',start:670,end:680}],1,600,700)
	assert.deepEqual(free,[{start:660,end:670},{start:680,end:700}])
	assert.equal(suggestStart(free,30,650),undefined)
	assert.equal(suggestStart([{start:600,end:630}],30,600,600),undefined)
})
