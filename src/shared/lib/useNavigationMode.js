import { useSyncExternalStore } from 'react'

const phoneOrPortrait = matchMedia('(max-width: 767px), (max-width: 1199px) and (orientation: portrait), (pointer: coarse) and (orientation: portrait) and (max-width: 1440px), (max-height: 500px) and (max-width: 960px)')
const tablet = matchMedia('(max-width: 1199px), (pointer: coarse) and (max-width: 1440px)')

function subscribe(notify) {
	const queries = [phoneOrPortrait, tablet]
	queries.forEach(query => query.addEventListener('change', notify))
	return () => queries.forEach(query => query.removeEventListener('change', notify))
}

const mode = () => phoneOrPortrait.matches ? 'bottom' : tablet.matches ? 'rail' : 'desktop'
export default function useNavigationMode() {
	return useSyncExternalStore(subscribe, mode)
}
