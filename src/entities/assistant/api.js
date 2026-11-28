import { baseApi } from '@/shared/api/baseApi'

export const chatApi = baseApi.injectEndpoints({endpoints: build => ({
	conversation: build.infiniteQuery({
		infiniteQueryOptions:{initialPageParam:0,getNextPageParam:page=>page.next??undefined},
		query:({pageParam})=>({url:'assistant/messages',params:pageParam?{before:pageParam}:undefined}),
		providesTags:(_,__,account)=>[{type:'Conversation',id:account}],
	}),
	sendMessage:build.mutation({
		query:({body})=>({url:'assistant/messages',method:'POST',body}),
		async onQueryStarted({account},{dispatch,queryFulfilled}) {
			try {
				const {data:turn}=await queryFulfilled
				dispatch(chatApi.util.updateQueryData('conversation',account,draft=>{
					const latest=draft.pages[0].messages
					if(!latest.some(t=>t.id===turn.id))latest.push(turn)
				}))
			} catch { /* The composer keeps the same ID for Retry. */ }
		},
	}),
	confirmActions:build.mutation({
		query:actionIds=>({url:'assistant/actions/apply',method:'POST',body:{actionIds}}),
		invalidatesTags:['Conversation','Tasks','Events','Analytics'],
	}),
	dismissAction:build.mutation({
		query:id=>({url:`assistant/actions/${id}/dismiss`,method:'POST'}),
		invalidatesTags:['Conversation'],
	}),
	chatDay:build.query({
		query:({date,timeZone})=>({url:'planner/day',params:{date,timeZone}}),
		providesTags:['Tasks','Events','User'],
	}),
})})
