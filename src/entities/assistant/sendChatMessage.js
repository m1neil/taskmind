import { retry } from '@reduxjs/toolkit/query'

export const httpStatus = error =>
	error?.status === 'PARSING_ERROR' ? error.originalStatus : error?.status

export async function sendChatMessage({body}, api, options, baseQuery) {
	const send = retry(baseQuery, {
		maxRetries: 1,
		retryCondition: (error, _, {attempt}) =>
			attempt === 1 && Boolean(body.clientMessageId) && httpStatus(error) === 502,
	})
	return send({url:'assistant/messages', method:'POST', body}, api, options)
}
