export const toMinute = text => text ? Number(text.slice(0,2))*60 + Number(text.slice(3,5)) : NaN
export const toClock = minute => `${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`

export function moveWindows(blocks, taskId, start, end) {
	const occupied = blocks.filter(b => !(b.kind==='task' && b.id===taskId) && b.end>start && b.start<end)
		.sort((a,b)=>a.start-b.start)
	const free = []
	let cursor=start
	for(const b of occupied){
		if(cursor<b.start) free.push({start:cursor,end:b.start})
		cursor=Math.max(cursor,b.end)
	}
	if(cursor<end) free.push({start:cursor,end})
	return {occupied,free}
}

export function suggestStart(free, minutes, requested, original) {
	const candidates=free.filter(w=>w.end-w.start>=minutes).flatMap(w=>{
		const first=Math.max(w.start,Math.min(requested,w.end-minutes))
		if(first!==original)return [first]
		return [first+1,first-1].filter(n=>n>=w.start && n+minutes<=w.end)
	})
	return candidates.sort((a,b)=>Number(a<requested)-Number(b<requested) || Math.abs(a-requested)-Math.abs(b-requested))[0]
}
