import { baseApi } from '@/shared/api/baseApi'
import { sendChatMessage } from './sendChatMessage'

export const chatApi = baseApi.injectEndpoints({endpoints: build => ({
	refineTask:build.mutation({query:body=>({url:'assistant/task-preview',method:'POST',body})}),
	threads:build.query({
		query:()=> 'assistant/threads',
		providesTags:(_,__,account)=>[{type:'Threads',id:account}],
	}),
	newThread:build.mutation({
		query:()=>({url:'assistant/threads',method:'POST'}),
		invalidatesTags:(_,__,account)=>[{type:'Threads',id:account}],
	}),
	deleteThread:build.mutation({
		query:({id})=>({url:`assistant/threads/${id}`,method:'DELETE'}),
		invalidatesTags:(_,__,{account})=>[{type:'Threads',id:account}],
	}),
	conversation: build.infiniteQuery({
		infiniteQueryOptions:{initialPageParam:0,getNextPageParam:page=>page.next??undefined},
		query:({pageParam,queryArg})=>({url:'assistant/messages',params:{threadId:queryArg.threadId,before:pageParam||undefined}}),
		providesTags:(_,__,{threadId})=>[{type:'Conversation',id:threadId}],
	}),
	sendMessage:build.mutation({
		queryFn:sendChatMessage,
		// A text confirmation returns a receipt turn and changes cards on the previous turn.
		invalidatesTags:(turn,_,{account,body})=>turn?[{type:'Threads',id:account},...(turn.actions.length===0?[{type:'Conversation',id:body.threadId},'Tasks','Analytics']:[])]:[],
		async onQueryStarted({account,body},{dispatch,queryFulfilled}) {
			try {
				const {data:turn}=await queryFulfilled
				dispatch(chatApi.util.updateQueryData('conversation',{account,threadId:body.threadId},draft=>{
					const latest=draft.pages[0].messages
					if(!latest.some(t=>t.id===turn.id))latest.push(turn)
				}))
			} catch { /* The composer keeps the same ID for Retry. */ }
		},
	}),
	confirmActions:build.mutation({
		query:body=>({url:'assistant/actions/apply',method:'POST',body}),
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
